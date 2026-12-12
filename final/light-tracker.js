// light-tracker.js
// Finds bright light blobs in the webcam feed and exposes them as [x, y, z] positions.
//
//   x, y : -1..1  (x: +right as seen by the user when flipX is true, y: +up)
//   z    : -1..0  (blob big in the image = light near the screen -> z close to 0;
//                  blob small = light far away -> z close to -1)
//
// Usage in index.html:
//   <script src="light-tracker.js"></script>
//   lightTracker.start();                       // asks for camera permission
//   lightTracker.lights                         // [[x,y,z], ...]  (latest, smoothed)
//   lightTracker.onUpdate = (lights) => {...}   // optional callback every frame

(function () {
  const lightTracker = {
    // ---- tunables ----
    maxLights: 1,        // max number of blobs reported
    width: 160,          // analysis resolution (video is downscaled to this)
    height: 120,
    minBrightness: 200,  // 0..255 luminance a pixel needs to count as "light"
    relThreshold: 0.92,  // ...and must be >= this fraction of the frame's brightest pixel
    minArea: 4,          // ignore blobs smaller than this many pixels (noise)
    refRadius: 0.15,     // blob radius (as fraction of frame width) that maps to z = 0
    smoothing: 0.5,      // 0 = no smoothing, closer to 1 = smoother/laggier
    mirror: true,        // mirror the debug view only (like a mirror)
    flipX: true,         // negate the x output (true: light moves to your right -> x increases)

    // ---- outputs ----
    lights: [],          // [[x, y, z], ...] sorted brightest first
    blobs: [],           // raw info: {x, y, z, area, brightness}
    onUpdate: null,
    video: null,         // <video> element (append it to the page for debugging)
    running: false,
  };

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  let prev = []; // previous smoothed lights, for frame-to-frame matching

  lightTracker.start = async function (opts = {}) {
    Object.assign(lightTracker, opts);
    if (lightTracker.running) return;
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480, facingMode: 'user' },
      audio: false,
    });
    const v = document.createElement('video');
    v.srcObject = stream;
    v.muted = true;
    v.playsInline = true;
    await v.play();
    lightTracker.video = v;
    lightTracker.running = true;
    requestAnimationFrame(loop);
  };

  lightTracker.stop = function () {
    lightTracker.running = false;
    const v = lightTracker.video;
    if (v && v.srcObject) v.srcObject.getTracks().forEach((t) => t.stop());
  };

  // Optional debugger. Pass your own <canvas>, or nothing to create one at the end of <body>.
  // Draws the camera feed and a circle on every detected light (bigger circle = closer, z nearer 0).
  lightTracker.debugCanvas = null;
  lightTracker.enableDebug = function (c) {
    if (!c) {
      c = document.createElement('canvas');
      c.width = 320;
      c.height = 240;
      document.body.appendChild(c);
    }
    lightTracker.debugCanvas = c;
    return c;
  };
  lightTracker.disableDebug = function () {
    const c = lightTracker.debugCanvas;
    if (c) c.getContext('2d').clearRect(0, 0, c.width, c.height);
    lightTracker.debugCanvas = null;
  };

  function drawDebug(lights) {
    const c = lightTracker.debugCanvas;
    const g = c.getContext('2d');
    const W = c.width, H = c.height;
    g.clearRect(0, 0, W, H);
    g.save();
    if (lightTracker.mirror) { g.translate(W, 0); g.scale(-1, 1); }
    g.globalAlpha = 0.5;
    g.drawImage(lightTracker.video, 0, 0, W, H);
    g.restore();
    lights.forEach((l, i) => {
      const rawX = lightTracker.flipX ? -l[0] : l[0]; // undo flipX to get the image x
      g.beginPath();
      g.arc((lightTracker.mirror ? 1 - rawX : 1 + rawX) / 2 * W, (1 - l[1]) / 2 * H, 8 + (1 + l[2]) * 30, 0, Math.PI * 2);
      g.strokeStyle = i === 0 ? 'yellow' : 'cyan';
      g.lineWidth = 3;
      g.stroke();
    });
  }

  function loop() {
    if (!lightTracker.running) return;
    if (lightTracker.video.readyState >= 2) analyze();
    requestAnimationFrame(loop);
  }

  function analyze() {
    const W = lightTracker.width, H = lightTracker.height;
    canvas.width = W;
    canvas.height = H;
    ctx.drawImage(lightTracker.video, 0, 0, W, H);
    const px = ctx.getImageData(0, 0, W, H).data;

    // luminance + frame max
    const lum = new Uint8Array(W * H);
    let max = 0;
    for (let i = 0, p = 0; i < lum.length; i++, p += 4) {
      const l = 0.299 * px[p] + 0.587 * px[p + 1] + 0.114 * px[p + 2];
      lum[i] = l;
      if (l > max) max = l;
    }

    const blobs = [];
    if (max >= lightTracker.minBrightness) {
      const thr = Math.max(lightTracker.minBrightness, max * lightTracker.relThreshold);
      const seen = new Uint8Array(W * H);
      const stack = [];

      for (let s = 0; s < lum.length; s++) {
        if (seen[s] || lum[s] < thr) continue;
        // flood fill one connected bright region
        let area = 0, sx = 0, sy = 0, sw = 0, peak = 0;
        stack.push(s);
        seen[s] = 1;
        while (stack.length) {
          const i = stack.pop();
          const x = i % W, y = (i / W) | 0;
          const w = lum[i];
          area++; sx += x * w; sy += y * w; sw += w;
          if (w > peak) peak = w;
          if (x > 0     && !seen[i - 1] && lum[i - 1] >= thr) { seen[i - 1] = 1; stack.push(i - 1); }
          if (x < W - 1 && !seen[i + 1] && lum[i + 1] >= thr) { seen[i + 1] = 1; stack.push(i + 1); }
          if (y > 0     && !seen[i - W] && lum[i - W] >= thr) { seen[i - W] = 1; stack.push(i - W); }
          if (y < H - 1 && !seen[i + W] && lum[i + W] >= thr) { seen[i + W] = 1; stack.push(i + W); }
        }
        if (area < lightTracker.minArea) continue;

        const cx = sx / sw, cy = sy / sw;                 // brightness-weighted centroid
        let x = (cx / W) * 2 - 1;
        if (lightTracker.flipX) x = -x;
        const y = 1 - (cy / H) * 2;
        const radius = Math.sqrt(area / Math.PI) / W;     // fraction of frame width
        const near = Math.min(radius / lightTracker.refRadius, 1);
        const z = -(1 - near);                            // big -> 0, small -> -1
        blobs.push({ x, y, z, area, brightness: peak });
      }
    }

    // brightest (then biggest) first
    blobs.sort((a, b) => b.brightness - a.brightness || b.area - a.area);
    const top = blobs.slice(0, lightTracker.maxLights);

    // smooth by matching each blob to the nearest previous light
    const a = lightTracker.smoothing;
    const used = new Set();
    const out = top.map((b) => {
      let best = -1, bd = 0.5;
      prev.forEach((p, i) => {
        if (used.has(i)) return;
        const d = Math.hypot(p[0] - b.x, p[1] - b.y);
        if (d < bd) { bd = d; best = i; }
      });
      if (best < 0) return [b.x, b.y, b.z];
      used.add(best);
      const p = prev[best];
      return [p[0] * a + b.x * (1 - a), p[1] * a + b.y * (1 - a), p[2] * a + b.z * (1 - a)];
    });

    prev = out;
    lightTracker.blobs = top;
    lightTracker.lights = out;
    if (lightTracker.debugCanvas) drawDebug(out);
    if (lightTracker.onUpdate) lightTracker.onUpdate(out);
  }

  window.lightTracker = lightTracker;
})();
