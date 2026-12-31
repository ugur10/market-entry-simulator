# <img src="docs/mark.svg" width="34" height="34" align="center" alt="">  Market Entry Simulator

Choose an island, set a price and try to reach 800 subscribers before your cash runs out.

**[Play six months →](https://ugur10.github.io/market-entry-simulator/)**

[![Comparing Solis, Nori and Vela on an illustrated map as entry fees, demand and available cash change](docs/demo.gif)](https://ugur10.github.io/market-entry-simulator/)

<details>
<summary>Usage and local setup</summary>

Choose **Competitive mode** to see a rival respond to deep discounts and heavy advertising. The goal is 800 subscribers in six months with at least the original $120,000 left. The markets and demand model are fictional. [Advance a month](docs/detail-1440.png) or export your run as CSV.

[Desktop](docs/home-1440.png) · [Mobile](docs/home-390.png)

Open `index.html` in a browser. No installation required.

Run `node --test` with Node.js 22+. To refresh the screenshots, install Playwright with `npm install --no-save --package-lock=false playwright@1.56.1`, then run `npx playwright install chromium` and `node capture.mjs`.

</details>

[MIT License](LICENSE) · [Font notices](type.css)
