const { chromium } = require("playwright"),
  path = require("path"),
  fs = require("fs"),
  { pathToFileURL } = require("url");
const full = !process.argv.includes("--sample");
const dir = path.join(__dirname, ".work");
fs.mkdirSync(dir, { recursive: true });
process.chdir(dir);
const W = 1600,
  H = 900,
  events = [
    [115, 0, 2],
    [187, 0, 3],
    [205, 1, 4],
    [289, 0, 1],
    [364, 1, 5],
    [438, 1, 4],
    [457, 0, 3],
  ];
(async () => {
  const b = await chromium.launch({
    args: [
      "--disable-background-timer-throttling",
      "--disable-renderer-backgrounding",
      "--mute-audio",
    ],
  });
  try {
    const page = await b.newPage({
      viewport: { width: W, height: H },
      hasTouch: true,
    });
    const cd = await page.context().newCDPSession(page);
    await page.context().setOffline(true);
    page.on("pageerror", console.error);
    await page.addInitScript(() => {
      const native = window.requestAnimationFrame.bind(window),
        cancel = window.cancelAnimationFrame.bind(window);
      let id = 0,
        pending = new Map();
      window.requestAnimationFrame = (fn) => {
        if (fn.name !== "frame") return native(fn);
        pending.set(--id, fn);
        return id;
      };
      window.cancelAnimationFrame = (i) =>
        i < 0 ? pending.delete(i) : cancel(i);
      window.stepGame = (now) => {
        const q = pending;
        pending = new Map();
        for (let fn of q.values()) fn(now);
      };
      window.act = (k) => {
        let el = document.querySelector(
          (document.querySelector("#overlay").hidden ? "#app " : "#overlay ") +
            '[data-a="' +
            k +
            '"]',
        );
        if (!el || el.disabled) throw Error("action " + k);
        el.click();
      };
      const old = window.setTimeout.bind(window);
      window.later = [];
      window.setTimeout = (fn, ms, ...args) => {
        if (window.frameTime !== undefined && ms === 440) {
          window.later.push([window.frameTime + ms, fn]);
          return 0;
        }
        return old(fn, ms, ...args);
      };
    });
    await page.goto(
      pathToFileURL(path.resolve(__dirname, "../../../云端音乐厅.html")).href,
    );
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => {
      act("modes");
      act("set:team:1");
      act("mode:0");
      act("set:length:0");
      act("set:speed:2");
      act("set:range:1");
      act("empty");
      for (const id of ["029", "030", "031", "032", "033"]) act("pitch:" + id);
      act("start");
      let r = 424;
      Math.random = () => (r = (r * 1664525 + 1013904223) >>> 0) / 4294967296;
      window.zero = performance.now();
      window.marks = new WeakMap();
      window.sync = (t) => {
        for (let a of document.getAnimations()) {
          if (!marks.has(a)) {
            a.pause();
            marks.set(a, t);
          }
          a.currentTime = t - marks.get(a);
        }
      };
    });
    fs.mkdirSync("game", { recursive: true });
    let prev = "",
      log = [],
      touch = [];
    for (let i = 0; i < 552; i++) {
      let state = await page.evaluate((i) => {
        const t = (i * 1000) / 30;
        window.frameTime = t;
        for (let entry of later)
          if (entry[0] <= t) {
            entry[0] = Infinity;
            entry[1]();
          }
        stepGame(zero + t);
        const { G, sheet } = classroomState();
        return [
          G.n,
          G.id ?? null,
          G.phase,
          G.teams.map((p) => [p.hit, p.miss, p.score]),
          sheet,
          G.running,
        ];
      }, i);
      if (JSON.stringify(state) !== prev) {
        prev = JSON.stringify(state);
        console.log(i, prev);
        log.push([i, state]);
      }
      let tap = events.find((e) => e[0] === i);
      if (tap) {
        let [, team, key] = tap;
        let rect = await page.evaluate(
          ([team, key]) => {
            let k = document.querySelector(
              '.ivory[data-i="' + team + '"][data-v="' + key + '"]',
            );
            return k.getBoundingClientRect().toJSON();
          },
          [team, key],
        );
        const x = Math.round(rect.x + rect.width * 0.5),
          y = Math.round(rect.y + rect.height * 0.61);
        console.log("tap", i, team, key, x, y);
        touch.push({ i, team, key, x, y, rect });
        await cd.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [
            { x, y, id: team + 1, radiusX: 5, radiusY: 5, force: 0.92 },
          ],
        });
      }
      if (events.some((e) => e[0] + 3 === i))
        await cd.send("Input.dispatchTouchEvent", {
          type: "touchEnd",
          touchPoints: [],
        });
      if (full || [22, 94, 116, 188, 207, 361, 440, 511].includes(i)) {
        await page.evaluate((t) => sync(t), (i * 1000) / 30);
        let data = await cd.send("Page.captureScreenshot", {
          format: "jpeg",
          quality: 96,
          fromSurface: true,
          optimizeForSpeed: true,
        });
        fs.writeFileSync(
          "game/f" + String(i).padStart(4, "0") + ".jpg",
          Buffer.from(data.data, "base64"),
        );
      }
    }
    const result = { W, H, log, touch };
    fs.writeFileSync("match.json", JSON.stringify(result, null, 2));
    const expected = JSON.parse(
      fs.readFileSync(path.join(__dirname, "../match.json"), "utf8"),
    );
    const summarize = (m) => [
      m.W,
      m.H,
      m.log,
      m.touch.map(({ i, team, key, x, y }) => [i, team, key, x, y]),
    ];
    require("node:assert/strict").deepEqual(
      summarize(result),
      summarize(expected),
    );
    console.log("OK: 5 rounds, 7 touches, state and coordinates match.");
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
