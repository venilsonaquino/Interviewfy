// PBI-004 / NOVO-01..17. Run with Chrome and Playwright: node tests/lab.cjs
// Run tests/lab-engine.cjs and tests/pbi-00{2,3,4,5}.cjs separately.
"use strict";

const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");
const url = pathToFileURL(require.resolve("../index.html")).href;
const sizes = ["480p", "720p", "1080p"];
const tasks = id => sizes.map(size => "V" + id + " · " + size);
const zeros = [0, 0, 0];

function selector(id) {
  if (/^(#|\[|\.)/.test(id)) return id;
  const type = /^(video|ram|cpu)\d$/.test(id) ? "part" :
    /^(video|cpu|r[0-3])$/.test(id) ? "slot" : "lab";
  return '#lab [data-' + type + '="' + id + '"]';
}

async function openLab(browser, settings, test) {
  const { width = 1280, height = 720, input = "clock", language = "pt-BR" } = settings;
  const keyboard = input === "keyboard", touch = input === "touch", timed = input === "clock";
  const page = await browser.newPage({
    viewport: { width, height }, hasTouch: touch, isMobile: touch,
    reducedMotion: keyboard ? "reduce" : "no-preference"
  });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  page.on("request", req => { if (/^https?:/.test(req.url())) errors.push(req.url()); });
  const lab = page.locator("#lab");
  const find = id => page.locator(selector(id)).first();
  const focused = id => find(id).evaluate(el => el === document.activeElement);
  const text = id => find(id).textContent();
  const view = async name => {
    assert.equal(await lab.getAttribute("data-view"), name);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      name + " overflows " + width);
  };
  async function press(id) {
    const el = find(id);
    if (timed) {
      // Keep all input at the specified simulated instant between animation frames.
      return el.evaluate(button => {
        if (button.disabled || !button.getClientRects().length) throw Error("Unavailable: " + button.outerHTML);
        button.click();
      });
    }
    if (touch) return el.tap();
    if (!keyboard) return el.click();
    for (let i = 0; i < 50; i++) {
      if (await focused(id)) {
        assert.ok(await el.evaluate(node => node.matches(":focus-visible")), "Focus " + id);
        return page.keyboard.press(await el.evaluate(n => n.type === "checkbox") ? "Space" : "Enter");
      }
      await page.keyboard.press("Tab");
    }
    assert.fail("Unreachable with Tab: " + id);
  }
  async function go(...ids) {
    for (const id of ids) await press(id);
  }
  const send = () => go("video1", "video");
  const cpu = n => go("cpu" + n, "cpu");
  const ram = async (gb, bank) => {
    await go("ram" + gb);
    if (keyboard) {
      for (let i = 0; i < 4 && !await focused("r" + bank); i++) {
        await page.keyboard.press("ArrowLeft");
      }
    }
    await go("r" + bank);
  };
  const tick = ms => page.clock.fastForward(ms);
  async function intervals(count) {
    // One frame per phase. Skipping all intervals in one fastForward emits only one frame.
    for (let i = 0; i < count * 3; i++) await tick(500);
  }
  async function align() {
    // Playwright schedules frames on a 16 ms grid. Cross a frame boundary in
    // the 10 ms between 1490 and 1500 by starting at offset 8 while idle.
    const offset = await page.evaluate(() => performance.now() % 16);
    await tick(24 - offset);
  }
  const state = () => lab.evaluate(root => {
    const all = css => [...root.querySelectorAll(css)];
    const labels = css => all(css).map(n => n.textContent.trim());
    const first = css => root.querySelector(css).textContent;
    return {
      ram: +root.dataset.ram, cores: +root.dataset.cores,
      paused: root.dataset.paused === "true", running: root.dataset.running === "true",
      slots: all('[data-slot^="r"]').map(n => +n.dataset.value),
      totals: labels("#lab-totals span").map(s => parseInt(s, 10)),
      phase: first(".lab-phase"), cpu: first("#lab-cpu strong"), memory: first("#lab-ram strong"),
      chart: all(".lab-chart polyline").map(el => el.getAttribute("points")),
      health: first("#lab-health"), leds: all('#lab-leds [data-active="true"]').length,
      active: labels("#lab-lanes .lx-lane i"), queue: labels("#lab-cards .lab-task"),
      selected: root.querySelector("#lab-video").value, ids: labels("#lab-video option"),
      progress: labels(".lab-job b").map(s => parseInt(s, 10)),
      history: labels("#lab-traces .lx-tape"), delivered: labels("#lab-delivered .lab-task")
    };
  });
  async function progress(id) {
    await page.selectOption("#lab-video", String(id));
    return (await state()).progress;
  }
  try {
    if (timed) {
      const start = Date.UTC(2026, 11, 17, 12);
      await page.clock.install({ time: new Date(start) });
      await page.clock.pauseAt(new Date(start + 10000));
    }
    await page.goto(url);
    await page.selectOption("#language", language);
    if (keyboard || timed) await go("#audio");
    await go("#challenge2-open", "#lab-practice");
    await view("modes");
    assert.ok(await focused("mission"));
    assert.ok(await find("free").isVisible());
    await test({ page, lab, find, focused, text, view, go, send, cpu, ram, tick, align, intervals, state, progress });
    assert.deepEqual(errors, []);
    console.log("LAB OK", test.name, width, height, input, language);
  } finally {
    await page.close();
  }
}

// NOVO-04/05. Exercise the rendered meters, LEDs and queue, not just the engine.
async function peaks({ go, send, cpu, tick, intervals, state, find }) {
  await go("free");
  const cases = [
    // Videos, cores, busy, waiting, peak CPU.
    [1,1,1,2,100], [1,2,2,1,100], [1,3,3,0,100], [1,4,3,0,75],
    [1,6,3,0,50], [1,8,3,0,38], [2,3,3,3,100], [2,4,4,2,100],
    [2,6,6,0,100], [2,8,6,0,75], [3,8,8,1,100]
  ];
  for (const [videos, cores, busy, queued, peak] of cases) {
    await go("reset");
    if (cores > 1) await cpu(cores);
    for (let i = 0; i < videos; i++) await send();
    assert.deepEqual((await state()).totals, [videos, 0, 0]);
    await go("pause");
    const start = await state();
    assert.equal(start.memory, "2,4 / 4 GB");
    assert.equal(start.cpu, Math.round(60 * busy / cores) + "%");
    await tick(500);
    const s = await state();
    assert.deepEqual(s.totals, [videos, busy, queued]);
    assert.equal(s.leds, busy);
    assert.equal(s.cpu, peak + "%");
    assert.equal(s.memory, "3,6 / 4 GB");
    assert.equal(await find("#lab-cpu").getAttribute("data-high"), String(peak >= 90));
    assert.equal(await find("#lab-ram").getAttribute("data-high"), "true");
    assert.deepEqual([...s.active, ...s.queue], Array.from({ length: videos }, (_, i) => tasks(i + 1)).flat());
    await tick(500);
    assert.equal((await state()).memory, "2,8 / 4 GB");
    await tick(500);
    const first = await state();
    assert.equal(first.health, queued ? "Em espera" : "Sem espera");
    assert.deepEqual(first.progress, tasks(videos).map(label => s.active.includes(label) ? 10 : 0));
    await intervals(1);
    const second = await state();
    assert.equal(second.health, queued ? "Congestionado" : "Sem espera");
    assert.deepEqual(second.progress, tasks(videos).map((label, i) =>
      first.progress[i] + (first.active.includes(label) ? 10 : 0)));
    if (videos === 2 && cores === 3) {
      await cpu(6);
      assert.equal((await state()).health, "Sem espera");
    }
  }
}

// NOVO-03/10/14/17. Commit the second arrival just before the first credit.
async function thirdArrival({ page, go, cpu, state, align, tick, progress, text, view, focused, lab }) {
  await go("free", "inside");
  await cpu(8);
  async function arrive(preview) {
    const before = await state();
    await go("video1");
    assert.match(await text("#lab-preview"), preview);
    assert.deepEqual(await state(), before);
    await go("video");
  }
  await arrive(/3\/8.*fila 0/);
  await align();
  await go("pause");
  await tick(500);
  assert.equal((await state()).cpu, "38%");
  await tick(990);
  await arrive(/6\/8.*fila 0/);
  assert.deepEqual((await state()).active, tasks(1));
  assert.deepEqual((await state()).queue, tasks(2));
  await tick(10);
  assert.deepEqual(await progress(1), [10,10,10]);
  assert.deepEqual(await progress(2), zeros);
  assert.deepEqual((await state()).active, [...tasks(2), ...tasks(1)]);
  await tick(500);
  assert.equal((await state()).cpu, "75%");
  await arrive(/8\/8.*fila 1/);
  await tick(1000);
  assert.deepEqual(await progress(1), [20,20,20]);
  assert.deepEqual(await progress(2), [10,10,10]);
  assert.deepEqual(await progress(3), zeros);
  const order = [...tasks(3), ...tasks(2), ...tasks(1)];
  const distribution = await state();
  assert.deepEqual(distribution.active, order.slice(0, 8));
  assert.deepEqual(distribution.queue, ["V1 · 1080p"]);
  await tick(500);
  assert.equal((await state()).cpu, "100%");
  await go("pause");
  const frozen = await state();
  assert.equal(frozen.leds, 8);
  assert.equal(frozen.paused, true);
  const visual = () => lab.evaluate(root => ({
    fan: getComputedStyle(root.querySelector(".lab-fan g")).transform,
    lanes: [...root.querySelectorAll("#lab-lanes i")].map(el => el.style.left)
  }));
  const stopped = await visual();
  await tick(3500);
  assert.deepEqual(await state(), frozen);
  assert.deepEqual(await visual(), stopped);
  await go("compare");
  await view("compare");
  await tick(2000);
  await go("step", "back");
  assert.ok(await focused("compare"));
  assert.deepEqual(await state(), frozen);
  await go("speak");
  await view("speak");
  assert.ok(await focused("#lab h2"));
  const question = await text("#lab h2");
  assert.match(question, /CPU.*RAM/);
  assert.doesNotMatch(await page.locator("body").ariaSnapshot(), /480p|720p|1080p|100%|V1|GB|Congestionado/);
  await tick(3000);
  await go("check");
  assert.equal(await lab.locator("li").count(), 3);
  await go("again");
  assert.equal(await text("#lab h2"), question);
  await go("back");
  assert.ok(await focused("speak"));
  assert.deepEqual(await state(), frozen);
  await go("pause");
  await tick(1000);
  const next = await state();
  assert.equal(next.active[0], "V1 · 1080p");
  assert.deepEqual(next.queue, ["V1 · 720p"]);
  assert.deepEqual(await progress(1), [30,30,20]);
  assert.deepEqual(await progress(2), [20,20,20]);
  assert.deepEqual(await progress(3), [10,10,10]);
}

// NOVO-07. CPU invalidates a partial reservation. RAM, arrivals and pause do not.
async function swaps({ go, send, cpu, ram, tick, align, state, progress, intervals }) {
  await go("free");
  await send();
  await align();
  await go("pause");
  await tick(1490);
  await cpu(3);
  await tick(1490);
  assert.deepEqual((await state()).progress, zeros);
  await ram(2, 0);
  await tick(10);
  assert.deepEqual((await state()).progress, [10,10,10]);
  await tick(1490);
  await go("pause");
  await cpu(1);
  const stopped = await state();
  await tick(3200);
  assert.deepEqual(await state(), stopped);
  await go("pause");
  await tick(1490);
  assert.deepEqual((await state()).progress, [10,10,10]);
  await tick(10);
  assert.deepEqual((await state()).progress, [20,10,10]);
  await go("reset");
  await cpu(3);
  await send();
  await go("pause");
  await tick(500);
  await go("pause");
  await send();
  await tick(1500);
  assert.deepEqual((await state()).active, tasks(1));
  assert.deepEqual((await state()).queue, tasks(2));
  await go("pause");
  await tick(1000);
  assert.deepEqual(await progress(1), [10,10,10]);
  assert.deepEqual(await progress(2), zeros);
  assert.deepEqual((await state()).active, tasks(2));
  await intervals(1);
  assert.deepEqual(await progress(2), [10,10,10]);
  await cpu(6);
  await intervals(1);
  assert.deepEqual(await progress(1), [20,20,20]);
  assert.deepEqual(await progress(2), [20,20,20]);
  assert.deepEqual((await state()).queue, []);
}

// NOVO-16. The two references are independent from the live clock.
async function compareCPUs({ lab, go, state, focused, view }, source) {
  const before = await state();
  assert.equal(before.ram, 12);
  await go(source);
  await view("compare");
  const list = lab.locator(".lx-pair section");
  const [a, b] = await list.allTextContents();
  assert.match(a, /100%.*(?:Fila|Queue) 2/s);
  assert.match(b, /100%.*(?:Fila|Queue) 0/s);
  assert.match(a, /30 (?:intervalos|simulated)/);
  assert.match(b, /10 (?:intervalos|simulated)/);
  for (const entry of [a, b]) assert.match(entry, /8[.,]4 GB/);
  const bars = () => list.locator(".lab-job b").evaluateAll(nodes => nodes.map(el => parseInt(el.textContent, 10)));
  assert.deepEqual(await bars(), [...zeros, ...zeros]);
  await go("step");
  assert.deepEqual(await bars(), [10,0,0,10,10,10]);
  await go("step", "step");
  assert.deepEqual(await bars(), [10,10,10,30,30,30]);
  await go("back");
  assert.ok(await focused(source));
  assert.deepEqual(await state(), before);
}

// NOVO-01/08. Check both the unsuccessful attempts and the successful path.
async function missions(ctx) {
  const { page, go, send, cpu, ram, state, view, intervals, tick, text, find } = ctx;
  async function won(n) {
    assert.ok(await find("review").isVisible(), "Mission " + n);
    assert.match(await text("#lab-mission"), new RegExp(n + "/5"));
    const snapshot = await state();
    await go("review");
    await view("review");
    await tick(2000);
    await go("back");
    assert.deepEqual(await state(), snapshot);
  }
  await go("free");
  await ram(4, 0);
  await ram(4, 1);
  await send();
  await compareCPUs(ctx, "cpu-detail");
  await go("pause");
  await tick(500);
  const free = await state();
  await go("modes", "mission");
  await cpu(8);
  await ram(4, 0);
  assert.equal((await state()).cores, 1);
  assert.equal((await state()).ram, 4);
  await send();
  await send();
  assert.deepEqual((await state()).ids, ["V1"]);
  await go("pause");
  await intervals(2);
  const first = await state();
  assert.ok(first.paused);
  assert.deepEqual(first.active, ["V1 · 1080p"]);
  assert.deepEqual(first.queue, tasks(1).slice(0, 2));
  assert.ok(await find("compare").isDisabled());
  assert.ok(await find("speak").isDisabled());
  await go("answer-ram");
  assert.ok(await find("review").isHidden());
  assert.ok(await find("compare").isEnabled());
  await page.selectOption("#language", "en-US");
  assert.match(await text("#lab-mission"), /waiting|memory|free/i);
  await go('[data-answer="0"]', '[data-answer="1"]', "answer-cpu");
  await won(1);
  await page.selectOption("#language", "pt-BR");
  page.once("dialog", dialog => dialog.dismiss());
  await go("transfer");
  await go("modes", "free");
  assert.deepEqual(await state(), free);
  await go("modes", "mission", "next");
  await ram(2, 1);
  await send();
  await go("pause");
  await cpu(3);
  assert.equal((await state()).cores, 1);
  await intervals(30);
  assert.match(await text("#lab-mission"), /30 intervalos/);
  assert.ok(await find("next").isHidden());
  await go("reset");
  await cpu(2);
  await send();
  await go("pause");
  await intervals(15);
  await won(2);
  await go("next");
  await cpu(3);
  assert.equal((await state()).cores, 2);
  await send();
  await go("pause");
  await intervals(1);
  assert.deepEqual((await state()).progress, [10,10,0]);
  await cpu(3);
  await intervals(1);
  assert.deepEqual((await state()).progress, [20,20,10]);
  await won(3);
  await go("next");
  await send();
  await go("pause");
  await tick(600);
  const peak = await state();
  assert.ok(peak.paused);
  assert.equal(peak.cpu, "100%");
  assert.equal(peak.queue.length, 0);
  assert.ok(await find("cpu-detail").isDisabled());
  await go("answer-yes");
  assert.ok(await find("next").isHidden());
  await compareCPUs(ctx, "compare");
  await go("answer-no", "wrong");
  assert.ok(await find("next").isHidden());
  if (await find("answer-no").isVisible()) await go("answer-no");
  await go("evidence");
  await won(4);
  await go("next");
  await send();
  await send();
  assert.deepEqual((await state()).ids, ["V1"]);
  await go("pause");
  await tick(500);
  await send();
  await cpu(8);
  assert.equal((await state()).cores, 3);
  await tick(1000);
  await intervals(1);
  assert.equal((await state()).paused, false);
  await intervals(1);
  assert.equal((await state()).paused, true);
  await cpu(8);
  await go("pause");
  await intervals(1);
  const oversized = await state();
  assert.equal(oversized.paused, true);
  assert.equal(oversized.leds, 6);
  assert.equal(oversized.queue.length, 0);
  assert.ok(await find("review").isHidden());
  await cpu(6);
  await go("pause");
  await intervals(1);
  await won(5);
  page.once("dialog", dialog => dialog.accept());
  await go("transfer");
  const transferred = await state();
  assert.equal(transferred.cores, 6);
  assert.deepEqual(transferred.totals, zeros);
  await go("modes", "mission", "reset");
  assert.match(await text("#lab-mission"), /5\/5/);
  assert.equal((await state()).cores, 3);
  assert.deepEqual((await state()).totals, zeros);
}

// NOVO-09/15. Detect early restarts, duplicate deliveries and automatic
// restarts overriding a manual arrival in the 1.5 s rest window.
async function batches({ go, send, cpu, ram, align, intervals, tick, state, find, text }) {
  await go("free");
  assert.ok(!await find("#lab-repeat").isChecked());
  await cpu(8);
  await ram(4, 0);
  for (let i = 0; i < 6; i++) await send();
  const six = await state();
  assert.equal(new Set(six.queue).size, 18);
  assert.deepEqual(six.totals, [6,0,0]);
  await send();
  assert.match(await text(".lab-feedback"), /Aguarde uma entrega/);
  assert.deepEqual(await state(), six);
  await go("pause");
  await intervals(23);
  const finished = await state();
  assert.equal(finished.running, false);
  assert.deepEqual(finished.totals, zeros);
  assert.equal(finished.cpu, "0%");
  assert.equal(finished.memory, "1 / 8 GB");
  assert.equal(new Set(finished.delivered).size, 6);
  await go("batch");
  const ready = await state();
  assert.deepEqual(ready.ids, ["V7","V8","V9","V10","V11","V12"]);
  assert.equal(ready.cores, 8);
  assert.equal(ready.ram, 8);
  assert.equal(ready.running, false);
  assert.deepEqual(ready.progress, zeros);
  await go("reset");
  await cpu(3);
  await send();
  await align();
  await go("#lab-repeat", "pause");
  await intervals(10);
  assert.equal((await state()).delivered.length, 1);
  await tick(1490);
  assert.equal((await state()).running, false);
  await tick(20);
  const repeated = await state();
  assert.equal(repeated.running, true);
  assert.deepEqual(repeated.ids, ["V2"]);
  assert.deepEqual(repeated.progress, zeros);
  await intervals(10);
  await tick(700);
  await send();
  await tick(1800);
  const manual = await state();
  assert.equal(manual.running, false);
  assert.deepEqual(manual.ids, ["V3"]);
  assert.deepEqual(manual.progress, zeros);
  await go("pause", "#lab-repeat");
  await intervals(10);
  await tick(2200);
  assert.equal((await state()).running, false);
  assert.equal((await state()).delivered.length, 1);
}

// Native mouse and emulated touch events preserve pointer capture, hit testing
// and the browser's synthetic click. No DOM drag events are dispatched here.
async function pointer(page, find, touch) {
  const cdp = touch ? await page.context().newCDPSession(page) : null;
  const at = async id => {
    const r = await find(id).boundingBox();
    assert.ok(r, id);
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  };
  async function move(pt) {
    if (touch) return cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [pt] });
    await page.mouse.move(pt.x, pt.y);
  }
  async function down(pt) {
    if (touch) return cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [pt] });
    await page.mouse.move(pt.x, pt.y);
    await page.mouse.down();
  }
  async function up() {
    if (touch) return cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.mouse.up();
  }
  return { at, down, move, up };
}

// NOVO-02/12/13. Count confirmed arrivals even when the DOM is rebuilt
// during a distribution or a second drop overlaps the previous animation.
async function dragVideos({ page, lab, state, go, find, text, cpu, view }) {
  const touch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const { at, down, move, up } = await pointer(page, find, touch);
  await go("free");
  await cpu(8);
  const intake = find(".lab-intake");
  await intake.evaluate(el => el.scrollIntoView({ block: "center" }));
  const inlet = find("video");
  await inlet.evaluate(el => {
    window.arrivals = 0;
    const animate = el.animate.bind(el);
    el.animate = (keyframes, options) => {
      if (keyframes.some(f => f.boxShadow)) window.arrivals++;
      return animate(keyframes, options);
    };
  });
  const pulses = () => page.evaluate(() => window.arrivals);
  const origin = await at("video1");
  // Start off center to catch a ghost snapping to the middle of the finger.
  origin.x -= 10;
  const out = await at("video2");
  const dest = await at("video");
  await down(origin);
  await move(dest);
  assert.equal(await lab.locator(".lab-compatible").count(), 1);
  assert.equal(await lab.locator(".lab-over .lab-silhouette").count(), 1);
  assert.match(await text("#lab-preview"), /\+1 v.*\+3 con/i);
  assert.deepEqual((await state()).totals, zeros);
  const ghost = await find(".lab-dragging").boundingBox();
  assert.ok(Math.abs(ghost.x + ghost.width / 2 - dest.x - 10) < 3);
  assert.ok(Math.abs(ghost.y + ghost.height / 2 - dest.y) < 3);
  assert.ok(await intake.evaluate(el => {
    const r = el.getBoundingClientRect();
    return r.top >= 0 && r.bottom <= innerHeight;
  }));
  await move(out);
  assert.equal(await text("#lab-preview"), "");
  assert.equal(await lab.locator(".lab-over").count(), 0);
  await up();
  await down(origin);
  await move(dest);
  await page.keyboard.press("Escape");
  await up();
  assert.equal(await pulses(), 0);
  assert.deepEqual((await state()).ids, []);
  await down(origin);
  await move(dest);
  await up();
  assert.equal(await pulses(), 1);
  assert.deepEqual((await state()).queue, tasks(1));
  await go("pause");
  await intake.evaluate(el => el.scrollIntoView({ block: "center" }));
  const start = await at("video1"), end = await at("video");
  await down(start);
  await move(end);
  await move(await at("video2"));
  assert.equal(await text("#lab-preview"), "");
  await move(end);
  assert.match(await text("#lab-preview"), /6\/8/);
  await page.waitForFunction(() => document.querySelector(".lab-job b").textContent !== "0%");
  assert.deepEqual((await state()).ids, ["V1"]);
  // Start the next drag immediately while the intake is still animating.
  await up();
  await down(start);
  await move(end);
  await up();
  const s = await state();
  assert.deepEqual(s.ids, ["V1", "V2", "V3"]);
  assert.equal(s.selected, "3");
  assert.equal(new Set([...s.active, ...s.queue]).size, 9);
  assert.equal(s.active.length + s.queue.length, 9);
  assert.equal(await pulses(), 3);
  assert.match(await text("#lab-events"), /V1.*V2.*V3/);
  assert.ok(await lab.locator("#lab-cpu .lab-chart-markers line").count() >= 3);
  await view("server");
  // Navigation during capture must not apply an unconfirmed fourth video.
  await down(start);
  await move(end);
  await find("modes").evaluate(el => el.click());
  await up();
  await view("modes");
  assert.equal(await lab.locator(".lab-held,.lab-ghost,.lab-packet").count(), 0);
  await go("free");
  assert.deepEqual((await state()).ids, s.ids);
  await go("home");
  assert.ok(await page.locator("#lab-menu").isVisible());
  assert.ok(await lab.isHidden());
  await go("#lab-practice", "free");
  await page.waitForTimeout(1600);
  assert.deepEqual((await state()).ids, []);
  assert.equal((await state()).running, false);
}

// NOVO-01/06/11. Click, tap and keyboard are full alternatives to dragging.
async function controls({ page, lab, go, send, cpu, ram, find, text, state, focused, view }) {
  await go("free");
  const total = async n => assert.equal((await state()).ram, n);
  const idle = await state();
  assert.equal(idle.cores, 1);
  assert.equal(idle.ram, 4);
  assert.equal(idle.memory, "1 / 4 GB");
  assert.equal(idle.cpu, "0%");
  assert.deepEqual(idle.totals, zeros);
  assert.ok(await find("pause").isDisabled());
  await go("video1");
  assert.ok(await focused("video"));
  await page.keyboard.press("Escape");
  assert.ok(await focused("video1"));
  await ram(1, 0);
  await total(5);
  await ram(2, 1);
  await total(7);
  await ram(4, 0);
  await total(10);
  await ram(2, 2);
  await total(12);
  await ram(1, 3);
  await total(12);
  assert.match(await text(".lab-feedback"), /12 GB/);
  await go('[data-remove="0"]');
  await total(8);
  assert.deepEqual((await state()).slots, [0,2,2,0]);
  await go("reset");
  for (let i = 0; i < 4; i++) await ram(1, i);
  await total(8);
  await ram(1, 0);
  await total(8);
  assert.match(await text(".lab-feedback"), /tamanho|size|ocupad|full/i);
  await go("cpu3");
  await page.keyboard.press("Escape");
  assert.equal((await state()).cores, 1);
  await cpu(2);
  for (let i = 0; i < 4; i++) await send();
  await go("#lab-cards summary");
  assert.equal(await lab.locator("#lab-cards .lab-task:visible").count(), 12);
  await go("pause", "pause");
  const snapshot = await state();
  assert.equal(snapshot.paused, true);
  await go("video1");
  const lang = await page.locator("html").getAttribute("lang");
  await page.selectOption("#language", lang === "pt-BR" ? "en-US" : "pt-BR");
  assert.equal(await lab.locator(".lab-held").count(), 0);
  const changed = await state();
  for (const key of ["ids","slots","cores","paused","active","queue","progress"]) {
    assert.deepEqual(changed[key], snapshot[key]);
  }
  await go("inside");
  assert.equal(await lab.locator("#lab-lanes .lx-lane:visible").count(), 2);
  await go("compare");
  await view("compare");
  await go("step", "back");
  assert.ok(await focused("compare"));
  await go("speak");
  await view("speak");
  await go("check");
  await view("check");
  await go("again", "back");
  assert.ok(await focused("speak"));
  await view("server");
  assert.deepEqual(await state(), changed);
  await go("modes", "mission", "reset", "modes", "free");
  assert.deepEqual(await state(), changed);
}

// QA-01 through QA-05. Replay the exploratory findings in both locales at
// the narrowest supported width. Keyboard presses are delivered by Chrome.
async function exploratoryRegressions(ctx) {
  const { page, lab, find, focused, text, go, send, cpu, ram, tick, intervals, state, view } = ctx;
  const pt = await page.locator("html").getAttribute("lang") === "pt-BR";
  const labels = (br, us) => pt ? br : us;

  // Keep the decisive distribution separate from the two completed intervals.
  await go("mission");
  await send();
  await go("pause");
  await intervals(2);
  await go('[data-answer="0"]', '[data-answer="1"]', "answer-cpu", "review");
  await view("review");
  const decisive = await find(".lx-decisive").innerText();
  assert.match(decisive, labels(/Em execução no núcleo 1.*1080p/, /Running on core 1.*1080p/));
  assert.match(decisive, labels(/Na fila da CPU.*480p.*720p/, /Waiting for CPU.*480p.*720p/));
  assert.match(await text(".lx-history-title"), labels(/dois intervalos anteriores/, /previous two intervals/));
  assert.deepEqual(await lab.locator(".lx-tape i").allTextContents(), tasks(1).slice(0, 2));
  await go("back", "modes", "free");

  // QA-02. Expand, preserve focus through updates, collapse and let the
  // service eventually drain until the +N control is no longer necessary.
  for (let i = 0; i < 3; i++) await send();
  await go("pause");
  const summary = "#lab-cards summary";
  const expanded = () => find("#lab-cards details").evaluate(el => el.open);
  assert.equal(await text(summary), "+2");
  await find(summary).focus();
  await page.keyboard.press("Enter");
  assert.ok(await expanded());
  await intervals(1);
  assert.ok(await expanded());
  assert.ok(await focused(summary));
  await page.keyboard.press("Enter");
  assert.equal(await expanded(), false);
  await find("#lab-video").focus();
  await intervals(1);
  assert.ok(await focused("#lab-video"));
  await find(summary).focus();
  await page.keyboard.press("Enter");
  await intervals(80);
  assert.ok(await focused(summary));
  assert.equal(await text(summary), "+1");
  await intervals(1);
  assert.equal(await lab.locator(summary).count(), 0);
  assert.ok(await focused("#lab-cards h4"));
  assert.match(await text("#lab-cards h4"), labels(/Fila · 6/, /Queue · 6/));

  // QA-03 and QA-04. Verify both comparisons, including all three steps
  // after replay, and compare reference totals with the suspended session.
  await go("reset");
  await ram(4, 0);
  await ram(4, 1);
  await send();
  for (const installed of [4, 8]) {
    await cpu(installed);
    if (installed === 4) await go("pause");
    await tick(500);
    await go("pause");
    const before = await state();
    assert.equal(before.ram, 12);
    assert.equal(before.cores, installed);
    assert.ok(before.paused);
    for (const mode of ["cpu-detail", "compare"]) {
      await go(mode);
      await view("compare");
      const fixed = mode === "cpu-detail";
      const headers = await lab.locator(".lx-pair h3").allTextContents();
      assert.match(headers[0], /1 (núcleo|core)/);
      assert.ok(headers[1].includes((fixed ? 3 : installed) + labels(" núcleos", " cores")));
      if (fixed) {
        assert.match(await text("#lab h2"), labels(/Exemplo.*1 e 3/, /Example.*1 and 3/));
        const context = await text(".lx-context");
        assert.ok(context.includes(labels("CPU instalada · ", "Installed CPU · ") + installed));
        assert.match(context, labels(/mesma RAM.*12 GB/, /same RAM.*12 GB/));
        assert.match(context, labels(/Use Comparar/, /Choose Compare/));
        for (const section of await lab.locator(".lx-pair section").allTextContents()) {
          assert.ok(section.includes(labels("8,4 GB", "8.4 GB")), "Peak free RAM must follow the selected locale");
        }
      } else {
        assert.match(headers[1], labels(/Atual/, /Current/));
      }
      const totals = () => lab.locator(".lx-pair section p:last-of-type").allTextContents();
      const reference = await totals();
      assert.deepEqual(reference.map(s => parseInt(s, 10)), [30, 10]);
      await find("step").focus();
      for (let i = 0; i <= 6; i++) {
        if (i) await page.keyboard.press("Enter");
        const index = i % 4;
        assert.ok(await focused("step"));
        assert.ok((await text("#lab-step")).includes(index + "/3"));
        assert.deepEqual(await totals(), reference);
        assert.equal(await lab.locator(".lx-pair section:first-child .lx-tape i").count(), index);
        if (index === 3) {
          assert.match(await text("#lab-step"), labels(/Fim do exemplo/, /End of example/));
          assert.match(await text("step"), labels(/Rever os 3 intervalos/, /Replay all 3 intervals/));
        } else {
          assert.match(await text("step"), labels(/Avançar um intervalo/, /Advance one interval/));
        }
        if (index === 0) {
          assert.deepEqual(await lab.locator(".lx-pair .lab-job b").allTextContents(), Array(6).fill("0%"));
        }
      }
      await tick(2000);
      await go("back");
      assert.ok(await focused(mode));
      assert.deepEqual(await state(), before);
    }
    if (installed === 4) await go("pause");
  }

  // QA-05. No scroll to the monitor is necessary to read CPU and queue.
  await go("reset");
  await cpu(8);
  for (let i = 0; i < 3; i++) await send();
  await go("pause");
  const brief = async () => {
    const monitor = await state();
    assert.deepEqual(monitor.totals, [3, 8, 1]);
    assert.equal(await text("#lab-mini-health"), monitor.health);
    assert.equal(await text("#lab-cpu-brief"), "CPU " + monitor.cpu + " · 8/8 " + labels("núcleos", "cores"));
    return monitor;
  };
  assert.equal((await brief()).cpu, "60%");
  await tick(500);
  await go("pause");
  const peak = await brief();
  assert.equal(peak.cpu, "100%");
  assert.ok(peak.paused);
  await page.evaluate(() => window.scrollTo(0, 0));
  for (const id of ["video", "#lab-totals", "#lab-cpu-brief", "#lab-mini-health"]) {
    assert.ok(await find(id).evaluate(el => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight &&
        r.left >= 0 && r.right <= innerWidth && getComputedStyle(el).visibility === "visible";
    }), "Not visible beside the inlet: " + id);
  }
  await tick(2000);
  assert.deepEqual(await brief(), peak);
}

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    // Keep real gestures separate from clock-heavy simulations. Concurrent
    // touch contexts have intermittently timed out before entering the lab.
    const narrow = { width: 320, height: 568 };
    const phone = { input: "touch", width: 390, height: 844 };
    const groups = [
      [[{}, peaks], [{}, thirdArrival], [{}, swaps]],
      [[{}, missions], [{}, batches]],
      [[narrow, exploratoryRegressions], [{ ...narrow, language: "en-US" }, exploratoryRegressions]],
      [[{ input: "mouse" }, dragVideos], [{ input: "mouse", language: "en-US" }, controls]],
      [[{ ...narrow, input: "keyboard", language: "en-US" }, controls]],
      [[phone, dragVideos]],
      [[{ ...narrow, input: "touch", language: "en-US" }, dragVideos]],
      [[phone, controls]]
    ];
    for (const group of groups) {
      const results = await Promise.allSettled(group.map(([settings, test]) => openLab(browser, settings, test)));
      for (const [index, result] of results.entries()) {
        if (result.status === "rejected") {
          const [settings, test] = group[index];
          console.error(test.name, settings, result.reason);
          process.exitCode = 1;
        }
      }
    }
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
