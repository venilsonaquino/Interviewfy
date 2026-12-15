(() => {
  "use strict";

  const lesson = document.getElementById("lesson");
  const chapters = { dns: 4, syn: 6, risk: 10, get: 15 };
  const chapterStarts = Object.values(chapters);
  const frames = {
    2: { duration: 9000, cue: "start" },
    3: { duration: 5800, cue: "click" },
    4: { duration: 6800, cue: "select" },
    5: { duration: 6400, cue: "receive" },
    6: { duration: 5900, cue: "select" },
    7: { duration: 5200, cue: "packet" },
    8: { duration: 5500, cue: "packet" },
    9: { duration: 5600, cue: "packet" },
    10: { duration: 6000 },
    11: { duration: 5500, cue: "error" },
    12: { duration: 5900, cue: "select" },
    13: { duration: 5700, cue: "lock" },
    // The last check appears after 1.4 seconds. Leave five full seconds to read it.
    14: { duration: 7100 },
    15: { duration: 5800, cue: "packet" },
    16: { duration: 5000 },
    17: { duration: 5900, cue: "receive" },
    18: { duration: 0, cue: "finish" }
  };

  let frame = 0;
  let clock = null;
  let paused = false;
  let held = [];
  let cue;
  let review = null;

  function cancelFrame() {
    if (clock) {
      clock.onfinish = null;
      clock.cancel();
      clock = null;
    }
    for (const effect of lesson.getAnimations({ subtree: true })) effect.cancel();
    held = [];
    window.effects.silence();
  }

  function pauseEffects() {
    // A finished effect with fill:both would restart if we called play() on it.
    held = lesson.getAnimations({ subtree: true }).filter(effect => effect.playState === "running");
    for (const effect of held) effect.pause();
    window.effects.silence();
  }

  function playCue() {
    if (cue) window.effects.sound(cue);
    cue = null;
  }

  function advance() {
    if (frame === review?.last) {
      // Keep the final poses and the chapter result visible until the user leaves.
      clock.onfinish = null;
      clock = null;
      window.lessonView.endReview();
      return;
    }
    show(frame + 1);
  }

  function show(next) {
    cancelFrame();
    frame = next;
    const { duration } = frames[frame];
    cue = frames[frame].cue;
    window.lessonView.render({
      frame, duration, paused,
      isolated: review !== null,
      atEnd: frame === 18
    });
    if (duration) {
      // The independent clock shares the document timeline with all scene effects.
      clock = lesson.animate([], { duration, id: "lesson-clock" });
      clock.onfinish = event => {
        if (event.target === clock && !paused) advance();
      };
    }
    if (paused) pauseEffects();
    else playCue();
  }

  function start() {
    review = null;
    paused = false;
    show(2);
  }

  function reviewChapter(index) {
    const first = chapterStarts[index];
    const last = (chapterStarts[index + 1] ?? 19) - 1;
    review = { first, last };
    paused = false;
    show(first);
  }

  function stop() {
    if (!frame) return;
    cancelFrame();
    frame = 0;
    paused = false;
    review = null;
    lesson.hidden = true;
    document.getElementById("lesson-stage").replaceChildren();
    document.getElementById("caption").textContent = "";
  }

  function toggle() {
    if (!clock) return;
    paused = !paused;
    if (paused) {
      pauseEffects();
    } else if (clock.playState === "finished") {
      // Pause may have happened between the last tick and the finish event.
      advance();
      return;
    } else {
      for (const effect of held) effect.play();
      held = [];
      playCue();
    }
    window.lessonView.setPaused(paused);
  }

  function replay() {
    if (!frame) return;
    if (review) return show(review.first);
    if (frame === 18) return start();
    const chapter = chapterStarts.findLast(first => first <= frame);
    show(chapter ?? 2);
  }

  function jump(name) {
    if (frame && !review && Object.hasOwn(chapters, name)) show(chapters[name]);
  }

  window.learn = { start, stop, toggle, replay, jump, reviewChapter };
})();
