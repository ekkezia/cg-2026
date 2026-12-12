// COLOR TRACKER
//
// Tracks the position of a colored object (default: purple) in the webcam image and
// reports it in canvas coordinates (default 800 x 800).
//
// USAGE
//    ColorTracker.start();               // ask for the camera (call from a button click)
//    ColorTracker.calibrate();           // call with the object where you want "zero": displacements are measured from here
//
//    let t = ColorTracker.get();         // null when the color is not visible, otherwise:
//       t.x, t.y     position in canvas pixels (y grows downward, like the canvas)
//       t.dx, t.dy   displacement from the calibrated position, in canvas pixels
//                    dx > 0: moved right    dy > 0: moved DOWN
//       t.nx, t.ny   the displacement scaled to -1 ... 1 (settings.range pixels = 1)
//                    nx > 0: moved right    ny > 0: moved UP
//    Until you calibrate, the "zero" is the middle of the canvas.
//    Small shakes (less than settings.deadzone pixels from the zero) are ignored: nx and ny stay 0.
//
//    ColorTracker.settings.hue = 270;    // target hue in degrees: purple ~ 260-290, blue ~ 200-250
//    ColorTracker.settings.tolerance = 25;

const ColorTracker = (() => {

   // ---------- settings (read live, so you can change them any time) ----------

   const settings = {
      hue: 270,            // target hue, in degrees
      tolerance: 25,       // how far from the target hue still counts as a match (degrees)
      minSaturation: .4,   // ignore washed-out pixels (skin, walls, ...)
      minValue: .3,        // ignore dark pixels
      minPixels: 6,        // fewer matching pixels than this means "not found" (lower it for smaller objects)
      smoothing: .3,       // 0..1: how much of each new position is blended in (1 = no smoothing)
      width: 800,          // size of the canvas the result is mapped to
      height: 800,
      mirror: true,        // webcams are mirror images: flip x so moving right moves right
      range: 200,          // canvas pixels of movement that count as the full -1 ... 1 displacement
      deadzone: 20,        // movements smaller than this (canvas pixels) count as NOT moving: nx and ny stay exactly 0
      scanWidth: 320,      // the camera image is scaled to this size before scanning: bigger = better for small objects, slower
      scanHeight: 240,
      showMask: true,      // paint the pixels that match the color in magenta on the preview (to help you tune the settings)
   };

   let W = 320, H = 240;   // size of the scan (set from settings.scanWidth / scanHeight in start())

   // ---------- pure helpers (no camera needed) ----------

   // RGB (0..255) to [hue in degrees, saturation 0..1, value 0..1]
   const rgb2hsv = (r, g, b) => {
      r /= 255; g /= 255; b /= 255;
      let mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, h = 0;
      if (d) h = mx == r ? ((g - b) / d) % 6
               : mx == g ?  (b - r) / d + 2
               :            (r - g) / d + 4;
      return [ (h * 60 + 360) % 360, mx ? d / mx : 0, mx ];
   };

   // distance between two hues, going the short way around the color circle (0..180)
   const hueDistance = (a, b) => Math.abs(((a - b + 540) % 360) - 180);

   const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

   // how far p has moved from origin, in pixels (dx, dy) and scaled to -1 ... 1 (nx right, ny up)
   // Inside the dead zone the value is exactly 0. Outside it, the value starts from 0 at the edge of the
   // dead zone and still reaches 1 at settings.range, so there is no sudden jump when you leave the zone.
   const displacement = (p, origin, s = settings) => {
      let dx = p.x - origin.x, dy = p.y - origin.y;
      let scale = d => {
         let beyond = Math.max(0, Math.abs(d) - s.deadzone);
         return Math.sign(d) * clamp(beyond / (s.range - s.deadzone), 0, 1);
      };
      return { dx, dy, nx: scale(dx), ny: scale(-dy) };
   };

   // find the matching pixels in an RGBA image (w x h) and return their average position
   // as fractions { u, v } in 0..1 (u left to right, v top to bottom, camera orientation), or null
   // (if `mask` is given, an RGBA buffer of the same size, matching pixels are painted magenta in it)
   const findColor = (rgba, w, h, s = settings, mask = null) => {
      let sx = 0, sy = 0, n = 0;
      for (let y = 0; y < h; y++)
         for (let x = 0; x < w; x++) {
            let i = 4 * (y * w + x);
            let [hue, sat, val] = rgb2hsv(rgba[i], rgba[i + 1], rgba[i + 2]);
            let match = sat >= s.minSaturation && val >= s.minValue && hueDistance(hue, s.hue) <= s.tolerance;
            if (match) { sx += x; sy += y; n++; }
            if (mask) { mask[i] = 255; mask[i + 1] = 0; mask[i + 2] = 255; mask[i + 3] = match ? 190 : 0; }
         }
      return n < s.minPixels ? null : { u: (sx / n + .5) / w, v: (sy / n + .5) / h };
   };

   // ---------- camera ----------

   let video, sampler, sctx, preview, pctx, maskCanvas, mctx, maskImage;
   let latest = null, smoothed = null, origin = null, running = false;

   const update = () => {
      if (video.readyState >= 2) {
         sctx.drawImage(video, 0, 0, W, H);
         let hit = findColor(sctx.getImageData(0, 0, W, H).data, W, H, settings, settings.showMask ? maskImage.data : null);
         if (settings.showMask) mctx.putImageData(maskImage, 0, 0);

         if (hit) {
            let p = { x: (settings.mirror ? 1 - hit.u : hit.u) * settings.width,
                      y: hit.v * settings.height };
            smoothed = smoothed
               ? { x: smoothed.x + (p.x - smoothed.x) * settings.smoothing,
                   y: smoothed.y + (p.y - smoothed.y) * settings.smoothing }
               : p;
            latest = smoothed;
         } else
            latest = smoothed = null;

         drawPreview();
      }
      requestAnimationFrame(update);
   };

   const drawPreview = () => {
      let pw = preview.width, ph = preview.height;
      pctx.save();
      if (settings.mirror) { pctx.translate(pw, 0); pctx.scale(-1, 1); }
      pctx.drawImage(video, 0, 0, pw, ph);
      if (settings.showMask) pctx.drawImage(maskCanvas, 0, 0, pw, ph);
      pctx.restore();

      let o = origin || { x: settings.width / 2, y: settings.height / 2 };
      let ox = o.x / settings.width * pw, oy = o.y / settings.height * ph;
      pctx.strokeStyle = 'white'; pctx.lineWidth = 1;                      // the calibrated zero: a white cross
      pctx.beginPath();
      pctx.moveTo(ox - 8, oy); pctx.lineTo(ox + 8, oy);
      pctx.moveTo(ox, oy - 8); pctx.lineTo(ox, oy + 8);
      pctx.stroke();

      if (latest) {                                   // mark where the color was found
         let x = latest.x / settings.width * pw, y = latest.y / settings.height * ph;
         pctx.strokeStyle = 'lime'; pctx.lineWidth = 2;
         pctx.beginPath(); pctx.arc(x, y, 10, 0, 2 * Math.PI); pctx.stroke();
      }

      let t = get();                                  // the displacement values, printed on the video
      pctx.fillStyle = 'rgba(0,0,0,.65)'; pctx.fillRect(0, 0, pw, 24);
      pctx.fillStyle = 'white'; pctx.font = 'bold 14px monospace';
      pctx.fillText(t ? 'nx ' + (t.nx >= 0 ? '+' : '') + t.nx.toFixed(2) + '   ny ' + (t.ny >= 0 ? '+' : '') + t.ny.toFixed(2)
                      : 'color not found', 8, 17);
      pctx.fillStyle = 'white'; pctx.fillRect(0, ph - 16, pw, 16);
      pctx.fillStyle = 'black'; pctx.font = '11px helvetica';
      pctx.fillText('click your object to pick its color (hue ' + Math.round(settings.hue) + ')', 4, ph - 4);
   };

   // click on the preview: take the average color around that pixel as the new target hue
   const pickColor = e => {
      let u = e.offsetX / preview.width, v = e.offsetY / preview.height;
      if (settings.mirror) u = 1 - u;
      let x = Math.min(W - 3, Math.max(0, Math.round(u * W) - 1));
      let y = Math.min(H - 3, Math.max(0, Math.round(v * H) - 1));
      let d = sctx.getImageData(x, y, 3, 3).data, r = 0, g = 0, b = 0;
      for (let i = 0; i < 9; i++) { r += d[4 * i]; g += d[4 * i + 1]; b += d[4 * i + 2]; }
      settings.hue = rgb2hsv(r / 9, g / 9, b / 9)[0];
   };

   // start the camera; returns a promise. Safe to call twice.
   const start = (options = {}) => {
      if (running) return Promise.resolve();
      running = true;
      Object.assign(settings, options);

      video = document.createElement('video');
      video.muted = true;
      video.playsInline = true;

      W = settings.scanWidth; H = settings.scanHeight;

      sampler = document.createElement('canvas');
      sampler.width = W; sampler.height = H;
      maskCanvas = document.createElement('canvas');
      maskCanvas.width = W; maskCanvas.height = H;
      mctx = maskCanvas.getContext('2d');
      maskImage = mctx.createImageData(W, H);
      sctx = sampler.getContext('2d', { willReadFrequently: true });

      preview = document.createElement('canvas');
      preview.width = 320; preview.height = 240;
      preview.style.cssText = 'position:fixed; right:8px; top:8px; border:2px solid #888; cursor:crosshair; z-index:10';
      preview.title = 'click on your object to pick its color';
      preview.onclick = pickColor;
      document.body.appendChild(preview);
      pctx = preview.getContext('2d');

      return navigator.mediaDevices.getUserMedia({ video: true })
         .then(stream => { video.srcObject = stream; return video.play(); })
         .then(() => requestAnimationFrame(update))
         .catch(err => { running = false; console.log('ColorTracker: cannot use the camera:', err.message); });
   };

   // remember the current position as the zero for dx, dy, nx, ny (needs the color to be visible)
   const calibrate = () => {
      if (!latest) return false;
      origin = { x: latest.x, y: latest.y };
      return true;
   };

   // the latest { x, y, dx, dy, nx, ny }, or null when the color is not visible
   const get = () => {
      if (!latest) return null;
      let o = origin || { x: settings.width / 2, y: settings.height / 2 };
      return { x: latest.x, y: latest.y, ...displacement(latest, o) };
   };

   return { start, calibrate, get, settings, findColor, rgb2hsv, displacement };
})();
