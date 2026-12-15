(() => {
  "use strict";

  let phase = null;
  let marks = [];
  let returnIndex;

  function reset() {
    if (!phase) return;
    window.effects.silence();
    phase = null;
    marks = [];
    returnIndex = undefined;
  }

  function start() {
    reset();
    phase = "speak";
    marks = Array(4).fill(null);
    window.interviewView.speak();
  }

  function check() {
    if (phase !== "speak") return;
    phase = "check";
    window.interviewView.check(marks);
  }

  function canSelect(index) {
    return phase === "check" && Number.isInteger(index) && index >= 0 && index < marks.length;
  }

  function mark(index, value) {
    if (!canSelect(index) || (value !== "explained" && value !== "review")) return;
    marks[index] = marks[index] === value ? null : value;
    window.interviewView.update(marks);
  }

  function review(index) {
    if (!canSelect(index)) return;
    returnIndex = index;
    phase = "review";
    document.body.dataset.mode = "learn";
    window.learn.reviewChapter(index);
  }

  function resume() {
    if (phase !== "review") return;
    window.practice.restoreFinish();
    phase = "check";
    window.interviewView.check(marks, returnIndex);
  }

  window.interview = { start, check, mark, review, resume, reset };
})();
