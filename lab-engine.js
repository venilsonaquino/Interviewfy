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

  const capacities = [1, 2, 3, 4, 6, 8];
  const phases = [
    { demand: 60, ram: 2.4 },
    { demand: 100, ram: 3.6 },
    { demand: 70, ram: 2.8 }
  ];

  function session(mission = 0) {
    return {
      cores: [1, 1, 1, 2, 3, 3][mission] ?? 1,
      slots: mission === 4 ? [4, 4, 0, 0] : [0, 0, 0, 0],
      nextId: 1,
      videos: [], active: [], queue: [], history: [],
      running: false, delivered: 0, lastLoad: [],
      streak: 0, startedWithWait: false
    };
  }

  function add(m, kind = 1) {
    if (m.videos.length - m.delivered >= 6) return null;
    if (!m.running && m.delivered) {
      m.videos = [];
      m.history = [];
      m.delivered = 0;
    }
    const id = m.nextId++;
    const tasks = [0, 1, 2].map(index => ({ video: id, index, progress: 0 }));
    const video = { id, kind, done: false, tasks };
    m.videos.push(video);
    // Prepared videos have no CPU wait time until explicit start.
    if (m.running) m.queue.push(...tasks);
    return video;
  }

  function reserve(m) {
    m.active = m.queue.splice(0, m.cores);
    // A late arrival must not retroactively turn this into a congested interval.
    m.startedWithWait = m.queue.length > 0;
    if (!m.startedWithWait) m.streak = 0;
  }

  function start(m) {
    if (m.running || m.videos.length === m.delivered) return false;
    m.running = true;
    m.queue = m.videos.flatMap(video => video.tasks);
    reserve(m);
    return true;
  }

  function cpu(m, cores) {
    if (!capacities.includes(cores) || cores === m.cores) return false;
    m.cores = cores;
    if (m.running) redistribute(m);
    return true;
  }

  function redistribute(m) {
    m.queue.unshift(...m.active);
    reserve(m);
  }

  function finish(m) {
    if (!m.running) return [];
    for (const task of m.active) {
      task.progress += 10;
      if (task.progress < 100) m.queue.push(task);
    }
    m.history.push(m.active.map(task => ({ ...task })));
    m.streak = m.startedWithWait ? m.streak + 1 : 0;
    const deliveries = m.videos.filter(video =>
      !video.done && video.tasks.every(task => task.progress === 100));
    for (const video of deliveries) video.done = true;
    m.delivered += deliveries.length;
    reserve(m);
    if (!m.active.length) {
      m.running = false;
      m.lastLoad = m.videos.slice(-6).map(video => video.kind);
    }
    return deliveries;
  }

  function repeat(m) {
    if (m.running || !m.delivered || !m.lastLoad.length) return false;
    for (const kind of m.lastLoad) add(m, kind);
    return true;
  }

  function metrics(m, phase = 0) {
    const { demand, ram } = phases[phase];
    const total = 4 + m.slots.reduce((sum, size) => sum + size, 0);
    const used = m.running ? ram : 1;
    const busy = m.active.length;
    const waiting = m.queue.length;
    return {
      cpu: demand * busy / m.cores, used, total, free: Math.round((total - used) * 10) / 10,
      busy, waiting, count: m.videos.length - m.delivered,
      congested: waiting > 0 && m.streak >= 2
    };
  }

  function reference(cores, count) {
    const m = session();
    cpu(m, cores);
    for (let i = 0; i < Math.min(count, 6); i++) add(m);
    start(m);
    while (m.running) finish(m);
    return m;
  }

  window.labEngine = { create, tick, session, add, start, cpu, redistribute, finish, repeat, metrics, reference };
})();
