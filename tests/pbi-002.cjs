// Requires Node, Playwright and a local Chrome installation. No web server required.
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");

const url = pathToFileURL(path.resolve(__dirname, "../index.html")).href;
const profiles = [
  { width: 1280, height: 720, input: "mouse" },
  { width: 320, height: 568, input: "keyboard" },
  { width: 390, height: 844, input: "touch" }
];

async function test(browser, {width, height, input}) {
  const page = await browser.newPage({
    viewport: {width, height},
    hasTouch: input === "touch",
    isMobile: input === "touch",
    reducedMotion: input === "keyboard" ? "reduce" : "no-preference"
  });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", msg => { if (msg.type() === "error") errors.push(msg.text()); });
  page.setDefaultTimeout(15000);
  const focus = () => page.evaluate(() => document.activeElement.id);
  const frame = n => page.waitForSelector('#lesson[data-frame="' + n + '"]');
  const step = name => page.waitForSelector('body[data-step="' + name + '"]:not(.playing)');
  const jump = name => act('[data-jump="' + name + '"]');

  async function act(selector) {
    if (input === "touch") return page.tap(selector);
    if (input === "mouse") return page.click(selector);
    for (let i = 0; i < 24; i++) {
      if (await page.evaluate(s => document.activeElement.matches(s), selector)) {
        return page.keyboard.press("Space");
      }
      await page.keyboard.press("Tab");
    }
    assert.fail("Tab não alcançou " + selector);
  }

  async function practice() {
    await step("intro");
    assert.equal(await focus(), "enter");
    await act("#enter");
    await step("dns");
    assert.equal(await page.locator("[data-jump]:enabled, .found").count(), 0);
    assert.equal(await page.textContent("#hint"), "");
    const choose = async (value, next) => {
      await act('[data-choice="' + value + '"]');
      await step(next);
    };
    await choose("github.com", "dns");
    assert.ok(await page.textContent("#hint"));
    await choose("google.com", "syn");
    await choose("client", "synack");
    await choose("client", "synack");
    assert.ok(await page.textContent("#hint"));
    await act("#repeat");
    await step("synack");
    assert.equal(await page.locator(".sent").count(), 1);
    await choose("server", "ack");
    await choose("client", "risk");
    await choose("protect", "tls");
    await choose("continue", "get");
    await choose("client", "response");
    await choose("server", "finish");
    assert.equal(await page.textContent(".finished p"), await page.textContent(".opening h1"));
    await act("#reset");
    await step("intro");
    await act("#enter");
    await step("dns");
    assert.equal(await page.locator("[data-jump]:enabled").count(), 0);
  }

  async function pauseAndReplay() {
    await jump("syn");
    await frame(8);
    await page.waitForTimeout(1100);
    await act("#toggle");
    await page.waitForTimeout(180);
    const position = () => page.evaluate(() => [
      document.querySelector("#caption").textContent,
      document.querySelector(".packet").getBoundingClientRect().x,
      document.querySelector(".progress i").getBoundingClientRect().width
    ]);
    const before = await position();
    await page.waitForTimeout(6100);
    assert.deepEqual(await position(), before);
    await act("#toggle");
    await frame(9);
    assert.equal(await page.locator(".sent").count(), 2);
    await act("#replay-chapter");
    await frame(6);
    assert.equal(await page.locator(".sent").count(), 0);
    assert.match(await page.innerText(".server"), /142\.250\.79\.46/);
    await act("#toggle");
    await jump("get");
    await frame(15);
    await page.waitForTimeout(6100);
    assert.equal(await page.getAttribute("#lesson", "data-paused"), "true");
    assert.equal(await page.locator(".packet").evaluate(el => getComputedStyle(el).opacity), "0");
    assert.equal(await page.locator(".protected .padlock").count(), 1);
    await act("#toggle");
    await frame(16);
  }

  async function runLesson() {
    // Follow real playback. Measure the fully visible confirmation list in page time.
    await page.evaluate(() => {
      window.checkTimes = {};
      function observe() {
        const items = document.querySelectorAll("#lesson .checks span");
        if (!checkTimes.start && items.length === 3 &&
            [...items].every(item => +getComputedStyle(item).opacity === 1)) {
          checkTimes.start = performance.now();
        }
        if (document.getElementById("lesson").dataset.frame === "15") checkTimes.end = performance.now();
        else requestAnimationFrame(observe);
      }
      observe();
    });
    let capture;
    for (let n = 2; n <= 18; n++) {
      await frame(n);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (n === 4) assert.equal(await page.locator(".record").count(), 5);
      if (n === 5) assert.match(await page.textContent(".record.found"), /google.com.*142\.250\.79\.46/);
      if (n === 11 || n === 13) {
        await page.waitForTimeout(2100);
        const card = page.locator(".captured").first();
        const box = await card.boundingBox();
        if (n === 11) {
          capture = box;
          assert.match(await card.innerText(), /123456/);
        } else {
          assert.doesNotMatch(await card.innerText(), /123456/);
          assert.ok(Math.abs(capture.y - box.y) <= 2 && Math.abs(capture.x - box.x) <= 2);
        }
      }
      if (n === 15) assert.match(await page.innerText(".packet"), /GET \/ HTTP\/1.1/);
      if (n === 16) assert.equal(await page.innerText(".event"), "Processando…");
      if (n === 17) assert.match(await page.innerText(".packet"), /200 OK[\s\S]*<html>/);
    }
    const ms = await page.evaluate(() => checkTimes.end - checkTimes.start);
    assert.ok(ms >= 5000, "TLS visível por " + ms + " ms");
    await page.waitForTimeout(1200);
    assert.equal(await focus(), "practice-now");
    console.log(input, "TLS", Math.round(ms), "ms");
  }

  try {
    await page.goto(url);
    assert.equal(await focus(), "study");
    await page.keyboard.press("Tab");
    assert.equal(await focus(), "practice");
    await page.keyboard.press("Shift+Tab");
    await act("#study");
    await frame(2);
    if (input === "mouse") {
      await pauseAndReplay();
      await frame(18);
      await act("#review");
      await frame(2);
      await act("#modes");
      await act("#practice");
    } else {
      await runLesson();
      await act("#practice-now");
    }
    await practice();
    assert.deepEqual(errors, []);
    console.log("OK", input, width, height);
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch({channel: "chrome", headless: true});
  try {
    const results = await Promise.allSettled(profiles.map(profile => test(browser, profile)));
    for (const result of results) {
      if (result.status === "rejected") {
        console.error(result.reason);
        process.exitCode = 1;
      }
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
