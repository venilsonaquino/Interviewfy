// Run with Node, Playwright and local Chrome. Run tests/pbi-00{2,3,4,5}.cjs separately for LAB-13.
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");

async function verifyScheduler(page) {
  const results = await page.evaluate(() => {
    const { create, tick } = window.labEngine;
    return [1, 2, 3].map(cores => {
      const model = create(cores);
      const samples = [];
      for (let i = 0; i < 32; i++) {
        tick(model);
        samples.push(structuredClone(model));
      }
      return samples;
    });
  });
  const starts = [
    [[10, 0, 0], [10, 10, 0]],
    [[10, 10, 0], [20, 10, 10]],
    [[10, 10, 10], [20, 20, 20]]
  ];
  for (const [index, samples] of results.entries()) {
    assert.deepEqual(samples.slice(0, 2).map(sample => sample.progress), starts[index]);
    const cores = index + 1;
    const intervals = 30 / cores;
    for (let i = 0; i < intervals; i++) {
      const sample = samples[i];
      const active = sample.history[i];
      const prior = i ? samples[i - 1].progress : [0, 0, 0];
      assert.deepEqual(active, Array.from({ length: cores }, (_, j) => (i * cores + j) % 3));
      assert.deepEqual(sample.progress, prior.map((percent, j) => percent + (active.includes(j) ? 10 : 0)));
      assert.equal(new Set(sample.queue).size, sample.queue.length);
      assert.ok(sample.queue.every(j => sample.progress[j] < 100));
    }
    assert.deepEqual(samples.at(-1).queue, []);
    assert.deepEqual(samples.at(-1).progress, [100, 100, 100]);
    assert.deepEqual(samples.at(-1), samples[intervals - 1]);
  }
  const tail = await page.evaluate(() => {
    const model = labEngine.create();
    labEngine.tick(model);
    model.cores = 2;
    for (let i = 0; i < 14; i++) labEngine.tick(model);
    const before = structuredClone(model);
    labEngine.tick(model);
    return [before, model];
  });
  assert.deepEqual(tail[0].queue, [2]);
  assert.deepEqual(tail[1].history.at(-1), [2]);
  assert.deepEqual(tail[1].progress, [100, 100, 100]);
}

async function verifySwapTiming(browser) {
  const page = await browser.newPage();
  const start = new Date("2026-12-17T12:00:00Z");
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(start.getTime() + 10000));
  await page.goto(pathToFileURL(require.resolve("../index.html")).href);
  const click = selector => page.locator(selector).evaluate(el => el.click());
  const progress = () => page.locator("#lab .lab-job b").evaluateAll(nodes => nodes.map(n => parseInt(n.innerText, 10)));
  await click("#challenge2-open");
  await click("#lab-practice");
  await page.clock.runFor(1800);
  assert.deepEqual(await progress(), [0, 0, 0]);
  await click("[data-lab=pause]");
  await page.clock.runFor(600);
  for(const id of ["cpu","ram"]) assert.equal(await page.locator("#lab-"+id).getAttribute("data-high"),"true");
  const chart = () => page.locator("#lab-cpu polyline").getAttribute("points");
  const peak = await chart();
  await click("[data-lab=pause]");
  await page.clock.runFor(2000);
  assert.equal(await chart(), peak);
  await click("[data-lab=pause]");
  await page.clock.runFor(890);
  await click("[data-part=cpu3]");
  await click("[data-slot=cpu]");
  await page.clock.runFor(1490);
  assert.deepEqual(await progress(), [0, 0, 0]);
  await click("[data-part=ram2]");
  await click("[data-slot=r1]");
  await page.clock.runFor(40);
  assert.deepEqual(await progress(), [10, 10, 10]);
  await page.clock.runFor(1450);
  await click("[data-lab=pause]");
  await click("[data-part=cpu1]");
  await click("[data-slot=cpu]");
  await page.clock.runFor(1600);
  await click("[data-lab=pause]");
  await page.clock.runFor(1490);
  assert.deepEqual(await progress(), [10, 10, 10]);
  await page.clock.runFor(40);
  assert.deepEqual(await progress(), [20, 10, 10]);
  await click("[data-part=ram4]");
  await click("[data-slot=r1]");
  assert.equal(await page.locator("#lab").getAttribute("data-ram"), "8");
  await click("[data-part=cpu3]");
  await click("[data-slot=cpu]");
  await click("#lab-repeat");
  await page.clock.runFor(13700);
  assert.deepEqual(await progress(), [100, 100, 100]);
  await page.clock.runFor(1500);
  assert.deepEqual(await progress(), [0, 0, 0]);
  await page.clock.runFor(1500);
  assert.deepEqual(await progress(), [10, 10, 10]);
  assert.equal(await page.locator("#lab").getAttribute("data-ram"), "8");
  await page.close();
  console.log("LAB swap timing OK");
}

async function gesture(page, touch) {
  const session = touch && await page.context().newCDPSession(page);
  async function dispatch(type, point) {
    if (touch) {
      return session.send("Input.dispatchTouchEvent", {
        type, touchPoints: type === "touchEnd" ? [] : [point]
      });
    }
    if (type === "touchStart") {
      await page.mouse.move(point.x, point.y);
      await page.mouse.down();
    } else if (type === "touchMove") {
      await page.mouse.move(point.x, point.y, { steps: 4 });
    } else await page.mouse.up();
  }
  async function center(locator) {
    const rect = await locator.boundingBox();
    assert.ok(rect, locator.toString());
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  }
  return async (part, targets, beforeDrop) => {
    await part.scrollIntoViewIfNeeded();
    const start = await center(part);
    await dispatch("touchStart", start);
    try {
      await dispatch("touchMove", { x: start.x + 12, y: start.y });
      for (const target of targets) {
        const point = await center(target);
        await dispatch("touchMove", point);
      }
      if (beforeDrop) await beforeDrop();
    } finally {
      await dispatch("touchEnd");
    }
  };
}

async function run(browser, input, width, height) {
  const touch = input === "touch";
  const keyboard = input === "keyboard";
  const page = await browser.newPage({
    viewport: { width, height }, hasTouch: touch, isMobile: touch,
    reducedMotion: keyboard ? "reduce" : "no-preference"
  });
  page.setDefaultTimeout(6500);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const lab = page.locator("#lab");
  const part = name => lab.locator(`[data-part="${name}"]`);
  const slot = name => lab.locator(`[data-slot="${name}"]`);
  const button = name => lab.locator(`[data-lab="${name}"]`);
  const action = name => activate(button(name));
  const progress = () => lab.locator(".lab-job b").evaluateAll(nodes => nodes.map(n => parseInt(n.innerText, 10)));
  const ram = async gb => assert.equal(await lab.getAttribute("data-ram"), String(gb));
  const cpu = async n => assert.equal(await lab.getAttribute("data-cores"), String(n));
  const paused = async flag => assert.equal(await lab.getAttribute("data-paused"), String(flag));
  const view = async name => {
    assert.equal(await lab.getAttribute("data-view"), name);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name);
  };
  const focused = locator => locator.evaluate(element => document.activeElement === element);
  async function activate(locator) {
    if (touch) return locator.tap();
    if (!keyboard) return locator.click();
    for (let i = 0; i < 42; i++) {
      if (await focused(locator)) return page.keyboard.press("Enter");
      await page.keyboard.press("Tab");
    }
    assert.fail("Unreachable with Tab: " + locator);
  }
  async function install(piece, destination) {
    await activate(part(piece));
    if (touch && piece === "ram4" && destination === "r0") {
      assert.ok(await focused(slot("r0")), "The suggested socket keeps focus after a tap");
      assert.equal(await slot("r0").locator(".lab-silhouette").count(), 1);
    }
    await activate(slot(destination));
  }

  await page.goto(pathToFileURL(require.resolve("../index.html")).href);
  if (keyboard) {
    await page.selectOption("#language", "en-US");
    await activate(page.locator("#audio"));
  }
  await activate(page.locator("#challenge2-open"));
  await activate(page.locator("#lab-practice"));
  await view("server");
  await cpu(1);
  await ram(4);
  await paused(false);
  assert.equal(await lab.locator("#lab-ram i").evaluate(el => el.style.width), "25%");
  assert.match(await lab.locator("#lab-ram strong").innerText(), /1\s*\/\s*4/);
  await action("pause"); // Start
  if (input === "mouse") {
    await verifyScheduler(page);
    await page.waitForFunction(() => document.querySelector("#lab .lab-job b").innerText.includes("10%"));
    assert.deepEqual(await progress(), [10, 0, 0]);
  }
  if (!keyboard) {
    const drag = await gesture(page, touch);
    const initial = await progress();
    await drag(part("ram1"), [slot("r0"), slot("r1"), slot("r0")], async () => {
      await ram(4);
      assert.equal(await lab.locator(".lab-ghost").count(), 1);
      await lab.locator('[data-slot="r0"].lab-over').waitFor();
      await page.waitForTimeout(1600);
      assert.notDeepEqual(await progress(), initial);
    });
    await ram(5);
    await drag(part("ram2"), [slot("r1")]);
    await ram(7);
    await drag(part("ram1"), [lab.locator(".lab-top h2")]);
    await drag(part("ram1"), [slot("cpu")]);
    await drag(part("ram1"), [slot("r0")]);
    await drag(slot("r0"), [slot("cpu")]);
    await drag(part("cpu3"), [slot("cpu")], () => page.keyboard.press("Escape"));
    await cpu(1);
    await ram(7);
    await drag(slot("r1"), [lab.locator("[data-bench]")]);
    await ram(5);
    // A tap immediately after dragging a module away must still activate Reset.
    await action("reset");
    await ram(4);
    await action("pause"); // Start
  }
  await action("pause");
  await paused(true);
  const frozen = await progress();
  await install("ram4", "r0");
  await install("ram2", "r1");
  await install("ram4", "r2");
  await ram(10);
  assert.ok(await lab.locator(".lab-feedback").innerText());
  await install("ram2", "r2");
  await install("ram1", "r3");
  await ram(12);
  assert.deepEqual(await progress(), frozen);
  await action("reset");
  await ram(4);
  await action("pause"); // Start
  await action("pause");
  for (let i = 0; i < 4; i++) await install("ram1", "r" + i);
  await ram(8);
  await activate(part("ram1"));
  await ram(8);
  await page.keyboard.press("Escape");
  assert.ok(await focused(part("ram1")));
  await activate(lab.locator(".lab-bank").first().locator(".lab-remove"));
  await ram(7);
  await install("ram1", "r0");
  await ram(8);
  await action("inside");
  await view("inside");
  assert.equal(await lab.locator("#lab-traces .lx-lane").count(), 1);
  await action("compare");
  const tapes = await lab.locator(".lx-pair .lx-tape").allTextContents();
  assert.equal(tapes.length, 2);
  assert.equal(tapes[0], tapes[1]);
  await action("back");
  await activate(part("cpu2"));
  await page.keyboard.press("Escape");
  await cpu(1);
  await install("cpu3", "cpu");
  await cpu(3);
  const mission = lab.locator(".lab-goal");
  assert.equal(await mission.getAttribute("data-won"), "false");
  const prior = await progress();
  await activate(part("cpu1"));
  await page.selectOption("#language", keyboard ? "pt-BR" : "en-US");
  assert.equal(await lab.locator(".lab-held").count(), 0);
  await cpu(3);
  await ram(8);
  await paused(true);
  await action("compare");
  await view("compare");
  assert.equal(await lab.locator(".lx-pair .lx-tape").count(), 4);
  await action("back");
  await view("inside");
  assert.ok(await focused(button("compare")));
  assert.deepEqual(await progress(), prior);
  await paused(true);
  await action("pause");
  await page.waitForFunction(values => [...document.querySelectorAll("#lab .lab-job b")]
    .some((el, i) => parseInt(el.innerText, 10) > values[i]), prior);
  await action("pause");
  const after = await progress();
  // The real clock can finish another interval while Playwright scrolls to Pause.
  const increment = after[0] - prior[0];
  assert.ok(increment >= 10 && increment % 10 === 0);
  assert.deepEqual(after, prior.map(value => value + increment));
  assert.equal(await mission.getAttribute("data-won"), "true");
  assert.equal(await lab.locator("#lab-traces .lx-tape").count(), 3);
  const tape = await lab.locator("#lab-traces").innerText();
  await page.waitForTimeout(1550);
  assert.equal(await lab.locator("#lab-traces").innerText(), tape);
  await install("cpu1", "cpu");
  await cpu(1);
  assert.equal(await mission.getAttribute("data-won"), "false");
  assert.deepEqual(await progress(), after);
  await action("speak");
  await view("speak");
  assert.ok(await focused(lab.locator(".lx-page h2")));
  assert.equal(await lab.locator(".lab-job:visible, [data-part]:visible").count(), 0);
  await action("check");
  await view("check");
  assert.equal(await lab.locator(".lx-page li").count(), 3);
  await action("again");
  await view("speak");
  await action("back");
  await view("inside");
  await paused(true);
  assert.deepEqual(await progress(), after);
  if (input === "mouse") {
    await install("cpu3", "cpu");
    await action("pause");
    await button("batch").waitFor({ timeout: 20000 });
    assert.deepEqual(await progress(), [100, 100, 100]);
    assert.equal(await lab.locator("#lab-cpu strong").innerText(), "0%");
    await action("batch");
    await cpu(3);
    await ram(8);
    assert.deepEqual(await progress(), [0, 0, 0]);
    await action("reset");
    await cpu(1);
    await ram(4);
    await paused(false);
  }
  await action("home");
  await page.locator("#lab-menu").waitFor();
  assert.ok(await lab.isHidden());
  assert.deepEqual(errors, []);
  await page.close();
  console.log("LAB", input, width, height, "OK");
}

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    await verifySwapTiming(browser);
    await Promise.all([
      run(browser, "mouse", 1280, 720),
      run(browser, "touch", 390, 844),
      run(browser, "keyboard", 320, 568)
    ]);
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
