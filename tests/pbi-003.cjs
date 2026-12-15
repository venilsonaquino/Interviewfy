const assert = require("node:assert/strict");
const path = require("node:path");
const {pathToFileURL} = require("node:url");
const {chromium} = require("playwright");

async function run(browser, width, height) {
  const page = await browser.newPage({viewport:{width,height}, reducedMotion:width===320?"reduce":"no-preference"});
  const errors = [];
  page.on("pageerror", e=>errors.push(e.message));
  page.setDefaultTimeout(8000);
  const click = selector=>page.click(selector);
  const active = selector=>page.evaluate(s=>document.activeElement.matches(s),selector);
  const frame = n=>page.waitForSelector('#lesson[data-frame="'+n+'"]');
  const step = name=>page.waitForSelector('body[data-step="'+name+'"]:not(.playing)');
  const shot = async name=>{
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if (process.env.INTERVIEWFY_SHOTS) await page.screenshot({
      path:path.join(process.env.INTERVIEWFY_SHOTS,width+"-"+name+".png"),fullPage:true
    });
  };
  await page.goto(pathToFileURL(path.resolve(__dirname,"../index.html")).href);
  // Exercise the same controls with shorter waits. PBI-002 also runs in real time.
  await page.evaluate(()=>{
    const animate = Element.prototype.animate;
    Element.prototype.animate = function(...args){
      const a = animate.apply(this,args);
      a.playbackRate = 6;
      return a;
    };
  });
  await click("#practice");
  for (const [choice,stepName] of [
    ["enter","dns"],["google.com","syn"],["client","synack"],["server","ack"],
    ["client","risk"],["protect","tls"],["continue","get"],["client","response"],["server","finish"]
  ]) {
    await click('[data-choice="'+choice+'"]');
    await step(stepName);
  }
  await page.waitForTimeout(250);
  assert.ok(await active(".finished p"));
  assert.equal(await page.textContent(".finished p"),await page.textContent(".opening h1"));
  assert.doesNotMatch(await page.locator("body").ariaSnapshot(),/\b(DNS|TCP|TLS|HTTP|SYN|GET)\b/);
  await shot("oral");
  await click("#check-answer");
  assert.ok(await active(".self-check h2"));
  assert.equal(await page.locator('[aria-pressed=true]').count(),0);
  await click("#retry");
  await click("#check-answer");
  const mark = (i,v)=>'[data-point="'+i+'"][data-value="'+v+'"]';
  for(let i=0;i<4;i++){
    await click(mark(i,"explained"));
    await click(mark(i,"explained"));
    assert.equal(await page.locator('[aria-pressed=true]').count(),i);
    await click(mark(i,"explained"));
    if(i%2) await click(mark(i,"review"));
  }
  await shot("check");
  const chapters = [[4,5],[6,9],[10,14],[15,18]];
  for(const [i,[first,last]] of chapters.entries()){
    const button = '[data-review="'+i+'"]';
    await page.locator(button).scrollIntoViewIfNeeded();
    const scroll = await page.evaluate(()=>scrollY);
    await click(button);
    await frame(first);
    assert.ok(await page.isHidden("#protocols"));
    await page.waitForSelector('#lesson[data-ended="true"]');
    await frame(last);
    await page.waitForTimeout(220);
    await shot("end"+last);
    assert.ok(await page.isHidden("#practice-now"));
    await click("#replay-chapter");
    await frame(first);
    await click("#toggle");
    await click("#return-check");
    assert.ok(await active(button));
    assert.equal(await page.evaluate(()=>scrollY),scroll);
    for(let j=0;j<4;j++) assert.equal(await page.getAttribute(mark(j,j%2?"review":"explained"),"aria-pressed"),"true");
  }
  await click("#retry");
  assert.ok(await active(".finished p"));
  await click("#check-answer");
  assert.equal(await page.locator('[aria-pressed=true]').count(),0);
  await click("#retry");
  await click("#back");
  await step("response");
  await click('[data-choice="server"]');
  await step("finish");
  await click("#reset");
  await step("intro");
  assert.ok(await active("#enter"));
  assert.deepEqual(errors,[]);
  console.log("OK",width,height);
}

(async()=>{
  const browser=await chromium.launch({channel:"chrome",headless:true});
  try {
    const results=await Promise.allSettled([[1280,720],[320,568],[390,844]].map(size=>run(browser,...size)));
    for(const result of results) if(result.status==="rejected"){
      console.error(result.reason);
      process.exitCode=1;
    }
  } finally {
    await browser.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
