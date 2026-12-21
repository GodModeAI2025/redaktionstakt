const pw = require(process.env.PW || "playwright-core");
const assert = require("node:assert/strict");
const fs = require("node:fs"),
  path = require("node:path");
const { pathToFileURL } = require("node:url");
const dir = path.resolve(".work");
fs.mkdirSync(dir, { recursive: true });
process.env.TMPDIR = dir;
const url = pathToFileURL(
  path.resolve(process.env.ROOT || ".", "index.html"),
).href;
(async () => {
  for (let engine of ["chromium", "webkit"]) {
    let profile = fs.mkdtempSync(path.join(dir, engine + "-restart-"));
    let run = async (fn) => {
      let context = await pw[engine].launchPersistentContext(profile, {
        offline: true,
        headless: true,
        reducedMotion: "reduce",
      });
      try {
        let p = context.pages()[0] || (await context.newPage());
        p.setDefaultTimeout(7500);
        await p.goto(url);
        await p.waitForSelector('h1:has-text("Warteschlange")');
        await fn(p, context);
      } finally {
        await context.close();
      }
    };
    await run(async (p, c) => {
      await p.locator('#content [data-a="newIdea"]').click();
      await p.fill("#title", "Offline und gespeichert");
      await p.locator('[data-a="store"]').click();
      await p.waitForSelector('[data-a="convert"]');
      await p.locator('main [data-a="newIdea"]').click();
      await p.fill("#title", "Später ergänzen");
      await p.waitForFunction(async () =>
        Object.values(await record("studiodraft")).some(
          (v) => v.title === "Später ergänzen",
        ),
      );
      if (engine === "chromium") {
        let client = await c.newCDPSession(p);
        const crashed = p.waitForEvent("crash");
        client.send("Page.crash").catch(() => {});
        await crashed;
        console.log("chromium renderer crash observed");
      } else await p.close();
    });
    await run(async (p) => {
      let result = await p.evaluate(async () => [
        S.ideas.map((i) => i.title),
        Object.values((await record("studiodraft")) || {}).map((v) => v.title),
      ]);
      console.log(engine, "offline startup", result);
      assert.deepEqual(result, [
        ["Offline und gespeichert"],
        ["Später ergänzen"],
      ]);
      await p.locator('main [data-a="recover"]').click();
      assert.equal(await p.inputValue("#title"), "Später ergänzen");
    });
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
