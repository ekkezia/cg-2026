// xr.js: a small WebXR helper for a plain WebGL2 page.
// It handles the session, the reference space, both eyes and one tracked hand.
// Your page only says what to do each frame and how to draw.
//
//   <script src="xr.js"></script>
//
//   if (await xr.isSupported()) {
//      button.onclick = () => xr.start({                  // must be called from a click
//         gl,                                             // your WebGL2 context
//         onFrame: ({ time, head, hand }) => { ... },     // once per frame, before drawing
//         onView : ({ projView }) => { ... },             // once per eye: draw your scene
//         onEnd  : () => { ... },                         // the user left XR
//      });
//   }
//
//   xr.stop()    leave XR
//   xr.active    true while a session is running
//
//   head, hand : [x, y, z] in meters. hand is null when no hand or controller is visible.
//   projView   : projection * view, column-major 4x4, for this eye.

(function () {
   let session = null;
   let chosenHand = null;          // stick with one hand while it stays visible

   let mxm = (a, b) => {           // column-major 4x4 multiply: a * b
      let out = new Array(16);
      for (let n = 0 ; n < 16 ; n++)
         out[n] = a[n&3]*b[n&12] + a[n&3|4]*b[n&12|1] + a[n&3|8]*b[n&12|2] + a[n&3|12]*b[n&12|3];
      return out;
   };

   let toArray = p => [p.x, p.y, p.z];

   // position of one bare hand (at the given joint) or of one held controller
   let findHand = (frame, refSpace, joint) => {
      let sources = Array.from(frame.session.inputSources);
      sources.sort((a, b) => (b.handedness == chosenHand) - (a.handedness == chosenHand));
      for (let source of sources) {
         let pose = null;
         if (source.hand)
            pose = frame.getJointPose(source.hand.get(joint), refSpace);
         else if (source.gripSpace)
            pose = frame.getPose(source.gripSpace, refSpace);
         if (pose) {
            chosenHand = source.handedness;
            return toArray(pose.transform.position);
         }
      }
      return null;
   };

   let isSupported = async (mode = 'immersive-vr') => {
      try { return !! navigator.xr && await navigator.xr.isSessionSupported(mode); }
      catch (e) { console.log(e); return false; }
   };

   let start = async ({
      gl,
      onFrame = () => {},
      onView,
      onEnd = () => {},
      mode = 'immersive-vr',           // or 'immersive-ar' for passthrough
      referenceSpace = 'local',        // origin where your head starts; 'local-floor' puts it on the floor
      joint = 'wrist',                 // e.g. 'index-finger-tip'
   }) => {
      if (session) return;

      // requestSession has to come first, while the click still counts
      let s = await navigator.xr.requestSession(mode, {
         optionalFeatures: ['hand-tracking', 'local-floor'],
      });

      let refSpace;
      try {
         await gl.makeXRCompatible();
         s.updateRenderState({ baseLayer: new XRWebGLLayer(s, gl) });
         refSpace = await s.requestReferenceSpace(referenceSpace)
                           .catch(() => s.requestReferenceSpace('local'));
      } catch (e) {
         s.end();
         throw e;
      }

      session = s;
      chosenHand = null;

      s.addEventListener('end', () => {
         session = null;
         gl.bindFramebuffer(gl.FRAMEBUFFER, null);
         gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
         onEnd();
      });

      let loop = (time, frame) => {
         s.requestAnimationFrame(loop);
         let viewer = frame.getViewerPose(refSpace);
         if (! viewer) return;

         let info = {
            time: time / 1000,
            head: toArray(viewer.transform.position),
            hand: findHand(frame, refSpace, joint),
         };
         onFrame(info);

         let layer = s.renderState.baseLayer;
         gl.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer);
         gl.clearColor(0, 0, 0, mode == 'immersive-ar' ? 0 : 1);
         gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

         for (let view of viewer.views) {       // left eye, right eye
            let vp = layer.getViewport(view);
            gl.viewport(vp.x, vp.y, vp.width, vp.height);
            onView({ ...info, projView: mxm(view.projectionMatrix, view.transform.inverse.matrix) });
         }
      };
      s.requestAnimationFrame(loop);
   };

   window.xr = {
      isSupported,
      start,
      stop: () => session && session.end(),
      get active() { return !! session; },
   };
})();
