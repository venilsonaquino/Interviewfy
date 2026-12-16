const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");

async function run(browser) {
  const page = await browser.newPage({ viewport: { width: 320, height: 568 }, reducedMotion: "reduce" });
  page.setDefaultTimeout(6000);
  const select = page.locator("#language");
  const change = async language => {
    await select.focus();
    await select.selectOption(language);
    assert.equal(await page.evaluate(() => document.activeElement.id), "language");
    assert.equal(await page.locator("html").getAttribute("lang"), language);
    const flag = await page.locator(".language-picker").evaluate(element =>
      getComputedStyle(element, "::before").backgroundImage);
    assert.match(flag, language === "pt-BR" ? /conic-gradient/ : /repeating-linear-gradient/);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  };
  await page.goto(pathToFileURL(require.resolve("../index.html")).href);
  assert.equal(await select.inputValue(), "pt-BR");
  const question = await page.textContent("h1");
  await change("en-US");
  assert.match(await page.textContent("h1"), /URL like .* Enter until/);
  await page.reload();
  assert.equal(await select.inputValue(), "en-US");
  assert.match(await page.title(), /Challenge 1/);
  await page.click("#study");
  await page.click("#toggle");
  const frame = await page.getAttribute("#lesson", "data-frame");
  await change("pt-BR");
  assert.equal(await page.getAttribute("#lesson", "data-frame"), frame);
  assert.equal(await page.textContent(".opening h1"), question);
  assert.equal(await page.textContent("#toggle"), "Continuar");
  await page.click("#modes");
  await page.click("#practice");
  await page.click("#enter");
  await change("en-US");
  for (const choice of ["google.com", "client", "server", "client", "protect", "continue", "client", "server"]) {
    await page.click('[data-choice="' + choice + '"]:enabled');
  }
  await page.click("#check-answer");
  const mark = page.locator('[data-point="0"][data-value="review"]');
  await mark.click();
  await change("pt-BR");
  assert.equal(await mark.getAttribute("aria-pressed"), "true");
  await change("en-US");
  assert.match(await page.innerText(".self-check"), /Did I explain/);
  assert.equal(await mark.getAttribute("aria-pressed"), "true");
  await page.click('[data-review="0"]');
  assert.match(await page.textContent("#caption"), /phone book/);
  await page.click("#return-check");
  assert.equal(await mark.getAttribute("aria-pressed"), "true");
  await page.evaluate(() => localStorage.setItem("interviewfy.language", "invalid"));
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  assert.equal(await select.inputValue(), "pt-BR");
  await page.click("#practice");
  await page.click("#enter");
  await page.waitForSelector("body.playing");
  await change("en-US");
  assert.match(await page.textContent("#message"), /browser needs/);
  await page.waitForSelector('body[data-step="dns"]:not(.playing)');
  assert.match(await page.textContent("#message"), /Select the domain/);
  await page.click('[data-choice="github.com"]');
  assert.match(await page.textContent("#hint"), /Compare the domain/);
  await change("pt-BR");
  assert.match(await page.textContent("#hint"), /Compare o domínio/);
  await page.addInitScript(() => Object.defineProperty(window, "localStorage", {
    get() { throw new Error("Storage disabled"); }
  }));
  await page.reload();
  assert.equal(await select.inputValue(), "pt-BR");
  await change("en-US");
}

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    await run(browser);
    console.log("OK PBI-005");
  } finally {
    await browser.close();
  }
})();
