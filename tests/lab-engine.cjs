"use strict";
const assert = require("node:assert/strict");
const window = {};
require("node:vm").runInNewContext(
  require("node:fs").readFileSync(require.resolve("../lab-engine.js"), "utf8"), { window }
);
const {session, add, start, cpu, finish, repeat, metrics} = window.labEngine;
const ids = tasks => Array.from(tasks, t => t.video * 10 + t.index);
const values = video => Array.from(video.tasks, t => t.progress);
function prepare(cores, count) {
  const m = session();
  cpu(m, cores);
  assert.equal(start(m), false);
  for(let i=1; i<=count; i++) assert.equal(add(m, i).id, i);
  assert.equal(metrics(m).waiting, 0);
  assert.equal(metrics(m).cpu, 0);
  assert.equal(metrics(m).used, 1);
  assert.equal(start(m), true);
  assert.equal(start(m), false);
  return m;
}

// Every supported video count and CPU, including partial occupancy.
for(const cores of [1,2,3,4,6,8]) {
  for(let count=1; count<=6; count++) {
    const m = prepare(cores, count);
    const n = Math.min(cores, count*3);
    assert.equal(metrics(m).waiting, count*3-n);
    for(const [phase,demand,used] of [[0,60,2.4],[1,100,3.6],[2,70,2.8]]) {
      assert.equal(metrics(m,phase).cpu, demand*n/cores);
      assert.equal(metrics(m,phase).used, used);
    }
    m.slots = [4,4,0,0];
    assert.equal(metrics(m,1).free, 8.4);
    const intervals = Math.max(10, Math.ceil(count*30/cores));
    for(let i=0; i<intervals; i++) {
      assert.equal(m.running, true);
      const all = [...m.active,...m.queue];
      assert.equal(new Set(all).size, all.length);
      assert.equal(m.active.length, Math.min(cores,all.length));
      const expected = all.map(t => t.progress+(m.active.includes(t)?10:0));
      finish(m);
      assert.deepEqual(all.map(t=>t.progress), expected);
    }
    assert.equal(m.running, false);
    assert.equal(m.delivered, count);
    assert.equal(metrics(m).cpu, 0);
    assert.equal(m.history[0][0].progress, 10);
  }
}

const third = prepare(8,1);
assert.equal(metrics(third,1).cpu, 37.5);
add(third);
assert.equal(metrics(third).waiting, 3);
finish(third);
assert.equal(metrics(third,1).cpu, 75);
add(third);
finish(third);
assert.deepEqual(ids(third.active), [30,31,32,20,21,22,10,11]);
assert.deepEqual(ids(third.queue), [12]);
assert.equal(metrics(third,1).cpu, 100);
finish(third);
assert.equal(third.active[0].index, 2);
assert.equal(metrics(third).congested, false);
finish(third);
assert.equal(metrics(third).congested, true);

const live = prepare(3,1);
const second = add(live);
finish(live);
assert.deepEqual(values(second), [0,0,0]);
finish(live);
assert.equal(metrics(live).congested, false);
assert.equal(cpu(live,5), false);
cpu(live,4);
assert.deepEqual(ids(live.active), [10,11,12,20]);
cpu(live,6);
assert.equal(live.history.length, 2);
assert.equal(metrics(live).waiting, 0);
finish(live);
for(const video of live.videos) assert.deepEqual(values(video), [20,20,20]);

const limit = prepare(1,6);
assert.equal(add(limit), null);
for(let i=0; i<165; i++) finish(limit);
assert.equal(limit.delivered, 1);
assert.equal(add(limit,7).id, 7);
for(let i=0; i<45; i++) finish(limit);
assert.equal(limit.delivered, 7);
assert.equal(repeat(limit), true);
assert.equal(repeat(limit), false);
assert.deepEqual(Array.from(limit.videos, v=>v.kind), [2,3,4,5,6,7]);
assert.equal(limit.videos[0].id, 8);
assert.equal(limit.running, false);
console.log("LAB engine OK: 36 configurations, arrivals, reservations, congestion, limit and repeat");
