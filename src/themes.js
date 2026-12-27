// leaders today: [countryId, en, zh, sinceEn, sinceZh, checked]
const NOW=[
["ar","Javier Milei","米莱","since Dec 2023","2023年12月起",1],
["bo","Rodrigo Paz","罗德里戈·帕斯","since Nov 2025","2025年11月起",1],
["br","Lula da Silva","卢拉","won a new term, Oct 2026","2026年10月连任",1],
["cl","José Antonio Kast","卡斯特","since Mar 2026","2026年3月起",1],
["co","Abelardo de la Espriella","德拉埃斯普里埃利亚","since Aug 2026","2026年8月起",1],
["ec","Daniel Noboa","诺沃亚","re-elected 2025","2025年连任",1],
["gy","Irfaan Ali","阿里","re-elected 2025","2025年连任",1],
["py","Pedro Alliana","佩德罗·阿利亚纳","since 6 Nov 2026","2026年11月6日起",1],
["pe","Keiko Fujimori","藤森庆子","since Jul 2026","2026年7月起",1],
["sr","Jennifer Geerlings-Simons","西蒙斯","since Jul 2025","2025年7月起",0],
["uy","Yamandú Orsi","奥尔西","since Mar 2025","2025年3月起",0],
["ve","Delcy Rodríguez (acting)","德尔西·罗德里格斯（代）","since Jan 2026","2026年1月起",1]
];
const AREA=[["br",8510],["ar",2780],["pe",1285],["co",1142],["bo",1099],["ve",916],["cl",756],["py",407],["ec",257],["gy",215],["uy",176],["sr",164],["gf",84]];
const POPN=[["br",213],["co",53],["ar",46],["pe",34],["ve",28],["cl",20],["ec",18],["bo",12],["py",6],["uy",3.4],["gy",.8],["sr",.6],["gf",.3]];
// export booms: [from, to, en, zh, whereEn, whereZh]
const BOOMS=[
[1545,1800,"Silver","白银","Potosí (Bolivia), Peru","波托西（玻利维亚）、秘鲁"],
[1570,1700,"Sugar","蔗糖","Northeast Brazil","巴西东北部"],
[1695,1780,"Gold","黄金","Minas Gerais, New Granada","米纳斯吉拉斯、新格拉纳达"],
[1840,1879,"Guano","鸟粪","Peru’s islands","秘鲁沿海岛屿"],
[1870,1930,"Nitrate","硝石","Atacama (Chile)","阿塔卡马（智利）"],
[1879,1912,"Rubber","橡胶","Amazon","亚马孙"],
[1840,1990,"Coffee","咖啡","Brazil, Colombia","巴西、哥伦比亚"],
[1880,1930,"Beef & grain","牛肉与谷物","Argentina, Uruguay","阿根廷、乌拉圭"],
[1920,2026,"Oil","石油","Venezuela; later Ecuador, Brazil, Argentina, Guyana","委内瑞拉；后有厄瓜多尔、巴西、阿根廷、圭亚那"],
[1950,2026,"Copper","铜","Chile, Peru","智利、秘鲁"],
[1995,2026,"Soy","大豆","Brazil, Argentina, Paraguay","巴西、阿根廷、巴拉圭"],
[2015,2026,"Lithium","锂","Chile, Argentina, Bolivia","智利、阿根廷、玻利维亚"]
];
// cards: [emoji, titleEn, titleZh, bodyEn, bodyZh, wikiTitle]
const ECON=[
["🧭","The long pattern","长期规律","Again and again a single raw material brings riches, then a price fall brings crisis. Diversifying has been the central economic question since independence.","单一原料带来财富，价格一跌便是危机，循环往复。独立以来的核心经济课题就是多元化。","Economy of South America"],
["🏭","Industry by substitution","进口替代工业化","From the 1930s to the 1970s governments protected local industry and built state firms. It created factories and cities, and also debt and inefficiency.","1930至70年代，各国保护本土工业、兴办国企，带来工厂和城市，也留下债务与低效。","Import substitution industrialization"],
["💸","Debt and inflation","债务与通胀","The 1980s are called the lost decade. Several countries saw prices rise thousands of percent a year; Argentina still struggles with inflation.","1980年代被称为“失去的十年”，多国年通胀达数千个百分点；阿根廷至今仍与通胀缠斗。","Latin American debt crisis"],
["🚢","China and the new trade","中国与新贸易格局","Since the 2000s China has become the largest buyer for Brazil, Chile, Peru and others: soy, copper, iron ore and oil go east, manufactured goods come back.","21世纪以来中国成为巴西、智利、秘鲁等国最大买家：大豆、铜、铁矿石、石油东去，工业品西来。","China–Latin America relations"]
];
const CULT=[
["🗣️","Languages","语言","Portuguese and Spanish each have about half the speakers. Quechua, Guaraní and Aymara have millions; hundreds of other Indigenous languages survive, many at risk.","葡语和西语使用者大致各半。克丘亚、瓜拉尼、艾马拉语有数百万人使用；另有数百种原住民语言，许多濒危。","Languages of South America"],
["⛪","Faith","信仰","Mostly Catholic by tradition, with fast-growing Protestant and Pentecostal churches, more people with no religion, and blends such as Candomblé and Andean Pachamama rites.","传统上以天主教为主，新教与五旬节派增长迅速，无宗教者增多，还有坎东布雷和安第斯“大地母亲”祭仪等融合信仰。","Religion in South America"],
["📚","Literature","文学","The 1960s “Boom” and magical realism took Latin American novels to the world. Literature Nobels: Mistral (1945), Neruda (1971), García Márquez (1982), Vargas Llosa (2010).","1960年代“文学爆炸”和魔幻现实主义让拉美小说走向世界。诺贝尔文学奖：米斯特拉尔、聂鲁达、马尔克斯、略萨。","Latin American Boom"],
["🎶","Music and dance","音乐与舞蹈","Tango, samba, bossa nova, cumbia, vallenato, joropo, huayno and reggaeton’s Colombian wave mix European, African and native roots.","探戈、桑巴、波萨诺瓦、昆比亚、巴耶纳托、乔罗波、瓦伊诺，以及哥伦比亚的雷鬼顿浪潮，融合欧、非、原住民根源。","Music of Latin America"],
["🍽️","Food","饮食","Ceviche, asado, feijoada, arepas, empanadas, mate. Potatoes, cacao, peanuts and chilli all have American roots.","酸橘汁腌鱼、烤肉、黑豆炖肉、阿雷帕、肉馅饺、马黛茶。马铃薯、可可、花生、辣椒都源自美洲。","South American cuisine"],
["⚽","Football","足球","Men’s World Cup titles: Brazil 5, Argentina 3, Uruguay 2. Uruguay hosted the first in 1930.","男足世界杯冠军：巴西5次、阿根廷3次、乌拉圭2次。首届1930年在乌拉圭。","CONMEBOL"],
["🗿","Places to know","值得认识的遗产","Machu Picchu, Cusco, Nazca lines, Tiwanaku, Cartagena, Ouro Preto, Easter Island, Galápagos, Iguazú Falls, Salar de Uyuni.","马丘比丘、库斯科、纳斯卡线条、蒂瓦纳库、卡塔赫纳、欧鲁普雷图、复活节岛、加拉帕戈斯、伊瓜苏瀑布、乌尤尼盐沼。","List of World Heritage Sites in South America"]
];
const WORLD=[
["🇺🇸","United States","美国","Monroe Doctrine (1823); investment and interventions in the 20th century, including backing for Cold War coups; drug-war aid to Colombia; in 2026 military action in Venezuela and a new security coalition, Shield of the Americas.","1823年门罗主义；20世纪投资与干预，包括支持冷战政变；对哥伦比亚的禁毒援助；2026年对委内瑞拉动武，并组建“美洲之盾”安全联盟。","Latin America–United States relations"],
["🇨🇳","China","中国","Chinese workers came in the 19th century. Today China is a top trading partner and builds ports, grids and mines, such as Chancay in Peru.","19世纪即有华工。今天中国是主要贸易伙伴，投建港口、电网和矿山，如秘鲁钱凯港。","China–Latin America relations"],
["🇪🇺","Europe","欧洲","Language, law, faith and migrants. The EU–Mercosur agreement, signed in 2026, applies provisionally from May 2026.","语言、法律、信仰与移民纽带。2026年签署的欧盟—南共市协定自5月起临时适用。","EU–Mercosur Partnership Agreement"],
["🌏","Asia & Malaysia","亚洲与马来西亚","Amazon rubber seeds became Malaya’s plantations. Chile and Peru are with Malaysia in the CPTPP trade pact.","亚马孙橡胶种子成就了马来亚的胶园。智利、秘鲁与马来西亚同属CPTPP贸易协定。","Comprehensive and Progressive Agreement for Trans-Pacific Partnership"],
["🌍","Africa","非洲","Millions of enslaved Africans, above all to Brazil, shaped language, music, food and faith.","数百万非洲人被贩运至此（以巴西为最），深刻塑造语言、音乐、饮食与信仰。","Atlantic slave trade"],
["🇺🇳","The UN today","今日联合国","It was widely seen as Latin America’s turn to lead the UN. The Security Council deadlocked, and in December 2026 a Guyanese official, Catherine Pollard, was approved as caretaker.","按轮值惯例本应由拉美人出任联合国秘书长。安理会僵持不下，2026年12月由圭亚那籍官员凯瑟琳·波拉德出任看守秘书长。","Catherine Pollard"]
];
const BLOCS=[["Mercosur","南共市",["ar","br","py","uy","bo"]],["Andean Community","安第斯共同体",["bo","co","ec","pe"]],["Pacific Alliance","太平洋联盟",["cl","co","pe"]],["CARICOM","加勒比共同体",["gy","sr"]],["BRICS","金砖国家",["br"]]];
// relation charts: nodes [id, x, y, en, zh]; edges [a, b, en, zh, type]  type: a=ally r=rival f=family
const GRAPHS=[
["The liberators","解放者关系图",420,
[["mi",180,30,"Miranda","米兰达"],["bo",180,130,"Bolívar","玻利瓦尔"],["su",60,230,"Sucre","苏克雷"],["st",300,230,"Santander","桑坦德"],["ms",60,120,"Sáenz","萨恩斯"],["sm",180,320,"San Martín","圣马丁"],["oh",60,390,"O’Higgins","奥希金斯"],["pe",300,390,"Pedro I","佩德罗一世"]],
[["mi","bo","mentor, then broke","先扶持后决裂","r"],["bo","su","trusted general","心腹爱将","a"],["bo","st","partner → rival","战友→政敌","r"],["bo","ms","partner","伴侣","f"],["bo","sm","met 1822","1822年会面","a"],["sm","oh","freed Chile together","共同解放智利","a"]]],
["The last Inca","末代印加家族",380,
[["pa",180,30,"Pachacuti","帕查库特克"],["to",180,105,"Topa Inca","图帕克·尤潘基"],["hc",180,180,"Huayna Capac","瓦伊纳·卡帕克"],["hu",50,260,"Huáscar","瓦斯卡尔"],["at",180,260,"Atahualpa","阿塔瓦尔帕"],["ma",310,260,"Manco","曼科"],["pz",180,350,"Pizarro","皮萨罗"]],
[["pa","to","son","子","f"],["to","hc","son","子","f"],["hc","hu","son","子","f"],["hc","at","son","子","f"],["hc","ma","son","子","f"],["hu","at","civil war","内战","r"],["pz","at","captured, executed","俘杀","r"],["pz","ma","ally → enemy","扶立→反目","r"]]],
["Wars between neighbours","邻国战争",360,
[["br",300,60,"Brazil","巴西"],["ar",180,170,"Argentina","阿根廷"],["uy",310,190,"Uruguay","乌拉圭"],["py",210,60,"Paraguay","巴拉圭"],["bo",70,60,"Bolivia","玻利维亚"],["pe",50,200,"Peru","秘鲁"],["cl",60,320,"Chile","智利"],["ec",190,320,"Ecuador","厄瓜多尔"],["gb",310,320,"Britain","英国"]],
[["br","py","1864–70","1864–70","r"],["ar","py","1864–70","1864–70","r"],["bo","py","1932–35","1932–35","r"],["cl","bo","1879–84","1879–84","r"],["cl","pe","1879–84","1879–84","r"],["pe","ec","1941, 1995","1941、1995","r"],["ar","gb","1982","1982","r"],["br","ar","1825–28","1825–28","r"]]]
];
// maps. area: [color, en, zh, [[lon,lat]...]]; line: [color, en, zh, pts, dashed]; dot: [en, zh, lon, lat]
const MAPS=[
{n:["Today","今日各国"],d:["Tap a country to read its history.","点任一国家阅读其历史。"],own:1,labels:1},
{n:["Independence","独立年份"],d:["The year independence was won or declared. Grey: still part of a European state.","各国赢得或宣布独立的年份。灰色：仍属欧洲国家。"],fill:{py:"#2563eb",ar:"#2563eb",co:"#2563eb",ve:"#2563eb",cl:"#2563eb",pe:"#0d9488",ec:"#0d9488",br:"#0d9488",bo:"#65a30d",uy:"#65a30d",gy:"#d97706",sr:"#dc2626"},tags:{py:"1811",ar:"1816",co:"1819",ve:"1821",cl:"1818",pe:"1824",ec:"1822",br:"1822",bo:"1825",uy:"1828",gy:"1966",sr:"1975"}},
{n:["Early cultures","早期文明"],d:["Rough heartlands of cultures from different centuries. They did not all exist at once.","不同时代各文明的大致核心区，并非同时存在。"],
areas:[["#a16207","Chavín","查文",[[-79,-7],[-76.5,-8],[-75.5,-12],[-77.5,-12],[-79.5,-8.5]]],["#dc2626","Moche / Chimú","莫切／奇穆",[[-81,-5],[-79,-5.5],[-77.5,-9.5],[-79,-10],[-81.3,-6.5]]],["#d97706","Nazca","纳斯卡",[[-76.5,-13.5],[-74.5,-14],[-74,-15.8],[-75.5,-15.5]]],["#7c3aed","Wari","瓦里",[[-79.5,-6],[-76,-9],[-72,-13],[-71,-16.5],[-73,-16.5],[-76,-13.5],[-80,-7]]],["#0891b2","Tiwanaku","蒂瓦纳库",[[-71,-15],[-67,-15.5],[-66,-19.5],[-68,-22],[-70.5,-18]]],["#16a34a","Muisca","穆伊斯卡",[[-74.8,6.5],[-72.8,6.5],[-73,4],[-74.5,4]]],["#65a30d","Marajó & Amazon towns","马拉若与亚马孙聚落",[[-62,-2],[-54,-1.5],[-49,0],[-49,-2],[-55,-3.5],[-61,-4]]],["#be185d","Guaraní lands","瓜拉尼人地区",[[-58,-20],[-49,-22],[-49,-29],[-57,-32],[-59,-26]]],["#1d4ed8","Mapuche lands","马普切人地区",[[-73.7,-35],[-71,-36],[-71,-42],[-74,-42]]]],
dots:[["Caral","卡拉尔",-77.5,-10.9],["Monte Verde","蒙特韦尔德",-73.2,-41.5]]},
{n:["Inca growth","印加扩张"],d:["Approximate outlines around 1438, 1470 and 1525.","约1438、1470、1525年的大致范围。"],
areas:[["#fbbf24","c.1525","约1525年",[[-78.2,1.2],[-77,0],[-78,-4],[-76,-9],[-72,-12],[-68,-13.5],[-63.5,-18],[-65,-24],[-67,-30],[-70,-35],[-72,-34.5],[-71.5,-30],[-70.6,-22],[-70.5,-18],[-76.5,-14],[-79,-9],[-81,-5],[-80.5,-2],[-80,0]]],["#f97316","c.1470","约1470年",[[-79,-2],[-77.5,-3],[-76,-9],[-72,-12],[-69,-15],[-69,-18],[-71,-17.5],[-76.5,-14],[-79,-9],[-81,-5]]],["#dc2626","c.1438 (Cusco)","约1438年（库斯科）",[[-73,-12.6],[-71,-13],[-71,-14.5],[-73,-14.2]]]],
dots:[["Cusco","库斯科",-72,-13.5],["Quito","基多",-78.5,-.2],["Cajamarca","卡哈马卡",-78.5,-7.15]]},
{n:["Tordesillas","瓜分线"],d:["The 1494 line, near 46°W. Portugal later pushed far west of it.","1494年的分界线，约西经46度。葡萄牙后来远远越线向西扩张。"],fill:{br:"#15803d",ar:"#d97706",pe:"#d97706",co:"#d97706",ve:"#d97706",cl:"#d97706",ec:"#d97706",bo:"#d97706",py:"#d97706",uy:"#d97706"},lines:[["#dc2626","Line of 1494","1494年分界线",[[-46.6,13],[-46.6,-56]],1]],key:[["#d97706","Later Spanish","后属西班牙"],["#15803d","Later Portuguese","后属葡萄牙"]]},
{n:["Colonies c.1790","殖民辖区"],d:["Late colonial units, shown on today’s borders, so edges are approximate.","殖民末期的行政区划，按今日国界示意，边界为大致情况。"],fill:{co:"#b45309",ve:"#b45309",ec:"#b45309",pe:"#b91c1c",cl:"#b91c1c",ar:"#0369a1",bo:"#0369a1",py:"#0369a1",uy:"#0369a1",br:"#15803d",gy:"#7c3aed",sr:"#7c3aed",gf:"#7c3aed"},key:[["#b45309","New Granada","新格拉纳达总督区"],["#b91c1c","Peru (with Chile)","秘鲁总督区（含智利）"],["#0369a1","Río de la Plata","拉普拉塔总督区"],["#15803d","Portuguese Brazil","葡属巴西"],["#7c3aed","Dutch and French Guianas","荷、法属圭亚那"]]},
{n:["Liberators’ routes","解放路线"],d:["Simplified campaign routes, 1817–1824.","1817至1824年的进军路线（简化）。"],
lines:[["#dc2626","Bolívar & Sucre","玻利瓦尔与苏克雷",[[-63.5,8.1],[-71,6],[-73.4,5.45],[-74.1,4.6],[-68.1,10],[-74.1,4.6],[-77.3,1.2],[-78.5,-.2],[-79.9,-2.2],[-79,-8],[-75.3,-11.2],[-74.2,-13.1]],0],["#2563eb","San Martín","圣马丁",[[-58.4,-34.6],[-68.8,-32.9],[-70.6,-33.4],[-73,-36.8],[-70.6,-33.4],[-71.6,-33],[-76.2,-13.7],[-77,-12]],0]],
dots:[["Boyacá 1819","博亚卡1819",-73.4,5.45],["Carabobo 1821","卡拉沃沃1821",-68.1,10],["Pichincha 1822","皮钦查1822",-78.5,-.2],["Ayacucho 1824","阿亚库乔1824",-74.2,-13.1],["Maipú 1818","迈普1818",-70.8,-33.5],["Mendoza","门多萨",-68.8,-32.9]]},
{n:["Land that changed hands","领土变迁"],d:["Main transfers and disputes, drawn as rough shapes.","主要的领土转移与争端，形状仅为示意。"],
areas:[["#dc2626","War of the Pacific: to Chile","太平洋战争：归智利",[[-70.4,-17.6],[-69.4,-17.7],[-68.2,-21],[-67.2,-23],[-68.3,-24],[-70.6,-25.4],[-70.2,-21]]],["#7c3aed","Acre: Bolivia to Brazil, 1903","阿克雷：1903年归巴西",[[-73.8,-7.2],[-66.7,-9.8],[-69.6,-11],[-72.3,-9.5]]],["#d97706","Chaco War zone","查科战争地区",[[-62.6,-19.3],[-58.2,-19.8],[-57.8,-22.5],[-60,-23.8],[-62.6,-22.3]]],["#0369a1","Lost by Paraguay, 1870s","巴拉圭1870年代所失",[[-62,-23],[-57.6,-25.3],[-59,-26.7],[-62,-24.5]]],["#16a34a","Essequibo (disputed)","埃塞奎博（争议）",[[-60,8.5],[-58.5,7],[-58.6,3],[-59.8,1.4],[-60,5.2],[-61.3,5.9],[-60.5,7]]]]},
{n:["Resources","资源分布"],d:["Where some key exports come from today.","当今主要出口资源的大致位置。"],
dots:[["Copper","铜",-69,-23],["Lithium triangle","锂三角",-66.8,-22],["Orinoco oil","奥里诺科石油",-63.5,8.3],["Guyana offshore oil","圭亚那海上油田",-57,8.5],["Pre-salt oil","盐下层石油",-42,-24.5],["Soy belt","大豆带",-55,-13],["Iron ore (Carajás)","卡拉雅斯铁矿",-50,-6],["Vaca Muerta shale","瓦卡穆尔塔页岩",-69,-38.3],["Pampas grain & beef","潘帕斯粮肉",-62,-35],["Coffee","咖啡",-75.6,5],["Itaipú power","伊泰普水电",-54.6,-25.4]]}
];
