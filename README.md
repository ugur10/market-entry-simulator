# Market Entry Simulator

Can you win 800 customers in six months and keep your starting cash?

**[Choose an island →](https://ugur10.github.io/market-entry-simulator/)** · [Desktop](docs/home-1440.png) · [Mobile](docs/home-390.png)

[![Raising the marketing budget on Nori and switching to a partner to see the effect on customers and cash](docs/demo.gif)](https://ugur10.github.io/market-entry-simulator/)

On **Nori**, switch from direct sales to a partner. Watch what happens to receipts and costs, then [advance to month two](docs/detail-1440.png) or export your results as CSV. The markets and demand model are fictional.

<details>
<summary>Run locally</summary>

Open `index.html` in a browser. No installation required.

Run `node --test` with Node.js 22+. To refresh the screenshots, install Playwright with `npm install --no-save --package-lock=false playwright@1.56.1`, then run `npx playwright install chromium` and `node capture.mjs`.

</details>
