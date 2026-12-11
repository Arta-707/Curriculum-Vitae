// Moving EEG behind the home screen: real data (eeg-data.js) looping right to left.

const EEG_LOOK = {
  speed: 70,        // px per second
  playback: 0.45,   // 1 = real time
  height: 0.75,     // share of each row
  lineWidth: 1,
  glow: 4,          // 0 = none
  labels: true,
};

(() => {
  const canvas = document.querySelector("canvas.eeg");
  const info = window.EEG_DATA;
  if (!canvas || !info) return;

  const ctx = canvas.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  const bytes = Uint8Array.from(atob(info.data), c => c.charCodeAt(0));
  const raw = new Int8Array(bytes.buffer);
  const channels = info.channels.map((name, i) => ({
    name,
    values: Float32Array.from(raw.subarray(i * info.samples, (i + 1) * info.samples), v => v / 127),
  }));

  function valueAt(ch, t) {
    const pos = (((t * info.rate) % info.samples) + info.samples) % info.samples;
    const i = Math.floor(pos), next = (i + 1) % info.samples, f = pos - i;
    return ch.values[i] * (1 - f) + ch.values[next] * f;
  }

  const colour = getComputedStyle(canvas).getPropertyValue("--eeg-line").trim();

  const brightness = channels.map((_, i) => 0.45 + 0.55 * ((i * 0.618) % 1));

  let width = 0, height = 0;
  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  // The right edge shows `now`; each pixel to the left is further in the past.
  function draw(now) {
    ctx.clearRect(0, 0, width, height);
    const row = height / channels.length;
    ctx.strokeStyle = colour;
    ctx.fillStyle = colour;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.font = "11px 'Fira Mono', monospace";
    ctx.textAlign = "right";

    channels.forEach((ch, c) => {
      const mid = row * (c + 0.5);
      const amp = row * EEG_LOOK.height;
      const y = x => mid - valueAt(ch, (now - (width - x) / EEG_LOOK.speed) * EEG_LOOK.playback) * amp;
      ctx.beginPath();
      ctx.moveTo(0, y(0));
      for (let x = 1; x <= width; x++) ctx.lineTo(x, y(x));
      if (EEG_LOOK.glow) {
        ctx.globalAlpha = 0.14 * brightness[c];
        ctx.lineWidth = EEG_LOOK.glow;
        ctx.stroke();
      }
      ctx.globalAlpha = brightness[c];
      ctx.lineWidth = EEG_LOOK.lineWidth;
      ctx.stroke();
      if (EEG_LOOK.labels) { ctx.globalAlpha = 1; ctx.fillText(ch.name, width - 10, mid - row * 0.22); }
    });
    ctx.globalAlpha = 1;
  }

  let visible = true, frame = 0;
  const start = performance.now();
  function tick(t) {
    draw((t - start) / 1000);
    frame = visible && !still.matches ? requestAnimationFrame(tick) : 0;
  }
  function play() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (still.matches) draw(0);
    else frame = requestAnimationFrame(tick);
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) play();
  }).observe(canvas);

  new ResizeObserver(() => { resize(); if (!frame) play(); }).observe(canvas);
  still.addEventListener("change", play);

  resize();
  play();
})();
