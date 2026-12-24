// Unterschriebene Freigaben: vollständiger Weg über getrennte Profile und Angriffe auf die Dateien.
const pw = require(process.env.PW || "playwright-core"),
  fs = require("node:fs"),
  path = require("node:path"),
  http = require("node:http"),
  assert = require("node:assert/strict"),
  { createHash } = require("node:crypto"),
  { pathToFileURL } = require("node:url");
const work = path.resolve(".work"),
  html = path.resolve(process.env.ROOT || ".", "index.html");
fs.mkdirSync(work, { recursive: true });
process.env.TMPDIR = work;
const sha = (s) => createHash("sha256").update(s).digest("hex"),
  codeOf = (o) => sha(JSON.stringify(o)).slice(0, 12),
  clone = structuredClone,
  password = "Demo-Kennwort nur im Test 01",
  signedLine =
    "Extern, Unterschrift geprüft, Schlüssel hinterlegt als Demoprüfung 01",
  problems = [];

const click = async (p, a, id = "") => {
  let base = (await p.locator("dialog[open]").count()) ? "dialog " : "";
  await p
    .locator(`${base}[data-a="${a}"]${id ? `[data-id="${id}"]` : ""}:visible`)
    .first()
    .click();
  await p.waitForFunction(() => !document.body.hasAttribute("aria-busy"));
};
const nav = async (p, id) => {
  if (await p.locator("dialog[open]").count()) await click(p, "close");
  await click(p, "tab", id);
};
const err = (p) => p.locator("#err").innerText();
const dialog = (p) => p.locator("dialog[open]").innerText();
const save = async (p, a, id) => {
  let [d] = await Promise.all([p.waitForEvent("download"), click(p, a, id)]),
    file = fs.mkdtempSync(path.join(work, "signatur-")) + "/";
  file += d.suggestedFilename();
  await d.saveAs(file);
  return file;
};
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const asFile = (o, name = "datei.json") => ({
  name,
  mimeType: "application/json",
  buffer: Buffer.isBuffer(o) ? o : Buffer.from(JSON.stringify(o, null, 2)),
});
const posts = (p) => p.evaluate(() => S.posts);
// Was außerhalb der Rahmen steht, liest sich als Aussage der App.
const appText = (p) =>
  p.evaluate(() => {
    let copy = $("#modal").cloneNode(true);
    copy.querySelectorAll("blockquote, .card").forEach((x) => x.remove());
    return copy.textContent;
  });
const quotes = (p) =>
  p.evaluate(() =>
    $$("#modal blockquote > bdi").map((x) => [
      x.parentNode.previousElementSibling.textContent,
      x.textContent,
    ]),
  );
// Die Akte zählt Unterschriften nur auf. Name und Entscheidung nennt erst die Prüfung.
const listed = async (p) =>
  assert.equal(
    (await appText(p)).match(/Unterschriften([^]*)Verlauf/)[1].trim(),
    "Hier nur aufgelistet. Ob und wofür sie gelten, zeigt „Unterschrift prüfen“.Unterschrift 1Unterschrift prüfen",
  );
// Laufen die Zeichen nach dem fremden Text noch von links nach rechts?
const upright = (p, selector) =>
  p.locator(selector).evaluate((x) => {
    let r = document.createRange(),
      after = x.nextSibling.firstChild || x.nextSibling,
      left = [...after.textContent].map((_, i) => {
        r.setStart(after, i);
        r.setEnd(after, i + 1);
        return r.getBoundingClientRect().left;
      });
    return left.every((n, i) => !i || n >= left[i - 1]);
  });
// Alles, was der Browser für die Seite aufbewahrt.
const stored = (p) =>
  p.evaluate(async () => {
    let tx = db.transaction("records").objectStore("records"),
      get = (r) => new Promise((ok) => (r.onsuccess = () => ok(r.result))),
      names = await get(tx.getAllKeys()),
      values = await get(tx.getAll());
    return {
      names,
      text: JSON.stringify([
        values,
        { ...localStorage },
        { ...sessionStorage },
        await indexedDB.databases?.(),
      ]),
    };
  });

async function run(b, url, tag) {
  let contexts = [];
  async function profile() {
    let c = await b.newContext({
      viewport: { width: 1380, height: 940 },
      reducedMotion: "reduce",
      acceptDownloads: true,
    });
    contexts.push(c);
    await c.addInitScript(() =>
      addEventListener("securitypolicyviolation", (e) =>
        console.error("CSP " + e.violatedDirective),
      ),
    );
    c.on("request", (r) => {
      if (!r.url().startsWith(url) && !/^(data|blob):/.test(r.url()))
        problems.push(r.url());
    });
    let p = await c.newPage();
    p.setDefaultTimeout(15000);
    p.on("dialog", (d) => d.accept());
    p.on("pageerror", (e) => problems.push(e.message));
    p.on("console", (m) => {
      // Firefox meldet die absichtlich beschädigte Schlüsseldatei zusätzlich in der Konsole.
      if (m.type() === "error" && !m.text().includes("invalid tag"))
        problems.push(m.text());
    });
    await p.goto(url);
    await p.waitForSelector('h1:has-text("Warteschlange")');
    return p;
  }
  // Beitrag anlegen und Prüfpaket herunterladen.
  async function request(p, title) {
    await nav(p, "queue");
    await click(p, "new");
    await p.fill("#title", title);
    await p
      .locator("textarea:visible")
      .first()
      .fill("Text zu " + title);
    await click(p, "store");
    await click(p, "submit");
    let file = await save(p, "package");
    await click(p, "close");
    return read(file);
  }
  async function review(q, pack, state = "ok", note = "", key, secret) {
    await nav(q, "review");
    await click(q, "openReview");
    await q.locator("#file").setInputFiles(asFile(pack));
    await click(q, "takeReview");
    await q.fill("#answer", note);
    if (key) {
      await q.locator("dialog summary").click();
      await q.locator("#keyFile").setInputFiles(key);
      await q.fill("#keyPassword", secret ?? password);
    }
    return { get: async () => read(await save(q, "answer", state)) };
  }
  async function reply(p, file, code = "") {
    await nav(p, "review");
    await click(p, "openReply");
    await p.locator("#file").setInputFiles(asFile(file));
    await p.fill("#fingerprint", code);
    await click(p, "takeReply");
  }
  async function newKey(q) {
    await nav(q, "settings");
    await click(q, "newKey");
    await q.fill("#keyPassword", password);
    await q.fill("#keyRepeat", password);
    let secret = await save(q, "createKey"),
      print = await q.locator("dialog h2").last().innerText(),
      open = await save(q, "savePublic");
    assert((await dialog(q)).includes("Prüfe, ob sie angekommen ist"));
    await click(q, "close");
    return { secret, print, open };
  }
  async function register(p, open, name) {
    await nav(p, "settings");
    await click(p, "openSigner");
    await p.locator("#file").setInputFiles(open);
    await click(p, "takeSigner");
    await p.fill("#signerName", name);
    await p.check("#compared");
    await click(p, "saveSigner");
  }
  const proof = async (p, id, i = 0) => {
    if (await p.locator("dialog[open]").count()) await click(p, "close");
    await nav(p, "queue");
    await click(p, "detail", id);
    await click(p, "proof", id + "_" + i);
    return dialog(p);
  };
  const bytesOf = (file) => fs.readFileSync(file);
  try {
    let p = await profile(),
      q = await profile();

    // Ohne hinterlegten Schlüssel bleibt alles beim bisherigen Weg.
    let pack = await request(p, "Demobeitrag 01");
    assert.deepEqual(Object.keys(pack.data), [
      "format",
      "ticket",
      "v",
      "name",
      "title",
      "text",
      "at",
      "media",
    ]);
    let plain = await (await review(q, pack, "ok", "Passt")).get();
    assert.deepEqual(plain, {
      format: "redaktionstakt/antwort-1",
      ticket: pack.data.ticket,
      digest: pack.digest,
      state: "ok",
      note: "Passt",
    });
    await reply(p, plain);
    assert.equal(await err(p), "Vergleichscode oder Antwort ungültig.");
    await reply(p, plain, codeOf(plain));
    let [post] = await posts(p);
    assert.equal(post.state, "ok");
    assert.equal(
      post.log.at(-1).msg,
      "Extern · Freigegeben · Version 1 · Passt",
    );
    assert(!Object.hasOwn(post, "proofs"));
    assert.equal(await p.locator('dialog [data-a="proof"]').count(), 0);
    let before = await stored(p);
    assert(!before.names.some((n) => n.includes("signers")));
    assert(!before.text.includes("proofs"));
    await nav(p, "settings");
    let oldBackup = read(await save(p, "backup"));
    assert.deepEqual(Object.keys(oldBackup.data).sort(), [
      "channels",
      "ideas",
      "metrics",
      "posts",
      "zone",
    ]);
    console.log(tag, "ohne Schlüssel unverändert PASS");

    // Schlüsseldatei anlegen. Nichts davon bleibt im Browser.
    let empty = await stored(q);
    await nav(q, "settings");
    await click(q, "newKey");
    await q.fill("#keyPassword", "zu kurz");
    await click(q, "createKey");
    assert((await err(q)).includes("12 Zeichen"));
    await q.fill("#keyPassword", password);
    await q.fill("#keyRepeat", password + "x");
    await click(q, "createKey");
    assert((await err(q)).includes("nicht überein"));
    let key = await newKey(q),
      other = await newKey(q);
    assert.match(key.print, /^([0-9a-f]{4} ){7}[0-9a-f]{4}$/);
    assert(bytesOf(key.secret).toString().startsWith("age-encryption.org/v1"));
    assert(!bytesOf(key.secret).includes("geheim1."));
    assert(!bytesOf(key.open).includes("geheim1."));
    assert.deepEqual(await stored(q), empty);

    // Fingerabdruck und öffentlicher Teil lassen sich mit Datei und Kennwort wieder abrufen.
    await nav(q, "settings");
    await click(q, "openKey");
    await click(q, "takeKey");
    assert.equal(await err(q), "Schlüsseldatei und Kennwort angeben.");
    for (let [file, secret, text] of [
      [key.secret, "Falsches Kennwort 01", "Kennwort stimmt nicht"],
      [key.open, password, "keine Schlüsseldatei"],
    ]) {
      await q.locator("#keyFile").setInputFiles(file);
      await q.fill("#keyPassword", secret);
      await click(q, "takeKey");
      assert((await err(q)).includes(text), await err(q));
    }
    await q.locator("#keyFile").setInputFiles(key.secret);
    await click(q, "takeKey");
    assert.equal(await q.locator("dialog h2").last().innerText(), key.print);
    assert.equal(await q.locator('dialog [data-a="saveKey"]').count(), 0);
    let again = await save(q, "savePublic");
    assert.equal(path.basename(again), path.basename(key.open));
    assert.deepEqual(read(again), read(key.open));
    await click(q, "close");
    assert.equal(await q.evaluate(() => ownKey), null);
    assert.deepEqual(await stored(q), empty);

    // Speichert ein anderes Fenster im Plan, lässt sich der neue Schlüssel trotzdem sichern.
    let one = await profile(),
      two = await one.context().newPage();
    await two.goto(url);
    await two.waitForSelector('h1:has-text("Warteschlange")');
    await nav(one, "settings");
    await click(one, "newKey");
    await one.fill("#keyPassword", password);
    await one.fill("#keyRepeat", password);
    let first = await save(one, "createKey");
    await two.evaluate(() =>
      save((s) =>
        s.ideas.push({
          id: uid(),
          title: "Neu",
          text: "",
          topic: "",
          tags: "",
          campaign: "",
        }),
      ),
    );
    await one.waitForFunction(() => editingRev !== rev);
    assert.equal(await err(one), "");
    assert.deepEqual(bytesOf(await save(one, "saveKey")), bytesOf(first));
    assert.equal(
      read(await save(one, "savePublic")).public.slice(0, 7),
      "pruef1.",
    );
    // Dasselbe gilt für eine schon geschriebene externe Prüfung.
    await review(one, pack, "changes", "Bitte kürzen");
    await two.evaluate(() => save((s) => (s.ideas[0].title = "Geändert")));
    await one.waitForFunction(() => editingRev !== rev);
    assert.equal(await err(one), "");
    let written = read(await save(one, "answer", "changes"));
    assert.equal(written.note, "Bitte kürzen");
    // Andere Dialoge verlangen weiter den aktuellen Stand.
    await nav(one, "settings");
    await click(one, "openSigner");
    await two.evaluate(() => save((s) => (s.ideas = [])));
    await one.waitForFunction(() => editingRev !== rev);
    assert((await err(one)).startsWith("Ein anderer Tab"));
    await one.locator("#file").setInputFiles(key.open);
    await click(one, "takeSigner");
    assert((await err(one)).startsWith("Stand geändert"));
    await one.context().close();
    console.log(tag, "eigenen Schlüssel wieder abrufen PASS");

    // Hinterlegen nur mit lesbarer Datei, Namen und bestätigtem Vergleich.
    await nav(p, "settings");
    await click(p, "openSigner");
    let broken = read(key.open);
    broken.public = broken.public.slice(0, -4);
    for (let [file, text] of [
      [key.secret, "JSON"],
      [asFile(broken), "beschädigt"],
      [asFile(plain), "ungültig"],
      [
        asFile({ ...broken, public: broken.public + "A".repeat(50000) }),
        "ungültig",
      ],
      [asFile({ ...read(key.open), name: "Fremder Name" }), "ungültig"],
    ]) {
      await p.locator("#file").setInputFiles(file);
      await click(p, "takeSigner");
      assert((await err(p)).includes(text), text);
    }
    await p.locator("#file").setInputFiles(key.open);
    await click(p, "takeSigner");
    assert((await dialog(p)).includes(key.print));
    // Ein Doppeltipp bestätigt nichts Ungelesenes: In der ersten halben Sekunde bleibt der Haken leer.
    await click(p, "close");
    await click(p, "openSigner");
    await p.locator("#file").setInputFiles(key.open);
    assert.deepEqual(
      await p.evaluate(async () => {
        await action("takeSigner", "");
        let start = performance.now(),
          box = $("#compared"),
          button = $('[data-a="saveSigner"]'),
          locked = () =>
            box.matches(":disabled") && button.matches(":disabled");
        box.click();
        let early = [box.checked, locked()];
        while (locked()) await new Promise((ok) => setTimeout(ok, 5));
        let waited = performance.now() - start >= 480;
        box.click();
        let late = box.checked;
        box.click();
        return [
          ...early,
          waited,
          late,
          !!$('#modal header [data-a="close"]:not(:disabled)'),
        ];
      }),
      [false, true, true, true, true],
    );
    await p.fill("#signerName", "Demoprüfung 01");
    await click(p, "saveSigner");
    assert((await err(p)).includes("Fingerabdruck vergleichen"));
    await p.check("#compared");
    await click(p, "saveSigner");
    let settings = await p.locator("#content").innerText();
    assert(settings.includes("Demoprüfung 01"));
    assert(settings.includes(key.print));
    assert(settings.includes("keine qualifizierte elektronische Signatur"));
    // Leerraum am Zeilenende, etwa nach dem Weg über eine Mail, ergibt denselben Schlüssel.
    let spaced = bytesOf(key.open).toString().replace(/$/gm, " \t\r");
    await click(p, "openSigner");
    await p.locator("#file").setInputFiles(asFile(Buffer.from(spaced)));
    await click(p, "takeSigner");
    assert((await dialog(p)).includes(key.print));
    await p.fill("#signerName", "Zweiter Name");
    await p.check("#compared");
    await click(p, "saveSigner");
    assert((await err(p)).includes("bereits hinterlegt"));
    console.log(tag, "Schlüssel anlegen und hinterlegen PASS");

    // Falsches Kennwort, falsche und beschädigte Datei erzeugen keine Antwort.
    pack = await request(p, "Demobeitrag 02");
    let damaged = Buffer.from(bytesOf(key.secret));
    damaged[damaged.length - 3] ^= 1;
    for (let [file, secret, text] of [
      [key.secret, "Falsches Kennwort 01", "Kennwort stimmt nicht"],
      [key.secret, "", "beide Felder leer"],
      [key.open, password, "keine Schlüsseldatei"],
      [asFile(damaged, "defekt.age"), password, "beschädigt"],
    ]) {
      await review(q, pack, "ok", "", file, secret);
      await click(q, "answer", "ok");
      assert((await err(q)).includes(text), text + " " + (await err(q)));
      assert.equal(await q.locator("#work").innerText(), "");
      assert(await q.locator("#answer").isEnabled());
    }

    // Während der Rechnung nimmt kein Feld etwas an. Das Ergebnis nennt, was unterschrieben wurde.
    let rushed = async (a, fields) => {
      let boxes = [],
        handles = [];
      for (let f of fields) {
        await q.locator(f).scrollIntoViewIfNeeded();
        handles.push(await q.$(f));
      }
      await q
        .locator(`dialog [data-a="${a}"]`)
        .first()
        .scrollIntoViewIfNeeded();
      for (let h of handles) boxes.push(await h.boundingBox());
      let state = q.evaluate(
          () =>
            new Promise((ok) => {
              let work = $("#work");
              new MutationObserver((_, o) => {
                if (!work.textContent) return;
                o.disconnect();
                ok([
                  $$("#modal input, #modal textarea, #modal button")
                    .filter((x) => !x.matches(":disabled"))
                    .map((x) => x.dataset.a),
                  document.activeElement.id,
                ]);
              }).observe(work, { childList: true });
            }),
        ),
        wait = q.waitForEvent("download");
      await q.locator(`dialog [data-a="${a}"]`).first().click();
      for (let box of boxes) {
        await q.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
        await q.keyboard.type(" ABER X9");
      }
      let d = await wait,
        file = fs.mkdtempSync(path.join(work, "signatur-")) + "/datei";
      await d.saveAs(file);
      await q.waitForFunction(() => !document.body.hasAttribute("aria-busy"));
      assert.deepEqual(await state, [["close"], "modal"]);
      return [file, await Promise.all(handles.map((h) => h.inputValue()))];
    };
    await review(q, pack, "ok", "Passt.\nBitte so lassen.", key.secret);
    let [quick, shown] = await rushed("answer", ["#answer"]);
    assert.deepEqual(shown, ["Passt.\nBitte so lassen."]);
    assert.equal(JSON.parse(read(quick).reply).note, shown[0]);
    assert(
      (await appText(q)).includes("Unterschriebene Entscheidung · Freigegeben"),
    );
    assert.deepEqual(await quotes(q), [
      ["Unterschriebene Rückmeldung", shown[0]],
    ]);
    await nav(q, "settings");
    await click(q, "newKey");
    await q.fill("#keyPassword", password);
    await q.fill("#keyRepeat", password);
    [quick, shown] = await rushed("createKey", ["#keyPassword", "#keyRepeat"]);
    assert.deepEqual(shown, [password, password]);
    await click(q, "close");
    await click(q, "openKey");
    await q.locator("#keyFile").setInputFiles(quick);
    await q.fill("#keyPassword", password);
    await click(q, "takeKey");
    assert.equal(await err(q), "");

    // Eine abgebrochene Dateiauswahl schließt den Dialog nicht, Escape weiterhin.
    await review(q, pack, "ok", "Lange Rückmeldung", key.secret);
    await q.locator("#keyFile").dispatchEvent("cancel");
    if (tag.startsWith("chromium")) {
      // Derselbe Fall mit dem echten Ereignis des Browsers.
      let cdp = await q.context().newCDPSession(q);
      await cdp.send("Page.setInterceptFileChooserDialog", {
        enabled: true,
        cancel: true,
      });
      await q.evaluate(() => {
        window.cancelled = 0;
        modal.addEventListener("cancel", (e) => (cancelled += e.isTrusted));
      });
      await q.locator("#keyFile").click();
      await q.waitForFunction(() => cancelled === 1);
      await cdp.detach();
    }
    assert.equal(await q.inputValue("#answer"), "Lange Rückmeldung");
    assert.equal(await q.inputValue("#keyPassword"), password);
    assert(await q.evaluate(() => modal.open && !!inbound));
    await q.keyboard.press("Escape");
    await q.waitForFunction(() => !modal.open);
    await nav(p, "review");
    await click(p, "openReply");
    await p.fill("#fingerprint", "0123");
    await p.locator("#file").dispatchEvent("cancel");
    assert.equal(await p.inputValue("#fingerprint"), "0123");

    // Richtungszeichen in Kanal und Titel drehen weder Termin noch Versionsnummer um.
    let twisted = clone(pack);
    Object.assign(twisted.data, {
      name: "Demokanal \u202e",
      title: "Demotitel \u202e",
      at: "2027-01-12T08:30:00.000Z",
      v: 12,
    });
    twisted.digest = sha(JSON.stringify(twisted.data));
    await review(q, twisted);
    assert.deepEqual(await quotes(q), [["Titel", twisted.data.title]]);
    assert(!(await appText(q)).includes("Demotitel"));
    assert((await appText(q)).includes("Version 12 · Europe/Berlin"));
    assert(await upright(q, "#modal blockquote"));
    assert(await upright(q, "#modal .card small > bdi"));
    console.log(tag, "Sperre, Dateiauswahl, Richtungszeichen PASS");

    // Abbrechen vor und während der Rechnung. Nichts wird heruntergeladen, kein Kennwort bleibt stehen.
    let downloads = 0,
      count = () => downloads++;
    q.on("download", count);
    for (let [a, wait, mouse] of [
      ["answer", 0],
      ["answer", 100],
      ["answer", 100, true],
      ["createKey", 100],
    ]) {
      if (a === "answer") await review(q, pack, "ok", "", key.secret, password);
      else {
        await nav(q, "settings");
        await click(q, "newKey");
        await q.fill("#keyPassword", password);
        await q.fill("#keyRepeat", password);
      }
      let box = await q.locator('dialog [data-a="close"]').boundingBox();
      await q.locator(`dialog [data-a="${a}"]`).first().click();
      await q.waitForTimeout(wait);
      if (mouse) await q.mouse.click(box.x + 9, box.y + 9);
      else await q.keyboard.press("Escape");
      await q.waitForFunction(() => !document.body.hasAttribute("aria-busy"));
      await q.waitForTimeout(300);
      assert.equal(await q.locator("dialog[open]").count(), 0);
      assert.equal(await q.locator("#toast").innerText(), "Abgebrochen.");
      assert.equal(await q.locator("#keyPassword").count(), 0);
      assert.equal(await q.evaluate(() => inbound || ownKey), null);
    }
    q.off("download", count);
    assert.equal(downloads, 0);
    await click(q, "newKey");
    await q.fill("#keyPassword", password);
    await q.keyboard.press("Escape");
    await q.locator("#keyPassword").waitFor({ state: "detached" });

    // Vollständiger Weg ohne Vergleichscode.
    let signed = await (
      await review(q, pack, "ok", "Freigabe mit Schlüssel", key.secret)
    ).get();
    assert((await dialog(q)).includes(key.print));
    assert.equal(
      await q.locator("dialog h2").last().innerText(),
      codeOf(signed),
    );
    assert.deepEqual(Object.keys(signed), [
      "format",
      "reply",
      "public",
      "signature",
    ]);
    let content = JSON.parse(signed.reply);
    assert.deepEqual(Object.keys(content), [
      "format",
      "ticket",
      "digest",
      "state",
      "note",
      "at",
    ]);
    assert.equal(content.ticket, pack.data.ticket);
    assert.equal(content.digest, pack.digest);
    assert.deepEqual(await stored(q), empty);

    // Jeder veränderte Teil wird abgewiesen, auch mit passendem Vergleichscode.
    let id = (await posts(p)).at(-1).id,
      forged = [];
    for (let change of [
      { state: "changes" },
      { note: "Untergeschoben" },
      { digest: "0".repeat(64) },
      { ticket: "00000000-0000-4000-8000-000000000000" },
      { at: "2026-01-01T00:00:00.000Z" },
    ])
      forged.push({
        ...signed,
        reply: JSON.stringify({ ...content, ...change }),
      });
    // Gleicher Inhalt in anderer Schreibweise sind andere Bytes.
    forged.push({ ...signed, reply: signed.reply.replace(":", ": ") });
    let flip = (s, at) =>
      s.slice(0, at) + (s[at] === "A" ? "B" : "A") + s.slice(at + 1);
    forged.push(
      { ...signed, signature: flip(signed.signature, 90) },
      { ...signed, signature: flip(signed.signature, 4450) },
      { ...signed, signature: signed.signature.slice(0, -8) },
      { ...signed, public: read(other.open).public },
      { ...signed, public: "pruef1.unlesbar" },
      await q.evaluate(
        ([x]) => {
          // Gleicher Inhalt, für einen anderen Zweck unterschrieben.
          let k = Schutz.signingKey();
          return {
            ...x,
            public: k.public,
            signature: Schutz.sign(
              k.secret,
              "andere-app/antwort/2",
              encode(x.reply),
            ),
          };
        },
        [signed],
      ),
    );
    for (let file of forged) {
      await reply(p, file, codeOf(file));
      assert((await err(p)).startsWith("Unterschrift ungültig"), await err(p));
    }
    for (let file of [
      { ...signed, signature: "" },
      (({ signature, ...rest }) => rest)(signed),
    ]) {
      await reply(p, file, codeOf(file));
      assert((await err(p)).startsWith("Unterschrift fehlt"));
    }
    // Als alte Antwort ausgegeben: ohne Code kein Weg hinein.
    let { at, ...bare } = { ...content, format: "redaktionstakt/antwort-1" };
    await reply(p, bare);
    assert((await err(p)).startsWith("Antwort ohne Unterschrift"));
    await reply(p, signed, "000000000000");
    assert((await err(p)).includes("Vergleichscode"));
    assert.equal((await posts(p)).at(-1).state, "review");
    assert(!Object.hasOwn((await posts(p)).at(-1), "proofs"));

    // Dritte Redaktion mit demselben hinterlegten Schlüssel, aber ohne diesen Vorgang.
    let third = await profile();
    await register(third, key.open, "Demoprüfung 01");
    await request(third, "Demobeitrag 02");
    await reply(third, signed);
    assert((await err(third)).includes("unbekanntes Paket"));
    assert.equal((await posts(third))[0].state, "review");

    await reply(p, signed);
    post = (await posts(p)).at(-1);
    assert.equal(post.state, "ok");
    assert.equal(post.approved, 1);
    assert.equal(
      post.log.at(-1).msg,
      signedLine + " · Freigegeben · Version 1 · Freigabe mit Schlüssel",
    );
    assert.deepEqual(post.proofs, [
      {
        v: 1,
        channel: "Mastodon",
        name: "Demoprüfung 01",
        reply: signed.reply,
        public: signed.public,
        signature: signed.signature,
      },
    ]);
    await reply(p, signed);
    assert((await err(p)).includes("Veraltetes"));
    console.log(tag, "unterschriebene Freigabe und Angriffe PASS");

    // Andere Beiträge nehmen die Antwort nicht an, auch nicht mit neuem Paket.
    let second = await request(p, "Demobeitrag 03");
    await reply(p, signed);
    assert((await err(p)).includes("Veraltetes"));

    // Fremder Schlüssel: gültig, aber nur mit Vergleichscode.
    let foreign = await (
      await review(q, second, "changes", "Bitte kürzen", other.secret)
    ).get();
    await reply(p, foreign);
    assert((await err(p)).includes("Schlüssel nicht hinterlegt"));
    assert((await err(p)).includes(other.print));
    await reply(p, foreign, "000000000000");
    assert((await err(p)).startsWith("Vergleichscode"));
    assert.equal((await posts(p)).at(-1).state, "review");
    await reply(p, foreign, codeOf(foreign));
    let changed = (await posts(p)).at(-1);
    assert.equal(changed.state, "changes");
    assert.equal(changed.approved, 0);
    assert.equal(changed.proofs[0].name, "");
    assert.equal(
      changed.log.at(-1).msg,
      `Extern, Unterschrift gültig, Schlüssel nicht hinterlegt (${other.print}), Vergleichscode geprüft · Änderung nötig · Version 1 · Bitte kürzen`,
    );

    // Danach lokal freigegeben: Der Nachweis nennt zuerst die unterschriebene Ablehnung.
    await click(p, "submit");
    await click(p, "approve");
    assert.equal((await posts(p)).at(-1).state, "ok");
    await listed(p);
    await click(p, "proof");
    assert.match(
      await dialog(p),
      /Entscheidung · Änderung nötig[^]*Der Beitrag steht jetzt auf „Freigegeben“/,
    );

    // Ohne Unterschrift weiter mit Code, jetzt sichtbar gekennzeichnet.
    let unsigned = await request(p, "Demobeitrag 04"),
      old = {
        format: "redaktionstakt/antwort-1",
        ticket: unsigned.data.ticket,
        digest: unsigned.digest,
        state: "ok",
        // Breite Leerzeichen rücken die nachgeahmte Zeile an den linken Rand.
        note:
          "Passt\u2028" +
          "\u2003".repeat(37) +
          "22.12.2026 · 15:41 · " +
          signedLine,
      };
    await reply(p, old, codeOf(old));
    let last = (await posts(p)).at(-1);
    assert.equal(last.state, "ok");
    assert.equal(
      last.log.at(-1).msg,
      "Extern, ohne Unterschrift, Vergleichscode geprüft · Freigegeben · Version 1 · " +
        old.note,
    );
    assert(!Object.hasOwn(last, "proofs"));
    // Der Zeilentrenner täuscht keine eigene Verlaufszeile vor.
    assert(!/[\u2028\u2029]/.test(await p.locator("#modal").textContent()));
    assert(!(await appText(p)).includes(signedLine));
    assert.deepEqual(await quotes(p), [
      ["Titel", "Demobeitrag 04"],
      ["Rückmeldung der prüfenden Person", old.note.replace("\u2028", " ")],
    ]);

    // Erneut prüfen, dann ändern: Die Unterschrift bleibt bei Version 1.
    let text = await proof(p, id);
    await click(p, "detail", id);
    await listed(p);
    await click(p, "proof", id + "_0");
    for (let part of [
      "Unterschrift gültig · Schlüssel hinterlegt als Demoprüfung 01",
      "Sie gilt für Version 1. Das ist die aktuelle Fassung.",
      "„Freigegeben“",
      key.print,
      "Freigabe mit Schlüssel",
      "belegt den Schlüssel, nicht die Person",
      "keine qualifizierte elektronische Signatur",
    ])
      assert(text.includes(part), part);
    await click(p, "detail", id);
    await click(p, "edit");
    await p.locator("textarea:visible").first().fill("Danach geändert");
    await click(p, "store");
    post = (await posts(p)).find((x) => x.id === id);
    assert.equal(post.state, "draft");
    assert.equal(post.approved, 0);
    assert.equal(await p.locator('dialog [data-a="handover"]').count(), 0);
    text = await proof(p, id);
    assert(
      text.includes("Sie gilt für Version 1. Aktuell ist Version 2. Dafür"),
    );
    assert(text.includes("„Entwurf“"));
    assert(text.includes("Text zu Demobeitrag 02"));
    assert(!text.includes("Danach geändert"));
    await click(p, "detail", id);
    await click(p, "variant");
    await click(p, "store");
    assert(!Object.hasOwn((await posts(p)).at(-1), "proofs"));

    // Entfernen nimmt das Vertrauen, nicht den Nachweis. Ein voriger Stand gibt es nicht zurück.
    await nav(p, "settings");
    await click(p, "dropSigner");
    assert(
      !(await p.locator("#content").innerText()).includes("Demoprüfung 01"),
    );
    text = await proof(p, id);
    assert(text.includes("Unterschrift gültig · Schlüssel nicht hinterlegt"));
    assert.deepEqual((await quotes(p))[0], [
      "Vermerkter Name bei der Übernahme",
      "Demoprüfung 01",
    ]);
    assert(text.includes(key.print));
    await click(p, "detail", id);
    await listed(p);
    let removed = await request(p, "Demobeitrag 05"),
      late = await (await review(q, removed, "ok", "", key.secret)).get();
    await reply(p, late);
    assert((await err(p)).includes("Schlüssel nicht hinterlegt"));

    // Ohne hinterlegten Schlüssel ahmt die Rückmeldung die geprüfte Unterschrift nach. Sie steht beschriftet im Rahmen.
    let fake = {
      format: "redaktionstakt/antwort-1",
      ticket: removed.data.ticket,
      digest: removed.digest,
      state: "ok",
      note: "Unterschrift geprüft, Schlüssel hinterlegt als Demoprüfung 01 · Freigabe mit Schlüssel",
    };
    await reply(p, fake, codeOf(fake));
    let lines = (await posts(p)).flatMap((x) =>
      x.log.map((y) => y.msg).filter((m) => m.includes(fake.note.slice(0, 40))),
    );
    assert.equal(new Set(lines).size, lines.length, "Verlaufszeilen gleich");
    assert.equal(
      lines.at(-1),
      "Extern · Freigegeben · Version 1 · " + fake.note,
    );
    assert.equal(lines.filter((m) => m.startsWith(signedLine)).length, 1);
    assert((await appText(p)).includes("Extern · Freigegeben · Version 1"));
    assert(!(await appText(p)).includes("Unterschrift geprüft"));
    assert.deepEqual(await quotes(p), [
      ["Titel", "Demobeitrag 05"],
      ["Rückmeldung der prüfenden Person", fake.note],
    ]);
    await nav(p, "settings");
    await click(p, "restore");
    await click(p, "use", "2");
    await nav(p, "settings");
    assert.equal(await p.locator('[data-a="dropSigner"]').count(), 0);
    console.log(tag, "erneute Prüfung, Änderung, Entfernen PASS");

    // Sicherung enthält die Nachweise, aber weder Liste noch Geheimnisse.
    let backupFile = await save(p, "backup"),
      backup = read(backupFile);
    let kept = backup.data.posts.find((x) => x.id === id);
    assert.equal(kept.proofs[0].signature, signed.signature);
    assert.equal(kept.proofs[0].reply, signed.reply);
    let everything =
      bytesOf(backupFile) + (await stored(p)).text + (await stored(q)).text;
    assert(!everything.includes("geheim1."));
    assert(!everything.includes(password));
    assert(!Object.hasOwn(backup.data, "signers"));
    let load = async (page, data) => {
      await nav(page, "settings");
      await click(page, "import");
      await page.locator("#file").setInputFiles(asFile(data));
      await click(page, "takeBackup");
    };
    let fresh = await profile();
    await load(fresh, backup);
    assert.equal((await posts(fresh)).find((x) => x.id === id).state, "draft");
    text = await proof(fresh, id);
    assert(text.includes("Unterschrift gültig · Schlüssel nicht hinterlegt"));
    assert(text.includes("Sie gilt für Version 1."));
    await register(fresh, key.open, "Eigener Name 01");
    assert((await proof(fresh, id)).includes("hinterlegt als Eigener Name 01"));

    // Veränderte Sicherungen fallen bei der erneuten Prüfung auf.
    let bad = clone(backup),
      target = bad.data.posts.find((x) => x.id === id);
    target.proofs[0].reply = target.proofs[0].reply.replace(
      "Freigabe mit",
      "Freigabe ohne",
    );
    await load(fresh, bad);
    await click(fresh, "detail", id);
    await listed(fresh);
    await click(fresh, "proof", id + "_0");
    assert((await err(fresh)).startsWith("Unterschrift ungültig"));

    // Nie geprüfter Text unter der Nummer der unterschriebenen Fassung, als Entwurf und als veröffentlichter Beitrag.
    let direct = async () => {
      await fresh.evaluate((x) => detail(x), id);
      await click(fresh, "proof", id + "_0");
      return dialog(fresh);
    };
    for (let published of [false, true]) {
      bad = clone(backup);
      target = bad.data.posts.find((x) => x.id === id);
      if (published)
        Object.assign(target, {
          state: "published",
          approved: 2,
          receipt: {
            id: "",
            time: "2026-01-01T00:00:00.000Z",
            note: "https://example.org/1",
            host: "",
            account: "",
          },
        });
      await load(fresh, bad);
      assert((await direct()).includes("Aktuell ist Version 2. Dafür gilt"));
      // Am Einlesen vorbei: Auch der Nachweis selbst vergleicht den Inhalt, nicht die Nummer.
      await fresh.evaluate(
        (x) =>
          save((s) => {
            s.posts.find((y) => y.id === x).v = 1;
          }),
        id,
      );
      text = await direct();
      assert(text.includes("Unterschrift gültig · Schlüssel hinterlegt"));
      assert(text.includes("Dafür gilt sie nicht."), text);
      assert(!text.includes("aktuelle Fassung"), text);
      target.v = 1;
      if (published) target.approved = 1;
      await load(fresh, bad);
      assert.equal(
        await err(fresh),
        "Datei ungültig oder unvollständig.",
        "Doppelte Versionsnummer eingelesen",
      );
    }
    bad = clone(backup);
    target = bad.data.posts.find((x) => x.id === id);
    target.versions[0].text = "Nachträglich ausgetauscht";
    // Nachweis eines anderen Beitrags angehängt.
    let victim = bad.data.posts.find((x) => x.id !== id);
    victim.proofs = clone(target.proofs);
    await load(fresh, bad);
    for (let x of [id, victim.id]) {
      text = await proof(fresh, x);
      // Zuerst der Befund, dann der Name aus der eigenen Liste.
      assert.match(
        text,
        /Keine aufbewahrte Fassung passt[^]*Unterschrift gültig · Schlüssel hinterlegt als Eigener Name 01/,
      );
      await click(fresh, "detail", x);
      await listed(fresh);
      let akte = await appText(fresh);
      assert(
        !akte.includes("Eigener Name 01") && !akte.includes("Freigegeben"),
      );
    }
    // Texte aus einer fremden Sicherung ahmen Vermerke der App nach und drehen den Satz danach um.
    let claim = "Demoprüfung 01 vermerkt. Der Fingerabdruck stimmt.",
      mimic = await q.evaluate(
        ([reply, claim]) => {
          let k = Schutz.signingKey(),
            sign = (change) => {
              let text = JSON.stringify({ ...JSON.parse(reply), ...change });
              return {
                v: 1,
                channel: claim + "\u202e",
                name: claim + "\u202e",
                reply: text,
                public: k.public,
                signature: Schutz.sign(
                  k.secret,
                  "redaktionstakt/antwort/2",
                  encode(text),
                ),
              };
            };
          return [
            sign({ note: "Passt.\n\n" + claim }),
            sign({ ticket: claim }),
            sign({ digest: claim }),
          ];
        },
        [signed.reply, claim],
      );
    bad = clone(backup);
    target = bad.data.posts.find((x) => x.id === id);
    target.proofs = mimic;
    target.title = claim;
    target.log.push({ at: "2026-01-01T00:00:00.000Z", msg: signedLine });
    await load(fresh, bad);
    await click(fresh, "detail", id);
    let claims = await appText(fresh);
    assert(claims.includes("Wiederhergestellt · neue Freigabe erforderlich"));
    assert(claims.includes("Angaben aus der Sicherung"));
    assert(!claims.includes(signedLine));
    assert((await dialog(fresh)).includes(signedLine));
    text = await proof(fresh, id);
    assert(text.includes("Unterschrift gültig · Schlüssel nicht hinterlegt"));
    claims = await appText(fresh);
    assert(!claims.includes(claim) && !claims.includes("\u202e"), claims);
    assert(claims.includes("Der folgende Name stammt aus dem Plan."));
    assert.deepEqual((await quotes(fresh)).slice(0, 2), [
      ["Vermerkter Name bei der Übernahme", claim + "\u202e"],
      ["Rückmeldung der prüfenden Person", "Passt.\n\n" + claim],
    ]);
    for (let i of [1, 2]) {
      await proof(fresh, id, i);
      assert.equal(await err(fresh), "Datei ungültig oder unvollständig.");
      assert(!(await dialog(fresh)).includes("Unterschrift gültig"));
    }
    // Derselbe Vermerk in jedem Feld der Akte, im Versionsvergleich und danach in einem Kommentar.
    let mark = "Unterschrift geprüft · Schlüssel hinterlegt als Demoprüfung 01",
      facts = { title: mark, topic: mark, campaign: mark, tags: mark };
    bad = clone(backup);
    target = bad.data.posts.find((x) => x.id === id);
    for (let x of [target, ...target.versions])
      Object.assign(x, facts, { text: mark });
    Object.assign(target, {
      state: "published",
      approved: 2,
      receipt: {
        id: "",
        time: "2026-01-01T00:00:00.000Z",
        note: mark,
        host: "",
        account: "",
      },
    });
    target.log = ["Manuell bestätigt", "Änderung nötig · Version 1"].map(
      (head) => ({ at: "2026-01-01T00:00:00.000Z", msg: `${head} · ${mark}` }),
    );
    await load(fresh, bad);
    await fresh.evaluate((x) => detail(x), id);
    let comment = "Passt · Version 1 · " + signedLine;
    await fresh.fill("#comment", comment);
    await click(fresh, "comment");
    claims = await appText(fresh);
    assert(claims.includes("Importierter Nachweis"));
    assert(!claims.includes("Schlüssel hinterlegt"), claims);
    let head = [
        ["Titel", mark],
        ["Thema, Kampagne, Tags", [mark, mark, mark].join(" · ")],
      ],
      framed = await quotes(fresh);
    assert.deepEqual(framed, [
      ...head,
      ["Angaben zur Übergabe", framed[2][1]],
      ...head,
      ...head,
      ["Redaktionskommentar", comment],
      ["Redaktionskommentar", mark],
      ["Beleg", mark],
    ]);
    assert(framed[2][1].startsWith("Manuell · " + mark));
    bad = clone(backup);
    bad.data.posts.find((x) => x.id === id).proofs[0].extra = 1;
    await load(fresh, bad);
    assert((await err(fresh)).includes("ungültig"));
    await load(fresh, oldBackup);
    assert.equal((await posts(fresh)).length, 1);

    // Kanal umbenannt: gleiche Version, keine Freigabe mehr, Nachweis bleibt lesbar.
    let channelPack = await request(fresh, "Demobeitrag 06"),
      channelReply = await (
        await review(q, channelPack, "ok", "", key.secret)
      ).get();
    await reply(fresh, channelReply);
    let named = (await posts(fresh)).at(-1);
    assert.equal(named.state, "ok");
    await nav(fresh, "settings");
    await click(fresh, "channel", named.c);
    await fresh.fill("#channelName", "Demokanal");
    await click(fresh, "saveChannel");
    assert.equal((await posts(fresh)).at(-1).state, "draft");
    text = await proof(fresh, named.id);
    assert(text.includes("Sie gilt für Version 1."));
    assert(text.includes("Der Kanal hieß damals anders. Für den heutigen"));
    assert.deepEqual((await quotes(fresh)).slice(0, 2), [
      ["Kanal bei der Übernahme", channelPack.data.name],
      ["Kanal heute", "Demokanal"],
    ]);
    assert(text.includes("„Entwurf“"));

    // Beispielbereich hat eine eigene Liste und wird samt ihr zurückgesetzt.
    await click(fresh, "close");
    await click(fresh, "sample");
    await nav(fresh, "settings");
    assert.equal(await fresh.locator('[data-a="dropSigner"]').count(), 0);
    await register(fresh, key.open, "Demoprüfung 02");
    await click(fresh, "resetSample");
    await nav(fresh, "settings");
    assert.equal(await fresh.locator('[data-a="dropSigner"]').count(), 0);
    await click(fresh, "sample");
    await nav(fresh, "settings");
    assert.equal(await fresh.locator('[data-a="dropSigner"]').count(), 1);

    // Schmale Ansicht ohne seitliches Rollen.
    await proof(fresh, named.id);
    await fresh.setViewportSize({ width: 320, height: 680 });
    for (let shot of ["nachweis", "liste"]) {
      if (shot === "liste") {
        await click(fresh, "close");
        await fresh.setViewportSize({ width: 1380, height: 940 });
        await nav(fresh, "settings");
        await fresh.setViewportSize({ width: 320, height: 680 });
      }
      let [doc, box] = await fresh.evaluate(() => {
        let d = document.querySelector("dialog[open]");
        return [
          document.documentElement.scrollWidth - innerWidth,
          d ? d.scrollWidth - d.clientWidth : 0,
        ];
      });
      assert(doc <= 0 && box <= 0, "Überbreite " + shot);
      await fresh.screenshot({ path: path.join(work, `${tag}-${shot}.png`) });
    }
    console.log(tag, "Sicherung, Manipulation, Kanal, Beispielbereich PASS");
  } catch (e) {
    for (let c of contexts)
      for (let p of c.pages())
        console.error(
          "STATE",
          (await p.locator("body").innerText()).slice(-600),
        );
    throw e;
  } finally {
    for (let c of contexts) await c.close();
  }
}

(async () => {
  // Der eingebettete Baustein ist wortgleich mit umschlag+signatur.min.js.
  assert.equal(
    sha(
      fs
        .readFileSync(html, "utf8")
        .match(/<script id="schutz">([\s\S]*?)<\/script>/)[1],
    ),
    "bb00b4108eafb55a98fd2195f85d2069903b02fcd571611c4cd8a48554ef484a",
  );
  let server = http.createServer((req, res) => {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.end(fs.readFileSync(html));
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  try {
    for (let engine of ["chromium", "webkit", "firefox"]) {
      if (process.env.ENGINE && engine !== process.env.ENGINE) continue;
      let b = await pw[engine].launch({ headless: true });
      console.log(engine, b.version());
      try {
        await run(b, pathToFileURL(html).href, engine + "File");
        await run(
          b,
          `http://127.0.0.1:${server.address().port}/`,
          engine + "HTTP",
        );
      } finally {
        await b.close();
      }
    }
  } finally {
    server.close();
  }
  assert.deepEqual(problems, []);
  console.log("PASS");
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
