(() => {
  "use strict";

  function create(cores = 1) {
    return {
      cores,
      slots: [0, 0, 0, 0],
      progress: [0, 0, 0],
      queue: [0, 1, 2],
      history: []
    };
  }

  function tick({ queue, cores, progress, history }) {
    if (!queue.length) return;
    // Take all assignments before requeuing, even when a core is idle.
    const active = queue.splice(0, cores);
    for (const task of active) {
      progress[task] += 10;
      if (progress[task] < 100) queue.push(task);
    }
    history.push(active);
  }

  window.labEngine = { create, tick };
})();
