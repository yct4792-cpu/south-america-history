"""文本源 → data-*.js、maps/*.js。用法: python3 -I build.py [<历史地图 geojson 文件夹> <Natural Earth 国家 geojson>]"""
import json, os, re, sys, shutil, runpy
here=os.path.dirname(os.path.abspath(__file__)); out=os.path.dirname(here)
J=lambda o: json.dumps(o, ensure_ascii=False, separators=(',',':'))
def text(f): return open(os.path.join(here,f),encoding='utf-8').read()
def lines(f): return [l for l in text(f).split('\n') if l.strip()]
def W(name, body): open(os.path.join(out,name),'w',encoding='utf-8').write(body)
num=lambda s: int(s) if s.strip() else None

GROUPS=[('early','早期居民与最早文明',-15000,-900,'#8c6a2f'),('andes','安第斯诸文明',-900,1438,'#b45309'),('inca','印加帝国',1438,1532,'#a21caf'),
 ('conquest','征服时代',1532,1600,'#b91c1c'),('colony','殖民时代',1600,1780,'#6b4c9a'),('indep','独立时代',1780,1830,'#c2410c'),('c19','十九世纪建国',1830,1914,'#4d7c0f'),
 ('mid20','民众政治与世界大战',1914,1959,'#44403c'),('cold','冷战与军政府',1959,1990,'#0e7490'),('now','民主与当代',1990,None,'#0f766e')]
LINES=[('pre','早期文明','#8c6a2f'),('andes','安第斯与原住民','#a16207'),('col','殖民总督区','#6b4c9a'),('br','巴西','#15803d'),('ar','阿根廷','#0284c7'),('cl','智利','#1d4ed8'),('pe','秘鲁','#b91c1c'),('bo','玻利维亚','#4d7c0f'),
 ('ec','厄瓜多尔','#d97706'),('co','哥伦比亚','#a16207'),('ve','委内瑞拉','#7c2d12'),('py','巴拉圭','#be185d'),('uy','乌拉圭','#0891b2'),('gui','圭亚那地区','#0f766e')]

# 政权
L=lines('pol.txt'); POL=[]; POLX={}; ENP={}
i=0
while i<len(L):
    a=L[i].split('|'); assert a[0][0]=='@' and len(a)==8, a
    pid,line,s,e,ap,per,n,en=a; pid=pid[1:]
    two=lambda k: L[i+k].split('|')
    full,enfull=two(1); cap,ecap=two(2); f,ef=two(3); l,el=two(4); mod,emod=two(5); q=L[i+6]; d,de=L[i+7],L[i+8]
    h=L[i+9].split('；'); he=L[i+10].split('; '); assert len(h)==len(he)==3,(pid,h,he)
    POL.append([pid,n,line,int(s),num(e),int(ap),int(per),en])
    POLX[pid]=dict(full=full,cap=cap,f=f,l=l,d=d,h=h,q=q,modern=mod)
    ENP[pid]=dict(full=enfull,cap=ecap,f=ef,l=el,d=de,h=he,modern=emod)
    i+=11
PIDS={p[0] for p in POL}; PS={p[0]:p for p in POL}
W('data-core.js','// 南美洲历代全史 · 骨架\nwindow.GROUPS='+J([dict(id=a,n=b,s=c,e=d,c=e) for a,b,c,d,e in GROUPS])+';\nwindow.LINES='+J([dict(id=a,n=b,c=c) for a,b,c in LINES])+';\nwindow.POL0='+J(POL)+';\nwindow.MAPS='+J([-1000,500,1000,1400,1492,1530,1650,1783,1815,1880,1920,1960,2010])+';\n')
W('data-pol.js','window.POLX='+J(POLX)+';\nwindow.EN_POL='+J(ENP)+';\n')
# 君主与总统
RUL={}; ER={}; pid=None; names=set()
for fn in ['rulers1.txt','rulers2.txt','rulers3.txt','rulers4.txt']:
    for l in lines(fn):
        if l[0]=='@': pid=l[1:]; assert pid in PIDS,pid; continue
        a=l.split('|'); assert len(a) in (8,9),a
        t,o,s,e,h,he,note,en=a[:8]
        RUL.setdefault(pid,[]).append([t,o,int(s),num(e),h,note,1 if len(a)==9 else 0,re.sub('（.*?）','',t)])
        ER.setdefault(pid,[]).append([t,o,en,he]); names.add(t)
W('data-rul.js','window.RUL='+J(RUL)+';\nwindow.EN_RUL='+J(ER)+';\n')
# 名人
HC=['政治家与大臣','立法者与改革者','思想家','文学家','艺术家','音乐家','科学家','军事家','宗教人物','探险家','体育家']
PE=[]; EPE=[]
for l in lines('people.txt'):
    zh,o,b,d,p,c,note,en=l.split('|'); assert p in PIDS,l
    PE.append([zh,o,num(b),num(d),p,HC[int(c)],note,zh]); EPE.append([zh,o,en])
W('data-people.js','window.PEOPLE='+J(PE)+';\nwindow.EN_PE='+J(EPE)+';\n'); HN={x[0] for x in PE}
# 大事
CATS=['政治','战争','宗教','文化','科技','经济','外交']
EV=[]; EE=[]
for fn in ['events1.txt','events2.txt','events3.txt']:
    for l in lines(fn):
        a=l.split('|'); assert len(a)==9,a
        s,e,p,c,zh,en,d,de,q=a; assert p in PIDS,l
        EV.append([int(s),num(e),zh,p,CATS[int(c)],d,q]); EE.append([zh,en,de])
W('data-events.js','window.CATS='+J(CATS)+';\nwindow.EVT='+J(EV)+';\nwindow.EN_EVT='+J(EE)+';\n'); ET={x[2] for x in EV}
# 法律
LC=['法典','宪章与宪法','改革','条约与国际法','宗教法令','人权与社会']
LW=[]; EL=[]
for l in lines('laws.txt'):
    a=l.split('|'); a+=['']*(9-len(a)); y,p,c,zh,en,d,de,who,ewho=a[:9]; assert p in PIDS,l
    LW.append([int(y),zh,p,LC[int(c)],d,zh.strip('《》'),who]); EL.append([zh,en,de,ewho])
W('data-laws.js','window.LAWS='+J(LW)+';\nwindow.EN_LAW='+J(EL)+';\n')
# 世界
WD=[]; EW=[]
for l in lines('world.txt'):
    s,e,r,zh,en,d,de=l.split('|'); WD.append([int(s),num(e),zh,r,d,zh]); EW.append([zh,en,de])
W('data-world.js','window.WORLD='+J(WD)+';\nwindow.EN_WORLD='+J(EW)+';\n')
# 地名
PL=[]; EPL=[]
for l in lines('places.txt'):
    old,orig,eold,td,to,etd,c,ec,lon,lat,ids,d,de=l.split('|'); ids=ids.split(','); assert set(ids)<=PIDS,l
    PL.append([old,orig,td,to,c,float(lon),float(lat),ids,d]); EPL.append([old,eold,etd,ec,de])
W('data-places.js','window.PL='+J(PL)+';\nwindow.EN_PL='+J(EPL)+';\n')
# 故事
ST=[]; blocks=re.split(r'\n(?==)',text('stories.txt').strip())
bad=[]
for b in blocks:
    ls=[x for x in b.split('\n') if x.strip()]
    sid,y,e,ps,zh,en,qz,qe=ls[0][1:].split('|'); sumz,sume=ls[1],ls[2]
    k=ls.index('--'); zb=ls[3:k]; eb=ls[k+1:-1]; rel=dict(x.split(':',1) for x in ls[-1][1:].split(';'))
    ps=ps.split(','); assert set(ps)<=PIDS,sid
    sp=lambda v:[x for x in v.split(',') if x]
    for n in sp(rel['r']): n in names or bad.append((sid,'r',n))
    for n in sp(rel['h']): n in HN or bad.append((sid,'h',n))
    for n in sp(rel['e']): n in ET or bad.append((sid,'e',n))
    ST.append(dict(id=sid,y=int(y),e=num(e),p=ps,t=dict(zh=zh,en=en),sum=dict(zh=sumz,en=sume),body=dict(zh=zb,en=eb),q=dict(zh=qz,en=qe),rel=dict(r=sp(rel['r']),h=sp(rel['h']),e=sp(rel['e'])),v=[]))
# 视频
V=[]
for l in lines('videos.txt'):
    vid,zh,en,ch,lang,y,ps,g=l.split('|'); ps=ps.split(','); assert set(ps)<=PIDS,l; assert g in {x[0] for x in GROUPS},l
    V.append(dict(id=vid,t=dict(zh=zh,en=en),ch=ch,lang=lang,y=int(y),p=ps,g=g))
W('data-videos.js','window.VIDEOS='+J(V)+';\n')
for s in ST: s['v']=[v['id'] for v in V if set(v['p'])&set(s['p']) and abs(v['y']-s['y'])<=20][:2]
W('data-stories.js','window.STORIES='+J(ST)+';\n')
# 关系图
REL=[]
for gid,tz,te,dz,de,nodes,links in runpy.run_path(os.path.join(here,'relations.py'))['R']:
    for n in nodes:
        if n[2]=='r' and n[0] not in names: bad.append((gid,'r',n[0]))
        if n[2]=='h' and n[0] not in HN: bad.append((gid,'h',n[0]))
    REL.append(dict(id=gid,t=dict(zh=tz,en=te),d=dict(zh=dz,en=de),nodes=[dict(n=a,en=b,k=k,g=g) for a,b,k,g in nodes],links=[[a,b,dict(zh=z,en=e)] for a,b,z,e in links]))
W('data-relations.js','window.REL='+J(REL)+';\n')
if bad: print('名字对不上:',bad)
_eu=os.path.join(out,'..','europe-history')  # 中国朝代表和图表库取自欧洲版；仓库里已经带好，没有该目录时保留现有文件
os.makedirs(os.path.join(out,'lib'),exist_ok=True)
for _f in ('data-china.js',os.path.join('lib','echarts.min.js')):
    if os.path.exists(os.path.join(_eu,_f)): shutil.copy(os.path.join(_eu,_f),os.path.join(out,_f))
print('政权',len(POL),'领导人',sum(map(len,RUL.values())),'名人',len(PE),'大事',len(EV),'法律',len(LW),'世界',len(WD),'地名',len(PL),'故事',len(ST),'关系图',len(REL),'视频',len(V))

# 地图
MN={'Amazon hunter-gatherers':'亚马孙狩猎采集者','Andean hunter-gatherers':'安第斯狩猎采集者','Caribbean hunter-gatherers':'加勒比狩猎采集者','Pampas cultures':'潘帕斯诸文化','Patagonian shellfish and marine mammal hunters':'巴塔哥尼亚海岸渔猎者','Savanna hunter-gatherers':'热带草原狩猎采集者','Shellfish gatherers':'贝类采集者','Maize farmers':'玉米农耕者','Manioc farmers':'木薯农耕者','Chavin':'查文','Chinchoros':'钦乔罗','Chorrera':'乔雷拉','El Paraiso':'天堂遗址','Moche':'莫切','Nazca':'纳斯卡','Arawaks':'阿拉瓦克人','Chimú Empire':'奇穆王国','Chimú':'奇穆','Huari Empire':'瓦里帝国','Tiahuanaco Empire':'蒂瓦纳库','Andean states and chiefdoms':'安第斯诸邦与酋邦','Aymara kingdoms':'艾马拉诸王国','Kalinago':'卡利纳戈人','Shuar':'舒阿尔人','Inca Empire':'印加帝国','Viceroyalty of New Spain':'新西班牙总督区','Viceroyalty of Peru':'秘鲁总督区','Viceroyalty of New Granada':'新格拉纳达总督区','Viceroyalty of the Río de la Plata':'拉普拉塔总督区','Viceroyalty of Brazil':'葡属巴西总督区','Portuguese Brazil':'葡属巴西','Dutch Brazil':'荷属巴西','Essequibo':'埃塞奎博（荷属）','Surinam':'苏里南','British Guiana':'英属圭亚那','Dutch Guiana':'荷属圭亚那','French Guiana':'法属圭亚那','Guiana':'圭亚那','Netherlands Antilles':'荷属安的列斯','United Provinces of the Río de la Plata':'拉普拉塔联合省','Kingdom of Brazil':'巴西帝国','Mapuche':'马普切','Wallmapu (Mapuche)':'马普切','Muisca':'穆伊斯卡','Quechua':'克丘亚人','Aymara':'艾马拉人','Charrúa':'查鲁亚人','Tupinambá':'图皮南巴人','Diaguita':'迪亚吉塔人','Aónikenk (Tehuelche)':'特维尔切人',"Selk'nam":'塞尔克南人','Taino':'泰诺人','Argentina':'阿根廷','Bolivia':'玻利维亚','Brazil':'巴西','Chile':'智利','Colombia':'哥伦比亚','Ecuador':'厄瓜多尔','Peru':'秘鲁','Paraguay':'巴拉圭','Uruguay':'乌拉圭','Venezuela':'委内瑞拉','Guyana':'圭亚那','Suriname':'苏里南','Panama':'巴拿马','Trinidad':'特立尼达','Grenada':'格林纳达','Saint Vincent and the Grenadines':'圣文森特','Costa Rica':'哥斯达黎加','United Kingdom':'英国属地','United Kingdom of Great Britain and Ireland':'英国属地'}
W('data-mapnames.js','window.MN='+J(MN)+';\n')
if len(sys.argv)>1:
    src,ne=sys.argv[1],sys.argv[2]; X0,X1,Y0,Y1=-92,-30,-58,14
    def clip(ring):
        for ax,v,k in ((0,X0,1),(0,X1,-1),(1,Y0,1),(1,Y1,-1)):
            res=[]
            for i,cur in enumerate(ring):
                prv=ring[i-1]; ci=(cur[ax]-v)*k>=0; pi=(prv[ax]-v)*k>=0
                if ci!=pi:
                    t=(v-prv[ax])/(cur[ax]-prv[ax]); res.append([prv[0]+t*(cur[0]-prv[0]),prv[1]+t*(cur[1]-prv[1])])
                if ci: res.append(cur)
            ring=res
            if not ring: break
        return ring
    def simp(r,step):
        q=[]
        for c in r:
            p=[round(c[0],2),round(c[1],2)]
            if not q or abs(p[0]-q[-1][0])+abs(p[1]-q[-1][1])>=step: q.append(p)
        if len(q)<3: return None
        if q[0]!=q[-1]: q.append(q[0])
        return q
    def area(r): return sum(r[i][0]*r[i+1][1]-r[i+1][0]*r[i][1] for i in range(len(r)-1))/2
    def centroid(r):
        a=area(r)
        if abs(a)<1e-9: return r[0]
        cx=sum((r[i][0]+r[i+1][0])*(r[i][0]*r[i+1][1]-r[i+1][0]*r[i][1]) for i in range(len(r)-1))/(6*a)
        cy=sum((r[i][1]+r[i+1][1])*(r[i][0]*r[i+1][1]-r[i+1][0]*r[i][1]) for i in range(len(r)-1))/(6*a)
        return [round(cx,2),round(cy,2)]
    os.makedirs(os.path.join(out,'maps'),exist_ok=True)
    seen_en=set()
    for y in [-1000,500,1000,1400,1492,1530,1650,1783,1815,1880,1920,1960,2010]:
        nm='bc%d'%-y if y<0 else str(y)
        d=json.load(open(os.path.join(src,'world_%s.geojson'%nm),encoding='utf-8'))
        feats=[]; used={}
        for f in d['features']:
            g=f['geometry']
            if not g: continue
            pr=f['properties']; en=pr.get('NAME') or ''
            if en=='None': en=''
            polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
            keep=[]
            for poly in polys:
                r=clip([c[:2] for c in poly[0]])
                if len(r)<3: continue
                r=simp(r,.05 if y==1492 else .12)
                if not r or abs(area(r))<(.02 if y==1492 else .08): continue
                keep.append(r)
            if not keep: continue
            big=max(keep,key=lambda r:abs(area(r))); a=sum(abs(area(r)) for r in keep)
            # 只保留主要部分落在南美（或紧邻）的地区
            c=centroid(big)
            if c[1]>12.6 and c[0]<-61 and not (-75<c[0]): continue
            if c[0]<-77 and c[1]>6: continue
            base=en or '未命名区域'; used[base]=used.get(base,0)+1
            name=base if used[base]==1 else '%s#%d'%(base,used[base])
            seen_en.add(en)
            feats.append(dict(type='Feature',properties=dict(name=name,en=en,sub=pr.get('SUBJECTO') or '',lx=c[0],ly=c[1],ar=round(a*10)),geometry=dict(type='MultiPolygon',coordinates=[[r] for r in keep])))
        W('maps/m%s.js'%nm,'window.EUMAP=window.EUMAP||{};EUMAP[%d]='%y+J(dict(type='FeatureCollection',features=feats))+';\n')
    # 今日国界
    segs=[]
    for f in json.load(open(ne,encoding='utf-8'))['features']:
        if f['properties']['CONTINENT']!='South America' and f['properties']['NAME'] not in ('Panama','France'): continue
        g=f['geometry']; polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
        for poly in polys:
            r=clip(poly[0])
            if len(r)<3: continue
            r=simp(r,.15)
            if r and abs(area(r))>.3: segs.append(r)
    W('maps/modern-lines.js','window.MODERN_LINES='+J(segs)+';\n')
    print('maps done')
