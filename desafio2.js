(() => {
  "use strict";

  const root = document.getElementById("challenge2");
  const durations = { 1: 6000, 3: 2000, 5: 9000, 6: 5000 };
  const reviewScenes = [3, 5, 6];
  let state;
  let animation;
  let readingPosition = 0;

  function cancelPlayback() {
    cancelAnimationFrame(animation);
    animation = null;
    window.effects.silence();
  }

  function playCue(previous, current) {
    if (current.done) {
      window.effects.sound(current.scene === 6 ? "finish" : "receive");
    } else if (current.scene === 1 && Math.floor(previous / 2000) !== Math.floor(current.elapsed / 2000)) {
      window.effects.sound("receive");
    } else if (current.scene === 5 && Math.floor(previous / 1000) !== Math.floor(current.elapsed / 1000)) {
      window.effects.sound("click");
    }
  }

  function run() {
    if (!state || state.done || state.paused || document.hidden || animation !== null) return;
    const current = state;
    // Rebase on the last visible sample so pauses and time in a hidden tab do not count.
    const origin = performance.now() - current.elapsed;
    function tick(time) {
      if (current !== state || current.paused || document.hidden) return;
      const previous = current.elapsed;
      current.elapsed = Math.min(current.duration, Math.max(previous, time - origin));
      current.done = current.elapsed === current.duration;
      const moveFocus = current.done && document.activeElement === root.querySelector('[data-action="toggle"]');
      window.challengeView.update(current);
      playCue(previous, current);
      if (!current.done) {
        animation = requestAnimationFrame(tick);
        return;
      }
      animation = null;
      if (moveFocus) {
        const action = current.review ? "return" : "next";
        root.querySelector(`[data-action="${action}"]`).focus();
      }
    }
    animation = requestAnimationFrame(tick);
  }

  function show(scene, review = false, returnScene) {
    cancelPlayback();
    const duration = durations[scene] ?? 0;
    state = { scene, elapsed: 0, duration, paused: false, done: !duration, review };
    window.challengeView.render(state);
    window.challengeView.update(state);
    if (returnScene) {
      // Translation can change card heights. Restore the scroll after localization.
      const current = state;
      queueMicrotask(() => {
        if (state !== current) return;
        const button = root.querySelector(`[data-action="review"][data-scene="${returnScene}"]`);
        window.scrollTo(0, readingPosition);
        button.focus({ preventScroll: true });
        const bounds = button.getBoundingClientRect();
        if (bounds.bottom <= 0 || bounds.top >= innerHeight) button.scrollIntoView({ block: "nearest" });
      });
    } else {
      window.scrollTo(0, 0);
      root.querySelector("#d2-title").focus({ preventScroll: true });
    }
    if (duration) {
      window.effects.sound(scene === 1 ? "start" : "packet");
      run();
    }
  }

  function toggle() {
    if (state.done) return;
    state.paused = !state.paused;
    if (state.paused) cancelPlayback();
    else run();
    window.challengeView.update(state);
  }

  function start() {
    readingPosition = 0;
    show(1);
  }

  function stop() {
    if (!state) return;
    cancelPlayback();
    state = null;
    readingPosition = 0;
    root.replaceChildren();
  }

  root.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");
    if (!state || !button || button.disabled) return;
    const { scene, done, review, duration } = state;
    switch (button.dataset.action) {
      case "next":
        if (!review && (done || scene === 1)) show(scene === 8 ? 7 : scene + 1);
        break;
      case "toggle":
        toggle();
        break;
      case "replay":
        if (duration) show(scene, review);
        break;
      case "review": {
        const target = Number(button.dataset.scene);
        if (scene !== 8 || !reviewScenes.includes(target)) return;
        readingPosition = window.scrollY;
        show(target, true);
        break;
      }
      case "return":
        if (review) show(8, false, scene);
        break;
      case "home":
        window.app.menu();
        break;
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (!state) return;
    if (document.hidden) cancelPlayback();
    else run();
  });

  window.challenge2 = { start, stop };
})();
