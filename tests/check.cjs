const pw = require(process.env.PW || "playwright-core"),
  fs = require("node:fs"),
  path = require("node:path"),
  http = require("node:http"),
  assert = require("node:assert/strict"),
  { pathToFileURL } = require("node:url"),
  { execFileSync } = require("node:child_process");
const work = path.resolve(".work"),
  root = path.resolve(process.env.ROOT || ".");
fs.mkdirSync(work, { recursive: true });
process.env.TMPDIR = work;
let sends = [],
  media = [],
  cancelled = 0,
  external = [],
  authorizations = 0;
let server = http.createServer(async (req, res) => {
  let route = req.url.split("?")[0];
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, Idempotency-Key, Authorization",
  );
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,DELETE,OPTIONS");
  if (req.method === "OPTIONS") return res.end();
  if (["/", "/icon.svg"].includes(route)) {
    res.setHeader(
      "Content-Type",
      route === "/" ? "text/html; charset=utf-8" : "image/svg+xml",
    );
    return res.end(
      fs.readFileSync(
        path.join(root, route === "/" ? "index.html" : "icon.svg"),
      ),
    );
  }
  let buffers = [];
  for await (let d of req) buffers.push(d);
  let body = Buffer.concat(buffers).toString();
  res.setHeader("Content-Type", "application/json");
  let result;
  if (route === "/api/v1/apps") {
    assert.equal(JSON.parse(body).redirect_uris, "urn:ietf:wg:oauth:2.0:oob");
    result = { client_id: "test-client", client_secret: "synthetic-secret" };
  } else if (route === "/oauth/authorize") {
    assert(req.url.includes("code_challenge_method=S256"));
    authorizations++;
    result = { test: "code" };
  } else if (route === "/oauth/token") {
    assert(body.includes("code_verifier="));
    result = { access_token: "synthetic-access" };
  } else if (req.headers.authorization !== "Bearer synthetic-access") {
    res.statusCode = 401;
    result = {};
  } else if (route === "/api/v1/accounts/verify_credentials")
    result = { id: "123", acct: "test" };
  else if (route === "/api/v2/media") {
    media.push(body);
    res.statusCode = 202;
    result = { id: String(455 + media.length), url: null };
  } else if (route.startsWith("/api/v1/media/"))
    result = { id: route.split("/").pop(), url: "https://test.invalid/image" };
  else if (route === "/api/v1/statuses") {
    let p = JSON.parse(body),
      key = req.headers["idempotency-key"];
    sends.push({ key, p });
    if (sends.length === 1) {
      res.statusCode = 503;
      result = {};
    } else if (p.scheduled_at)
      result = {
        id: "808",
        params: { text: p.status },
        scheduled_at: p.scheduled_at,
      };
    else
      result = {
        id: "707",
        account: { id: "123" },
        created_at: new Date().toISOString(),
        content: p.status,
      };
  } else if (
    route === "/api/v1/scheduled_statuses/808" &&
    req.method === "DELETE"
  ) {
    cancelled++;
    result = {};
  } else {
    res.statusCode = 404;
    result = {};
  }
  res.end(JSON.stringify(result));
});
function setup(p) {
  p.setDefaultTimeout(8500);
  p.on("pageerror", (e) => {
    console.error("PAGE", e);
    external.push(e.message);
  });
  p.on("dialog", (d) => d.accept());
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 200));
  });
}
async function context(b) {
  let c = await b.newContext({
    viewport: { width: 1380, height: 940 },
    reducedMotion: "reduce",
    acceptDownloads: true,
  });
  c.on("page", setup);
  await c.route("**/*", (r) => {
    if (
      !/^(file:|data:|blob:|http:\/\/127\.0\.0\.1:)/.test(r.request().url())
    ) {
      external.push(r.request().url());
      return r.abort();
    }
    return r.continue();
  });
  return c;
}
const sel = (a, id = "") =>
  `[data-a="${a}"]${id ? '[data-id="' + id + '"]' : ""}:visible`;
const click = async (p, a, id = "") => {
  let base = (await p.locator("dialog[open]").count()) ? "dialog " : "";
  await p
    .locator(base + sel(a, id))
    .first()
    .click();
  await p.waitForFunction(() => !document.body.hasAttribute("aria-busy"));
};
const fill = (p, id, v) => p.locator("#" + id).fill(v);
const nav = async (p, id) => {
  if (!(await p.locator("#rail").isVisible())) await click(p, "nav");
  await click(p, "tab", id);
};
const open = async (c, url) => {
  let p = await c.newPage();
  await p.goto(url);
  await p.waitForSelector('h1:has-text("Warteschlange")');
  return p;
};
const download = async (p, a, name) => {
  let [d] = await Promise.all([p.waitForEvent("download"), click(p, a)]),
    file = path.join(work, name || d.suggestedFilename());
  await d.saveAs(file);
  return file;
};
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const input = async (p, a, file) => {
  await click(p, a);
  await p.locator("#file").setInputFiles(file);
};
const screenshot = async (p, name) => {
  let layout = await p.evaluate(() => [
    innerWidth,
    document.documentElement.scrollWidth,
    document.querySelector("dialog[open]")?.scrollWidth,
    document.querySelector("dialog[open]")?.clientWidth,
  ]);
  if (layout[1] > layout[0] || layout[2] > layout[3])
    console.log("OVERFLOW", name, layout);
  await p.screenshot({
    animations: "disabled",
    path: path.join(work, name + ".png"),
  });
};
async function views(b, url, tag) {
  let c = await context(b),
    p = await open(c, url);
  console.log(
    tag,
    await p.evaluate(() => [
      !!db,
      local,
      typeof document.modelContext,
      typeof document.modelContext?.getTools,
      typeof document.modelContext?.executeTool,
    ]),
  );
  await screenshot(p, tag + "-empty");
  await click(p, "sample");
  await screenshot(p, tag + "-queue");
  await nav(p, "settings");
  if (await p.locator(sel("agent")).count()) {
    await click(p, "agent");
    console.log(
      "MCP",
      await p
        .evaluate(async () => {
          let m = document.modelContext,
            tools = await m.getTools(),
            t = tools.find((t) => t.name === "redaktionstakt_zaehlen");
          return [t.name, await m.executeTool(t, { bereich: "pruefung" })];
        })
        .catch((e) => String(e)),
    );
    await click(p, "agent");
    console.log(
      "off",
      await p.evaluate(
        async () => (await document.modelContext.getTools()).length,
      ),
    );
  }
  await p.selectOption("#theme", "dark");
  await nav(p, "cal");
  await screenshot(p, tag + "-cal");
  await click(p, "view", "month");
  for (let [width, height] of [
    [320, 680],
    [390, 844],
    [740, 340],
  ]) {
    await p.setViewportSize({ width, height });
    await p.locator(".grid").scrollIntoViewIfNeeded();
    await screenshot(p, tag + "-month" + width);
    await nav(p, "queue");
    await screenshot(p, tag + "-plan" + width);
    await click(p, "new");
    await screenshot(p, tag + "-editor" + width);
    await click(p, "close");
    await nav(p, "cal");
  }
  await c.close();
}

async function flows(b, url, tag, origin) {
  console.log("Start", tag);
  let c = await context(b),
    p = await open(c, url),
    q;
  const go = (a, id) => click(p, a, id),
    set = (k, v) => fill(p, k, v),
    text = async (s = "dialog") => p.locator(s).first().innerText();
  let img = {
    name: "nebel.png",
    mimeType: "image/png",
    buffer: Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
      "base64",
    ),
  };
  const data = () => p.evaluate(() => S);
  try {
    await go("newIdea");
    await set("title", "Kammweg");
    await set("topic", "Wandern");
    await set("campaign", "Winterlicht");
    await set("tags", "frost");
    await set("body", "Originaltext");
    await go("store");
    await go("idea");
    await set("title", "Auf dem Kammweg");
    await go("store");
    let task = read(await download(p, "taskIdea"));
    assert.equal(task.format, "arbeitsschritte/1");
    assert.equal(task.tasks[0].title, "Auf dem Kammweg");
    await go("convert");
    let [mast, photo] = (await data()).channels;
    await p.locator(".choose").nth(1).check();
    await set("body" + mast.id, "Schnee über dem Tal");
    await go("copyText");
    await set("body" + photo.id, "Blick vom Kamm");
    let date = await p.evaluate(() => today);
    await set("date" + mast.id, date + "T00:00");
    await p
      .locator("#images")
      .setInputFiles([img, { ...img, name: "kamm.png" }]);
    await set("alt0", "Nebel");
    await set("alt1", "Kamm");
    await go("preview");
    assert((await text()).includes("Blick vom Kamm"));
    await go("editor");
    await go("store");
    let [one, two] = (await data()).posts;
    assert.equal(one.media.length, 2);
    assert.equal(two.text, "Blick vom Kamm");
    await go("detail", two.id);
    await go("submit");
    await set("comment", "Kürzer");
    await go("changes");
    await go("edit");
    await set("body" + photo.id, "Blick");
    await go("store");
    assert((await text("#compare")).includes("Blick vom Kamm"));
    await go("submit");
    await go("approve");
    await go("withdraw");
    await go("submit");
    await go("approve");
    await go("edit");
    await set("alt1", "Kammweg");
    await go("store");
    assert.equal((await data()).posts[1].state, "draft");
    await go("submit");
    await go("approve");
    await go("handover");
    await go("manual");
    await set("reference", "Sichtprüfung #71");
    await go("confirmManual");
    assert((await text()).includes("Veröffentlicht"));
    await go("metric");
    await set("views", "100");
    await set("likes", "5");
    await set("shares", "0");
    await go("saveMetric");
    assert((await text("#content")).includes("Engagement\n–"));
    await go("metric", two.id + "_" + date);
    await set("comments", "2");
    await go("saveMetric");
    assert((await text("#content")).includes("7 %"));
    let csv = await download(p, "csv");
    assert(fs.readFileSync(csv, "utf8").includes(";100;5;2;0;"));
    await go("metric", two.id + "_" + date);
    await go("delMetric");
    await input(p, "csvIn", csv);
    await go("takeCSV");
    assert.equal((await data()).metrics.length, 1);
    await p.selectOption("#campaignFilter", "Winterlicht");
    await p.selectOption("#postFilter", two.id);
    await p.selectOption("#channels", photo.id);
    await set("from", date);
    await set("to", date);
    assert((await text("#content")).includes("7 %"));
    await go("reset");
    await p.evaluate(() => scrollTo(0, 0));
    await screenshot(p, tag + "-analysis");
    if (tag === "chromiumHTTP") {
      let pdf = await p.pdf({ format: "A4" });
      assert(pdf.length > 10000);
      fs.writeFileSync(path.join(work, "Druck.pdf"), pdf);
    }
    await nav(p, "queue");
    await go("detail", one.id);
    await set("comment", "Privatvermerk");
    await go("comment");
    await go("submit");
    let pack = await download(p, "package");
    assert(!fs.readFileSync(pack, "utf8").includes("Privatvermerk"));
    let other = await context(b);
    q = await open(other, url);
    await nav(q, "review");
    await input(q, "openReview", pack);
    await click(q, "takeReview");
    await fill(q, "answer", "Passt");
    let reply = await download(q, "answer");
    let code = await q.locator("dialog h2").last().innerText();
    assert.equal(code.length, 12);
    await go("close");
    await nav(p, "review");
    await input(p, "openReply", reply);
    await set("fingerprint", "falsch");
    await go("takeReply");
    assert((await text()).includes("ungültig"));
    await set("fingerprint", code);
    await go("takeReply");
    assert((await text()).includes("Passt"));
    await go("close");
    await input(p, "openReply", reply);
    await set("fingerprint", code);
    await go("takeReply");
    assert((await text()).includes("Veraltetes"));
    await go("close");
    await nav(p, "queue");
    await go("due");
    await go("detail", one.id);
    assert.equal(read(await download(p, "task")).tasks[0].due, date);
    await go("handover");
    let zip = await download(p, "mediaZip");
    assert.equal(
      execFileSync("unzip", ["-p", zip, "beitrag.txt"]).toString(),
      one.text,
    );
    assert.deepEqual(
      execFileSync("unzip", ["-p", zip, "bild-1.png"]),
      img.buffer,
    );
    assert(
      fs
        .readFileSync(await download(p, "ics"), "utf8")
        .includes("BEGIN:VALARM"),
    );
    await go("close");
    await nav(p, "settings");
    let backup = await download(p, "backup");
    await click(q, "close");
    await nav(q, "settings");
    await input(q, "import", backup);
    await click(q, "takeBackup");
    assert.equal(await q.evaluate(() => S.posts.length), 2);
    assert.equal(await q.evaluate(() => S.posts[0].state), "draft");
    let bad = read(backup);
    bad.data.posts[0].media[0].data = "data:image/svg+xml,<script>bad</script>";
    await nav(q, "settings");
    await input(q, "import", {
      name: "bad.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(bad)),
    });
    await click(q, "takeBackup");
    assert((await q.locator("#err").innerText()).includes("ungültig"));
    await other.close();
    console.log(tag, "review, manual, metrics, export PASS");
    await nav(p, "cal");
    let entry = p.locator(".entry").first();
    await entry.press(
      (await p.evaluate(() => wd(today) === 0))
        ? "Alt+ArrowLeft"
        : "Alt+ArrowRight",
    );
    await go("saveMove");
    assert.equal((await data()).posts[0].state, "draft");
    await p.locator(".entry").first().dragTo(p.locator(".day").first());
    await p.locator("#date:visible").waitFor();
    await go("saveMove");
    await nav(p, "queue");
    await go("move", one.id);
    await set("date", "2027-03-28T02:30");
    await go("saveMove");
    assert((await text()).includes("Ortszeit"));
    await go("slot");
    await go("saveMove");
    await go("new");
    await set("title", "Konflikt");
    await set("date" + mast.id, await p.evaluate(() => wall(S.posts[0].at)));
    await go("store");
    assert((await text()).includes("belegt"));
    await go("cancelEdit");
    await go("move", one.id);
    await set("date", date + "T00:00");
    await go("saveMove");
    await go("detail", one.id);
    await go("submit");
    await go("approve");
    await go("close");
    let second = await open(c, url);
    await click(second, "detail", one.id);
    await click(second, "edit");
    await fill(second, "body" + mast.id, "Konflikt im zweiten Tab");
    await go("detail", one.id);
    await go("withdraw");
    await go("close");
    await second.waitForFunction(() => S.posts[0].state === "draft");
    await click(second, "store");
    assert((await second.locator("#err").innerText()).includes("geändert"));
    await click(second, "cancelEdit");
    await click(second, "detail", one.id);
    await click(second, "submit");
    await click(second, "approve");
    await p.waitForFunction(() => S.posts[0].state === "ok");
    await second.close();
    await nav(p, "idea");
    await go("newIdea");
    await set("title", "Nach Abbruch");
    await p.waitForFunction(
      async () => Object.keys((await record(mode + "draft")) || {}).length > 0,
    );
    await p.close();
    if (tag.endsWith("File")) await c.setOffline(true);
    p = await open(c, url);
    await go("recover");
    assert.equal(await p.inputValue("#title"), "Nach Abbruch");
    await go("store");
    assert.equal((await data()).ideas.length, 2);
    await nav(p, "queue");
    assert((await text("#content")).includes("Rückstand öffnen"));
    await c.setOffline(false);
    console.log(tag, "calendar, tabs, restart PASS");
    if (tag.endsWith("HTTP")) {
      sends = [];
      media = [];
      cancelled = 0;
      await go("detail", one.id);
      await go("handover");
      await go("connect");
      await set("host", origin);
      await go("register");
      let [popup] = await Promise.all([
        p.waitForEvent("popup"),
        p.locator("dialog a").click(),
      ]);
      await popup.waitForLoadState();
      await popup.close();
      assert(authorizations > 0);
      await set("code", "synthetic-code");
      await go("login");
      await go("transmit");
      assert((await text()).includes("503"));
      assert.equal((await data()).posts[0].state, "pending");
      await go("transmit");
      assert((await text()).includes("707"));
      assert.equal(media.length, 2);
      assert(media[0].includes("Nebel"));
      assert.equal(sends.length, 2);
      assert.deepEqual(sends[0].p.media_ids, ["456", "457"]);
      assert(sends[0].key);
      assert.deepEqual(sends[0], sends[1]);
      assert.equal(sends[1].p.status, one.text);
      await go("variant");
      await go("suggest");
      await go("store");
      await go("submit");
      await go("approve");
      await go("handover");
      await go("transmit");
      assert((await text()).includes("808"));
      assert.equal((await data()).posts[2].state, "scheduled");
      await go("close");
      await nav(p, "settings");
      let savedServer = await download(p, "backup", "server.json"),
        isolated = await context(b),
        reloaded = await open(isolated, url);
      await nav(reloaded, "settings");
      await input(reloaded, "import", savedServer);
      await click(reloaded, "takeBackup");
      assert.equal(await reloaded.evaluate(() => S.posts[2].state), "held");
      await click(reloaded, "detail");
      assert.equal(
        await reloaded.locator('dialog [data-a="transmit"]').count(),
        0,
      );
      await click(reloaded, "release");
      assert.equal(await reloaded.evaluate(() => S.posts[2].state), "draft");
      await isolated.close();
      await nav(p, "queue");
      await go("detail");
      await go("cancelServer");
      assert.equal(cancelled, 1);
      assert.equal((await data()).posts[2].state, "draft");
      await go("close");
      await nav(p, "settings");
      let raw = fs.readFileSync(await download(p, "backup"), "utf8");
      assert(!raw.includes("synthetic-"));
      await go("disconnect");
      console.log(
        tag,
        "OAuth, 503, idempotency, external ID, server scheduling PASS",
      );
    }
  } catch (e) {
    console.error(
      "STATE",
      p.url(),
      await p
        .locator("body")
        .innerText()
        .then((s) => s.slice(-980))
        .catch(() => ""),
    );
    throw e;
  } finally {
    await c.close();
  }
}

async function extras(b, url, tag) {
  let c = await context(b),
    p = await open(c, url),
    go = (a, id) => click(p, a, id);
  try {
    await nav(p, "settings");
    await go("channel");
    await fill(p, "channelName", "Wochenpost");
    await fill(p, "slots", "99:00");
    await go("saveChannel");
    assert(await p.locator("#err").innerText());
    await fill(p, "slots", "12:00, 13:15");
    await go("saveChannel");
    let chan = await p.evaluate(() => S.channels.at(-1));
    assert.deepEqual(chan.slots, ["12:00", "13:15"]);
    await go("channel", chan.id);
    await go("deleteChannel");
    assert.equal(await p.evaluate(() => S.channels.length), 3);
    await go("zone");
    await fill(p, "zone", "America/New_York");
    await go("setZone");
    assert.equal(await p.evaluate(() => S.zone), "America/New_York");
    await p.selectOption("#theme", "contrast");
    assert.equal(await p.getAttribute("html", "data-tone"), "contrast");
    await go("restore");
    await go("use");
    assert.equal(await p.evaluate(() => S.zone), "Europe/Berlin");
    await nav(p, "idea");
    await go("newIdea");
    await fill(p, "title", "<img src=x onerror=alert()>");
    await go("store");
    assert.equal(await p.locator("#content img").count(), 0);
    await go("deleteIdea");
    assert.equal(await p.evaluate(() => S.ideas.length), 0);
    await nav(p, "cal");
    await go("next");
    await go("prev");
    await go("today");
    await go("day");
    await go("new");
    await fill(p, "title", "Zeichentest");
    await p.locator("textarea:visible").first().fill("X".repeat(501));
    await go("store");
    await go("submit");
    assert((await p.locator("#err").innerText()).includes("überschritten"));
    await go("edit");
    await p.locator("textarea:visible").first().fill("Zweiter Versuch");
    await p.locator("#images").setInputFiles({
      name: "bad.svg",
      mimeType: "image/svg+xml",
      buffer: Buffer.from("<svg></svg>"),
    });
    await p.waitForFunction(() =>
      document.querySelector("#err").innerText.includes("JPEG"),
    );
    await go("store");
    await go("submit");
    await go("approve");
    await go("move");
    await fill(p, "date", "2027-10-31T02:30");
    await go("saveMove");
    assert((await p.locator("#err").innerText()).includes("Ortszeit"));
    await go("close");
    await nav(p, "queue");
    await go("detail");
    await go("delete");
    assert.equal(await p.evaluate(() => S.posts.length), 0);
    await go("sample");
    await nav(p, "settings");
    await go("resetSample");
    assert.equal(await p.evaluate(() => S.posts.length), 6);
    await go("sample");
    assert.equal(await p.evaluate(() => S.posts.length), 0);
    console.log(
      tag,
      "channels, zone, restore, injection, validation, sample PASS",
    );
  } finally {
    await c.close();
  }
}

(async () => {
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  let origin = "http://127.0.0.1:" + server.address().port;
  for (let engine of ["chromium", "webkit"]) {
    if (process.env.ENGINE && engine !== process.env.ENGINE) continue;
    let b = await pw[engine].launch({
      headless: true,
      ...(engine === "chromium"
        ? {
            args: [
              "--enable-experimental-web-platform-features",
              "--enable-features=WebMCP",
            ],
          }
        : {}),
    });
    console.log(engine, b.version());
    try {
      for (let [i, url] of [
        pathToFileURL(path.join(root, "index.html")).href,
        origin,
      ].entries()) {
        let tag = engine + (i ? "HTTP" : "File");
        if (process.env.MODE === "edge") {
          if (!i) await edge(b, url, tag);
          continue;
        }
        if (i === 0 && ["extras", undefined].includes(process.env.MODE))
          await extras(b, url, tag);
        if (process.env.MODE === "extras") continue;
        if (process.env.MODE !== "flows") await views(b, url, tag);
        if (process.env.MODE !== "views") await flows(b, url, tag, origin);
      }
    } finally {
      await b.close();
    }
  }
  assert.deepEqual(external, []);
  console.log("PASS");
})()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => server.close());

async function edge(b, url, tag) {
  let c = await context(b);
  await c.addInitScript(() => {
    window.observed = [];
    Object.defineProperties(navigator, {
      clipboard: { value: { writeText: async (t) => window.observed.push(t) } },
      share: {
        value: async (x) =>
          window.observed.push({ text: x.text, count: x.files?.length }),
      },
      canShare: { value: () => true },
    });
    window.print = () => window.observed.push("print");
  });
  let p = await open(c, url),
    go = (a, id) => click(p, a, id);
  try {
    await go("sample");
    let [one, review] = await p.evaluate(() => S.posts);
    await go("filter", one.c);
    assert.equal(await p.locator(".item").count(), 3);
    await fill(p, "search", "draußen");
    assert.equal(await p.locator(".item").count(), 3);
    await fill(p, "search", "Erster Frost");
    assert.equal(await p.locator(".item").count(), 1);
    await go("detail", one.id);
    await go("handover");
    await go("copy");
    await go("share");
    assert.deepEqual(await p.evaluate(() => window.observed), [
      one.text,
      { text: one.text, count: 1 },
    ]);
    await go("close");
    await nav(p, "chart");
    await go("print");
    assert.equal(await p.evaluate(() => window.observed.at(-1)), "print");
    await nav(p, "queue");
    await p.selectOption("#channels", "");
    await go("detail", review.id);
    let packageFile = await download(p, "package");
    await go("close");
    await nav(p, "review");
    await input(p, "openReview", packageFile);
    await go("takeReview");
    await fill(p, "answer", "Überarbeiten");
    let response = await download(p, "answer", "changes.json");
    let code = await p.locator("dialog h2").last().innerText();
    await go("close");
    await go("detail", review.id);
    await go("edit");
    await fill(p, "title", "Neuere Fassung");
    await go("store");
    await go("submit");
    await go("close");
    await nav(p, "review");
    await input(p, "openReply", response);
    await fill(p, "fingerprint", code);
    await go("takeReply");
    assert((await p.locator("#err").innerText()).includes("Veraltetes"));
    await go("close");
    await nav(p, "queue");
    await go("detail", review.id);
    await go("edit");
    await go("remove");
    await go("store");
    assert.equal(await p.evaluate(() => S.posts[1].media.length), 0);
    await go("close");
    await go("sample");
    await go("new");
    await fill(p, "title", "Zwischenstand");
    await go("close");
    await go("discard");
    assert.equal(await p.locator("#drafts").innerText(), "");
    await nav(p, "settings");
    await go("connect");
    await fill(p, "host", "https://test.invalid/nonroot");
    await go("register");
    assert((await p.locator("#err").innerText()).includes("HTTPS"));
    await go("close");
    await nav(p, "chart");
    await input(p, "csvIn", {
      name: "bogus.csv",
      mimeType: "text/csv",
      buffer: Buffer.from("x;y"),
    });
    await go("takeCSV");
    assert((await p.locator("#err").innerText()).includes("Spalten"));
    await go("close");
    await nav(p, "queue");
    await p.setViewportSize({ width: 320, height: 680 });
    await go("new");
    await fill(p, "title", "Mobiler Entwurf");
    await p.locator("textarea:visible").first().fill("Mit kleiner Breite");
    await go("store");
    await go("submit");
    await go("approve");
    await go("close");
    await go("detail");
    await go("edit");
    await p.locator("textarea:visible").first().fill("Text geändert");
    await go("store");
    assert.equal(await p.locator('dialog [data-a="handover"]').count(), 0);
    await go("close");
    await nav(p, "queue");
    await p.setViewportSize({ width: 390, height: 844 });
    await go("detail");
    await go("submit");
    await go("approve");
    await go("handover");
    await go("manual");
    await fill(p, "reference", "");
    await go("confirmManual");
    assert((await p.locator("#err").innerText()).includes("Beleg"));
    await go("close");
    console.log(
      tag,
      "mobile workflows, invalid address, CSV, stale reply, copy/share/print doubles PASS",
    );
  } finally {
    await c.close();
  }
}
