# China Data Center Atlas · 中国数据中心图集

[打开交互地图 · View the Atlas](https://histor997.github.io/china-data-center-atlas/) · Jinrui Zhang

2026-12-12 研究快照包含 343 份档案，覆盖 29 个省区。园区、分期及配套设施可能重叠。地图颜色表示档案量，不能直接推算独立设施总数。

## Source guide

| Component | Files |
| --- | --- |
| Page and layout | [index.html](index.html) · [style.css](style.css) · [fonts.css](fonts.css) |
| Routes, filters and records | [app.js](app.js) |
| Interactive map | [choropleth.js](choropleth.js) · [regions.json](regions.json) |
| Research and articles | [research.js](research.js) · [stories.js](stories.js) · [editorial.js](editorial.js) |
| Chinese and English | [localize.js](localize.js) · [english.js](english.js) |
| Public snapshot | [Data](public_data/) · [Manifest](public_data_manifest.json) · [Articles](public_data/content/) |

## Run locally

From the repository root, run `python3 verify.py` to check the snapshot, then `python3 -m http.server 8000 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8000/). No build step is required. GitHub Pages serves the root of main.

[Original archive](Atlas_Map_Source.zip) includes the standalone offline preview. The expanded files in this repository are the working source. See [attribution](ATTRIBUTION.md) and [review notes](QA.md) for data limitations and unresolved map permissions.
