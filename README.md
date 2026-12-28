# 南美洲历代全史 A History of South America

A Chinese / English installable web app: timeline, historical border maps, stories, states, presidents and Inca rulers, people, relationship charts, laws, events, videos, China comparison.

- The app is the files at the root; serve with GitHub Pages (main, / root).
- Edit page code in `index.html` and `app.js`.
- Edit content in `src/*.txt`, then run `python3 -I src/build.py` to rewrite the `data-*.js` files. Maps are rebuilt only when given the map folders: `python3 -I src/build.py <historical-basemaps geojson dir> <ne_50m countries geojson>`.
- Historical borders: historical-basemaps by André Ourednik (GPL-3.0), clipped and simplified. Today's borders: Natural Earth (public domain). Charts: Apache ECharts (Apache-2.0).
- Recent events were checked against news reports on 27 Dec 2026; older history and figures were not checked one by one.
