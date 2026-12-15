(() => {
  "use strict";

  // Frequency in Hz, then onset and duration in seconds.
  const sounds = {
    click: [[540, 0, 0.055]],
    start: [[329.63, 0, 0.16], [493.88, 0.07, 0.17], [659.25, 0.14, 0.24]],
    select: [[587.33, 0, 0.095], [880, 0.055, 0.13]],
    packet: [[783.99, 0, 0.08]],
    receive: [[523.25, 0, 0.1], [659.25, 0.065, 0.16]],
    error: [[293.66, 0, 0.14], [220, 0.09, 0.19]],
    lock: [[392, 0, 0.12], [587.33, 0.06, 0.18], [783.99, 0.12, 0.22]],
    finish: [[392, 0, 0.18], [493.88, 0.09, 0.18], [587.33, 0.18, 0.2], [783.99, 0.27, 0.39]]
  };
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  const voices = new Set();
  let enabled = true;
  let audio;

  function silence() {
    for (const voice of voices) voice.stop();
    voices.clear();
  }

  function sound(name) {
    if (!enabled || document.hidden || !AudioEngine || !Object.hasOwn(sounds, name)) return;
    try {
      if (!audio || audio.state !== "running") {
        if (navigator.userActivation && !navigator.userActivation.isActive) return;
        audio ??= new AudioEngine();
        if (audio.state === "suspended") audio.resume().catch(silence);
      }
      const now = audio.currentTime;
      for (const [frequency, delay, duration] of sounds[name]) {
        const voice = audio.createOscillator();
        const envelope = audio.createGain();
        const start = now + delay;
        voice.frequency.value = frequency;
        envelope.gain.setValueAtTime(0, start);
        envelope.gain.linearRampToValueAtTime(0.054, start + 0.008);
        envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        voice.connect(envelope).connect(audio.destination);
        voice.onended = () => {
          voices.delete(voice);
          voice.disconnect();
          envelope.disconnect();
        };
        voices.add(voice);
        voice.start(start);
        voice.stop(start + duration);
      }
    } catch {
      // Playback is optional when the browser blocks audio.
      silence();
    }
  }

  function toggle() {
    enabled = !enabled;
    if (!enabled) silence();
    return enabled;
  }

  window.effects = { sound, toggle, silence };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) silence();
  });

  const canvas = document.querySelector("#particles");
  const context = canvas?.getContext("2d");
  if (!context) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const turn = 2 * Math.PI;
  const stars = Array.from({ length: 110 }, () => ({
    x: Math.random(),
    y: Math.random(),
    radius: 0.45 + Math.random() * 1.1,
    phase: Math.random() * turn,
    rate: 0.6 + Math.random() * 0.8,
    speed: 2 + Math.random() * 5,
    color: Math.random() < 0.12 ? "#ffab61" : "#e2e8f2"
  }));
  let width;
  let height;
  let count;
  let frame;
  let lastPaint;
  let elapsed = 0;

  function paint() {
    context.clearRect(0, 0, width, height);
    for (let i = 0; i < count; i++) {
      const star = stars[i];
      const x = star.x * width + 7 * Math.sin(elapsed * 0.25 + star.phase);
      const drift = (elapsed * star.speed) % height;
      const y = (star.y * height - drift + height) % height;
      context.fillStyle = star.color;
      context.globalAlpha = 0.22 + 0.14 * Math.sin(elapsed * star.rate + star.phase);
      context.beginPath();
      context.arc(x, y, star.radius, 0, turn);
      context.fill();
    }
  }

  function animate(time) {
    if (time - lastPaint >= 1000 / 24) {
      elapsed += (time - lastPaint) / 1000;
      lastPaint = time;
      paint();
    }
    frame = requestAnimationFrame(animate);
  }

  function refresh() {
    cancelAnimationFrame(frame);
    if (document.hidden) return;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const scale = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    count = Math.min(stars.length, Math.ceil(width * height / 15500));
    paint();
    if (!reducedMotion.matches) {
      lastPaint = performance.now();
      frame = requestAnimationFrame(animate);
    }
  }

  window.addEventListener("resize", refresh);
  reducedMotion.addEventListener("change", refresh);
  document.addEventListener("visibilitychange", refresh);
  refresh();
})();
