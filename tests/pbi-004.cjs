// Run with Node, Playwright and local Chrome. All timings use the real simulation.
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");

const url = pathToFileURL(path.resolve(__dirname, "../index.html")).href;
const profiles = [
  { width: 1280, height: 720, input: "mouse", language: "pt-BR" },
  { width: 320, height: 568, input: "keyboard", language: "en-US" },
  { width: 390, height: 844, input: "touch", language: "pt-BR" }
];

async function test(browser, { width, height, input, language }) {
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: input === "touch",
    isMobile: input === "touch",
    reducedMotion: input === "keyboard" ? "reduce" : "no-preference"
  });
  page.setDefaultTimeout(14000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
  });

  const root = page.locator("#challenge2");
  const action = name => `#challenge2 [data-action="${name}"]`;
  const focused = selector => page.evaluate(s => document.activeElement.matches(s), selector);
  const timer = () => root.locator(".d2-time").first().innerText();
  const work = () => root.locator(".d2-work").evaluateAll(rows => rows.map(row => ({
    active: row.dataset.active === "true", progress: Number(row.dataset.progress)
  })));

  async function activate(selector) {
    if (input === "touch") return page.tap(selector);
    if (input === "mouse") return page.click(selector);
    for (let i = 0; i < 24; i++) {
      if (await focused(selector)) return page.keyboard.press("Space");
      await page.keyboard.press("Tab");
    }
    assert.fail("Tab não alcançou " + selector);
  }

  async function scene(number, state = "done", review = false) {
    await page.waitForSelector(
      `#challenge2[data-scene="${number}"][data-state="${state}"][data-review="${review}"]`
    );
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      "Rolagem horizontal no quadro " + number);
  }

  async function predict(number) {
    await scene(number);
    const text = await root.innerText();
    assert.doesNotMatch(text, /Promise\.all|concorrência|paralelismo|concurrency|parallelism/i);
    await page.waitForTimeout(400);
    assert.equal(await root.innerText(), text);
    await activate(action("next"));
  }

  await page.goto(url);
  await page.selectOption("#language", language);
  if (input === "keyboard") await activate("#audio");
  await activate("#challenge2-open");
  await activate("#lab-study");
  await scene(1, "playing");
  await activate(action("toggle"));
  await scene(1, "paused");
  const frozenTime = await timer();
  const otherLanguage = language === "pt-BR" ? "en-US" : "pt-BR";
  const clocks = () => root.locator(".d2-time, .d2-target b").allTextContents();
  const initialClocks = await clocks();
  assert.equal(initialClocks.length, 4);
  await page.selectOption("#language", otherLanguage);
  assert.deepEqual(await clocks(), initialClocks.map(value =>
    value.replace(/[.,]/, otherLanguage === "en-US" ? "." : ",")));
  await page.selectOption("#language", language);
  assert.deepEqual(await clocks(), initialClocks);
  await page.waitForTimeout(350);
  assert.equal(await timer(), frozenTime);
  await activate(action("toggle"));
  await scene(1);
  assert.match(await timer(), /6([,.]0)?\s*s/);
  await activate(action("next"));
  await scene(2);
  const storePrices = selector => root.locator(selector + " .d2-line strong").allTextContents();
  const expectedPrices = await storePrices(".d2-serial");
  for (const price of ["249", "229", "239"]) {
    assert.match(await root.innerText(), new RegExp(price + "[,.]90"));
  }
  await predict(2);
  await scene(3, "playing");
  assert.ok(await page.isDisabled(action("next")));
  await scene(3);
  assert.match(await timer(), /2([,.]0)?\s*s/);
  assert.match(await root.innerText(), /Promise\.all/);
  assert.deepEqual(await storePrices(".d2-sequential"), expectedPrices);
  assert.deepEqual(await storePrices(".d2-concurrent"), expectedPrices);
  await activate(action("next"));
  await predict(4);

  await scene(5, "playing");
  await activate(action("toggle"));
  await scene(5, "paused");
  const first = await work();
  assert.equal(first.length, 3);
  assert.equal(first.filter(row => row.active).length, 1);
  const title = await page.innerText("#d2-title");
  await page.selectOption("#language", otherLanguage);
  assert.notEqual(await page.innerText("#d2-title"), title);
  await page.selectOption("#language", language);
  assert.equal(await page.innerText("#d2-title"), title);
  await scene(5, "paused");
  await page.waitForTimeout(1100);
  assert.deepEqual(await work(), first);
  await activate(action("toggle"));
  await page.waitForFunction(initial => {
    const rows = document.querySelectorAll("#challenge2 .d2-work");
    return [...rows].some((row, i) => row.dataset.active === "true" && i !== initial);
  }, first.findIndex(row => row.active));
  await activate(action("toggle"));
  const second = await work();
  assert.equal(second.filter(row => row.active).length, 1);
  assert.notDeepEqual(first, second);
  await activate(action("replay"));
  await scene(5, "playing");
  await scene(5);
  assert.deepEqual((await work()).map(row => row.progress), [60, 60, 54]);
  await activate(action("next"));
  await scene(6, "playing");
  await page.waitForTimeout(550);
  const parallel = await work();
  assert.equal(parallel.length, 3);
  assert.ok(parallel.every(row => row.active && row.progress > 0));
  await scene(6);
  assert.deepEqual((await work()).map(row => row.progress), [100, 100, 100]);
  await activate(action("next"));

  await scene(7);
  assert.ok(await focused("#d2-title"));
  const question = await page.innerText("#d2-title");
  assert.match(question, language === "pt-BR" ? /Por que um núcleo/i : /why/i);
  assert.doesNotMatch(await root.ariaSnapshot(), /Promise\.all|480p|1080p|Amazon/);
  await activate(action("next"));
  await scene(8);
  assert.equal(await root.locator("[data-action=review]").count(), 3);
  // Keyboard traversal and tapping may scroll the page before the click fires.
  await page.evaluate(() => {
    document.addEventListener("click", event => {
      if (event.target.closest("[data-action=review]")) window.beforeReview = scrollY;
    }, true);
  });
  for (const number of [3, 5, 6]) {
    const button = action("review") + `[data-scene="${number}"]`;
    await activate(button);
    const before = await page.evaluate(() => window.beforeReview);
    await scene(number, "playing", true);
    assert.ok(await page.isHidden(action("next")));
    if (number === 5) await activate(action("toggle"));
    else await scene(number, "done", true);
    await activate(action("return"));
    await scene(8);
    assert.ok(await focused(button));
    assert.equal(await page.evaluate(() => scrollY), before);
  }
  await activate(action("next"));
  await scene(7);
  assert.equal(await page.innerText("#d2-title"), question);
  await activate(action("home"));
  await activate("#challenge2-open");
  await activate("#lab-study");
  await activate(action("next"));
  await scene(2);
  await activate(action("next"));
  await scene(3, "playing");
  await activate(action("home"));
  await page.waitForTimeout(2200);
  assert.ok(await root.isHidden());
  assert.ok(await focused("#challenge2-open"));
  assert.ok(await page.isVisible("#challenge2-open"));
  assert.deepEqual(errors, []);
  console.log("OK", width, height, input, language);
}

(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const results = await Promise.allSettled(profiles.map(profile => test(browser, profile)));
    results.forEach((result, index) => {
      if (result.status === "rejected") {
        console.error(profiles[index], result.reason);
        process.exitCode = 1;
      }
    });
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
