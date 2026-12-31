import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
const js = html.split("<script>")[1].split("</script>")[0];

// Each test gets a new storage partition and minimal document.
function check(name, scenario) {
  test(name, () => {
    const nodes = new Map();
    const storage = new Map();
    const document = {
      querySelector(key) {
        if (!nodes.has(key)) nodes.set(key, { querySelector: () => null });
        return nodes.get(key);
      },
      querySelectorAll: () => [],
    };
    runInNewContext(js + "\n" + scenario, {
      assert,
      document,
      window: { scrollTo() {} },
      confirm: () => true,
      localStorage: { getItem: (k) => storage.get(k), setItem: (k, v) => storage.set(k, v) },
    });
  });
}

check(
  "Reference run in Nori",
  `
  pick(1);
  begin();
  spend=18000;
  mode=1;
  for(let j=0;
  j<6;
  j++)next();
  assert.equal(s.clients,884);
  assert.equal(s.cash,272386)
`,
);

check(
  "Undo restores and replays exactly",
  `
  begin();
  next();
  let balance=s.cash;
  undo();
  assert.equal(s.month,0);
  next();
  assert.equal(s.cash,balance)
`,
);

check(
  "Zero spend covers fixed costs",
  `
  begin();
  spend=0;
  assert.equal(simulate(true).net,-8000)
`,
);

check(
  "Preview preserves channel and state",
  `
  begin();
  assert.ok(simulate(false,1).added>simulate(false,0).added);
  assert.equal(mode,0);
  assert.equal(s.month,0)
`,
);

check(
  "Ledger reconciles in every market",
  `
  markets.forEach((m,j)=>{pick(j);
  begin();
  while(s.month<6&&s.cash>0){const before=s;
  next();
  assert.equal(before.cash+s.rev-s.cost,s.cash);
  assert.equal(before.clients+s.added-s.loss,s.clients)}})
`,
);

check(
  "Insufficient cash ends the run before six months",
  `
  begin()
  s.cash=7500
  spend=0
  next()
  assert.equal(s.cash,-500)
  assert.match(root.innerHTML,/Out of cash/)
`,
);
check("Preview includes a chart point for the open month", `
  begin()
  assert.match(journey(simulate(false)), /id="projection"/)
  assert.equal(log.length,0)
`)

check("The customer chart uses the same simulation, without booking the month",`
  pick(1);begin()
  const projected=simulate(false)
  const chart=journey(projected,"clients")
  assert.match(chart,/800 customers/)
  assert.ok(chart.includes(String(projected.clients)))
  assert.equal(log.length,0)
`)
check("Projection holds settings to month six, stopping at insolvency",`
  pick(0);begin()
  const run=outlook(simulate(false))
  assert.equal(run.at(-1).month,6)
  assert.deepEqual(run[1],simulate(false,0,run[0]))
  assert.equal(s.month,0)
  spend=0;s.cash=7999
  assert.equal(outlook(simulate(false)).length,1)
`)

check("Receipt and cost bars share one dollar scale, including months without sales", `
  begin()
  const bill=cashFlow({rev:4000,cost:8000,added:0})
  assert.ok(bill.includes("$4,000"))
  assert.ok(bill.includes("--portion:50%"))
  assert.ok(bill.includes("--portion:100%"))
  spend=0
  assert.ok(cashFlow(simulate(false)).includes("--portion:0%"))
`)

check("Competitive runs react to prior decisions without changing classic runs", `
 pick(0);begin(true);rate=80;next();
 assert.equal(rival(s).factor,0.85);
 const reduced=simulate(false).added;
 assert.equal(rival(s,1).factor,1);
 undo();assert.equal(rival(s).factor,1);
 begin();rate=80;next();assert.equal(rival(s).factor,1);
 assert.ok(simulate(false).added>reduced);
`);
