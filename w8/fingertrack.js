// FINGER TRACKER (ml5.js hand pose)
//
// Tracks the tip of your index finger with the webcam and reports it in canvas coordinates
// (default 800 x 800), plus how far it has moved from a calibrated "zero" position.
//
// NEEDS:  <script src="https://unpkg.com/ml5@1/dist/ml5.min.js"></script>   (before this file)
//         http://localhost or https (the camera is blocked on file://), and an internet connection
//         (ml5 downloads its hand model the first time).
//
// USAGE
//    FingerTracker.start();         // ask for the camera (call from a button click)
//    FingerTracker.calibrate();     // call with your finger where you want "zero": displacements are measured from here
//
//    let t = FingerTracker.get();   // null when no hand is visible, otherwise:
//       t.x, t.y     tip position in canvas pixels (y grows downward, like the canvas)
//       t.dx, t.dy   displacement from the calibrated position, in canvas pixels
//                    dx > 0: moved right    dy > 0: moved DOWN
//       t.nx, t.ny   the displacement scaled to -1 … 1 (settings.range pixels = 1)
//                    nx > 0: moved right    ny > 0: moved UP
//
// Until you calibrate, the "zero" is the middle of the canvas.

const FingerTracker = (() => {

   const settings = {
      finger: 'index_finger_tip', // any ml5 hand keypoint: 'wrist', 'thumb_tip', 'middle_finger_tip', ...
      width: 800,                 // size of the canvas the result is mapped to
      height: 800,
      mirror: true,               // webcams are mirror images: flip x so moving right moves right
      smoothing: .5,              // 0..1: how much of each new position is blended in (1 = no smoothing)
      range: 200,                 // canvas pixels of movement that count as the full -1 … 1
      maxHands: 1,
   };

   // ---------- pure helpers (no camera needed) ----------

   const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

   // a keypoint in video pixels -> a position in canvas pixels
   const toCanvas = (tip, videoW, videoH, s = settings) => ({
      x: (s.mirror ? 1 - tip.x / videoW : tip.x / videoW) * s.width,
      y: tip.y / videoH * s.height,
   });

   // how far p has moved from origin, in pixels (dx, dy) and scaled to -1 … 1 (nx right, ny up)
   const displacement = (p, origin, s = settings) => {
      let dx = p.x - origin.x, dy = p.y - origin.y;
      return { dx, dy, nx: clamp(dx / s.range, -1, 1), ny: clamp(-dy / s.range, -1, 1) };
   };

   // ---------- camera + model ----------

   let video, model, preview, pctx;
   let smoothed = null, origin = null, running = false;
   let stats = { callbacks: 0, hands: 0, keypointMissing: false, confidence: null };   // what the model is doing, shown in the preview

   // ml5 calls this with the list of hands it found in the current frame
   const onHands = hands => {
      stats.callbacks++;
      stats.hands = hands.length;
      stats.confidence = hands.length ? hands[0].confidence : null;

      let tip = hands.length ? hands[0][settings.finger] : null;
      stats.keypointMissing = hands.length > 0 && !tip;
      if (hands.length && stats.callbacks % 60 == 1)
         console.log('FingerTracker: ml5 sees a hand, keypoints:', Object.keys(hands[0]).filter(k => hands[0][k] && hands[0][k].x !== undefined).join(', '));
      if (!tip) { smoothed = null; return; }

      let p = toCanvas(tip, video.videoWidth, video.videoHeight);
      smoothed = smoothed
         ? { x: smoothed.x + (p.x - smoothed.x) * settings.smoothing,
             y: smoothed.y + (p.y - smoothed.y) * settings.smoothing }
         : p;
   };

   const drawPreview = () => {
      let pw = preview.width, ph = preview.height;
      pctx.save();
      if (settings.mirror) { pctx.translate(pw, 0); pctx.scale(-1, 1); }
      pctx.drawImage(video, 0, 0, pw, ph);
      pctx.restore();

      let o = origin || { x: settings.width / 2, y: settings.height / 2 };
      pctx.strokeStyle = 'white'; pctx.lineWidth = 1;                      // the calibrated zero
      pctx.beginPath();
      pctx.moveTo(o.x / settings.width * pw - 8, o.y / settings.height * ph);
      pctx.lineTo(o.x / settings.width * pw + 8, o.y / settings.height * ph);
      pctx.moveTo(o.x / settings.width * pw, o.y / settings.height * ph - 8);
      pctx.lineTo(o.x / settings.width * pw, o.y / settings.height * ph + 8);
      pctx.stroke();

      if (smoothed) {                                                      // the fingertip
         pctx.strokeStyle = 'lime'; pctx.lineWidth = 2;
         pctx.beginPath();
         pctx.arc(smoothed.x / settings.width * pw, smoothed.y / settings.height * ph, 8, 0, 2 * Math.PI);
         pctx.stroke();
      }
      pctx.fillStyle = 'white'; pctx.fillRect(0, ph - 30, pw, 30);
      pctx.fillStyle = 'black'; pctx.font = '11px helvetica';
      pctx.fillText(smoothed ? 'tracking ' + settings.finger
                  : stats.keypointMissing ? 'hand found, but no keypoint ' + settings.finger
                  : stats.callbacks == 0 ? 'waiting for the first result from the model...'
                  : 'no hand found', 4, ph - 18);
      pctx.fillText('model results: ' + stats.callbacks + '   hands: ' + stats.hands
                  + (stats.confidence != null ? '   confidence: ' + stats.confidence.toFixed(2) : '')
                  + '   video: ' + video.videoWidth + 'x' + video.videoHeight, 4, ph - 5);

      requestAnimationFrame(drawPreview);
   };

   // start the camera and the model; returns a promise. Safe to call twice.
   const start = (options = {}) => {
      if (running) return Promise.resolve();
      if (typeof ml5 === 'undefined') {
         console.log('FingerTracker: ml5 is not loaded. Add <script src="https://unpkg.com/ml5@1/dist/ml5.min.js"></script> before fingertrack.js');
         return Promise.resolve();
      }
      running = true;
      Object.assign(settings, options);

      video = document.createElement('video');
      video.muted = true;
      video.playsInline = true;
      video.style.cssText = 'position:fixed; left:0; top:0; width:2px; height:2px; opacity:0; pointer-events:none';
      document.body.appendChild(video);

      preview = document.createElement('canvas');
      preview.width = 320; preview.height = 240;
      preview.style.cssText = 'position:fixed; right:8px; top:8px; border:2px solid #888; z-index:10';
      document.body.appendChild(preview);
      pctx = preview.getContext('2d');

      return navigator.mediaDevices.getUserMedia({ video: true })
         .then(stream => { video.srcObject = stream; return video.play(); })
         .then(() => new Promise(done => {
            // newer ml5 (1.2+): handPose() returns a Promise of the model; older: returns the model and calls the callback
            let m = ml5.handPose({ maxHands: settings.maxHands }, loaded => done(loaded && loaded.detectStart ? loaded : m));
            if (m && typeof m.then === 'function') m.then(done);
         }))
         .then(m => { model = m; model.detectStart(video, onHands); requestAnimationFrame(drawPreview); })
         .catch(err => { running = false; console.log('FingerTracker: could not start:', err.message || err); });
   };

   // remember the current fingertip position as the zero for dx, dy, nx, ny (needs a visible hand)
   const calibrate = () => {
      if (!smoothed) return false;
      origin = { x: smoothed.x, y: smoothed.y };
      return true;
   };

   // the latest fingertip { x, y, dx, dy, nx, ny }, or null when no hand is visible
   const get = () => {
      if (!smoothed) return null;
      let o = origin || { x: settings.width / 2, y: settings.height / 2 };
      return { x: smoothed.x, y: smoothed.y, ...displacement(smoothed, o) };
   };

   return { start, calibrate, get, settings, stats, toCanvas, displacement };
})();
