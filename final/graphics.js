
// INITIALIZE RESPONSE TO KEYBOARD AND MOUSE EVENTS ON A CANVAS

let initEventHandlers = canvas => {
   let getHandle = canvas => window[canvas.id];

   let handle = getHandle(canvas);
   handle.mouseX = handle.width/2;
   handle.mouseY = handle.height/2;
   handle.mousePressed = false;

   // RESPOND TO KEYBOARD EVENTS

   window.addEventListener("keydown", e => {
      if (e.target.tagName != 'TEXTAREA' &&
          ['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].indexOf(e.code) >= 0)
         e.preventDefault();
   });
   window.addEventListener('keydown', e => canvas.keyDown ? canvas.keyDown(e.keyCode) : null );
   window.addEventListener('keyup'  , e => canvas.keyUp   ? canvas.keyUp  (e.keyCode) : null );

   // RESPOND TO MOUSE EVENTS

   canvas.onmousedown = event => {
      let handle = getHandle(canvas);
      let r = event.target.getBoundingClientRect();
      handle.mouseX = event.clientX - r.left;
      handle.mouseY = event.clientY - r.top;
      handle.mousePressed = true;

      if ( handle.mouseX >= 0 && handle.mouseX <= r.right - r.left &&
           handle.mouseY >= 0 && handle.mouseY <= r.bottom - r.top &&
           is(handle.mouseDown))
         handle.mouseDown(handle.mouseX, handle.mouseY);
   };

   canvas.onmouseup = event => { // Mouse is released
      let handle = getHandle(canvas);
      let r = event.target.getBoundingClientRect();
      handle.mouseX = event.clientX - r.left;
      handle.mouseY = event.clientY - r.top;
      handle.mousePressed = false;

      if (is(handle.mouseUp))
         handle.mouseUp(handle.mouseX, handle.mouseY);
   }

   canvas.onmousemove = event => { // Mouse is moved
      let handle = getHandle(canvas);
      if (! canvas.isTouchEvent && ! handle.mouseTracking)
         return;

      let r = event.target.getBoundingClientRect();
      handle.mouseX = event.clientX - r.left;
      handle.mouseY = event.clientY - r.top;

      if (handle.mousePressed) {
         if (is(handle.mouseDrag))
             handle.mouseDrag(handle.mouseX, handle.mouseY);
      }
      else if (handle.mouseX >= 0 && handle.mouseX <= r.right - r.left &&
               handle.mouseY >= 0 && handle.mouseY <= r.bottom - r.top &&
               is(handle.mouseMove))
         handle.mouseMove(handle.mouseX, handle.mouseY);
   }

   canvas.onmouseenter = event => {
      if (is(handle.mouseEnter))
         handle.mouseEnter(handle.mouseX, handle.mouseY);
      handle.mouseTracking = true;
   }

   canvas.onmouseleave = event => {
      if (is(handle.mouseLeave))
         handle.mouseLeave(handle.mouseX, handle.mouseY);
      handle.mouseTracking = false;
   }

   // RESPOND TO TOUCH EVENTS ON TOUCH SCREENS

   canvas.addEventListener('touchstart', e => {}, false);
   canvas.addEventListener('touchend'  , e => {}, false);
   canvas.addEventListener('touchmove' , e => {
      let touch = e.touches[0];
      let mouseEvent = new MouseEvent("mousemove", {
         clientX: touch.clientX,
         clientY: touch.clientY
      });
      canvas.isTouchEvent = true;
      canvas.dispatchEvent(mouseEvent);
   }, false);
}

// UTILITY FUNCTIONS

let is = v => typeof v != 'undefined';

// SHORTHAND FOR SOME MATH LIBRARY FUNCTIONS AND CONSTANTS

let PI = Math.PI;
let TAU = 2 * PI;
let abs = Math.abs;
let acos = Math.acos;
let asin = Math.asin;
let atan = Math.atan;
let atan2 = Math.atan2;
let cos = Math.cos;
let floor = Math.floor;
let min = Math.min;
let max = Math.max;
let pow = Math.pow;
let random = Math.random;
let sign = Math.sign;
let sin = Math.sin;
let sqrt = Math.sqrt;
let tan = Math.tan;

// SCALAR FUNCTIONS

let ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - t - t); }
let lerp = (a, b, t) => a + t * (b - a);
let noise = (x,y=.5,z=0) => {
   [x,y,z] = xyz(x,y,z);
   let normalize = v => (s => v.map(a => a/s))(Math.sqrt(dot(v,v))), c = Math.cos;
   let f=Math.floor,i=f(x),j=f(y),k=f(z),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
   let r = (x,y,z) => c(5 * (x + 5 * c(5 * (y + 5 * c(5 * (z + 5 * c(5 * x)))))));
   let s = (x,y,z) => normalize([ r(x,y,z),r(y,z,x),r(z,x,y) ]),u=x-i,v=y-j,w=z-k;
   let e = t => t < 0.5 ? 2 * t*t : 2*t * (2-t) - 1, U = e(u), V = e(v), W = e(w);
   let t = (x,y,z) => dot(s(i+x,j+y,k+z),[u-x,v-y,w-z]), m = (a,b,t) => a+(b-a)*t;
   return m( m( m( t(0,0,0), t(1,0,0), U), m( t(0,1,0), t(1,1,0), U ), V ),
             m( m( t(0,0,1), t(1,0,1), U), m( t(0,1,1), t(1,1,1), U ), V ), W );
}

// VECTOR FUNCTIONS

let add = (a,b) => { let v = []; for (let i=0 ; i<a.length ; i++) v.push(a[i] + b[i]); return v; }
let cross = (a,b) => [ a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0] ];
let distance = (a,b) => norm(subtract(a,b));
let dot = (a,b) => { let s = 0 ; for (let i=0 ; i<a.length ; i++) s += a[i] * b[i]; return s; }
let ik = (a, b, C, D) => {
   let cc = dot(C,C), x = (1 + (a*a - b*b)/cc) / 2, y = dot(C,D)/cc;
   for (let i = 0 ; i < 3 ; i++) D[i] -= y * C[i];
   y = sqrt(max(0,a*a - cc*x*x) / dot(D,D));
   for (let i = 0 ; i < 3 ; i++) D[i] = x * C[i] + y * D[i];
   return D;
}
let mix = (a,b,t) => { let c = []; for (let i in a) c[i] = a[i] + t*(b[i]-a[i]); return c; }
let norm = v => Math.sqrt(dot(v,v));
let normalize = v => { let s = norm(v); return v.length==3 ? [ v[0]/s,v[1]/s,v[2]/s ] : [ v[0]/s,v[1]/s ]; }
let orthonormalize = m => {
   let x = m.slice(0,3), y = cross(cross(x,m.slice(4,7)),x);
   return [normalize(x),0, normalize(y),0, normalize(cross(x,y)),0, m.slice(12,16)].flat();
}
let resize = (v,s) => v.length==2 ? [ s*v[0], s*v[1] ] : [s*v[0], s*v[1], s*v[2] ];
let subtract = (a,b) => { let v = []; for (let i=0 ; i<a.length ; i++) v.push(a[i] - b[i]); return v; }
let xyz = (x,y,z) => x === undefined ? [1,1,1] : Array.isArray(x) ? x : [x, y ?? x, z ?? x];

// WRAPPER FUNCTIONS FOR 2D DRAWING

let isNoise = 1;
let noiseX = (x,y) => x + 3 * noise(x/40,  y     /40, 100);
let noiseY = (x,y) => y + 3 * noise(x/40, (y+128)/40, 200);

let lineWidth = w => {
   if (is(w))
      _g.lineWidth = w;
   return _g.lineWidth;
}

let _mx = 0, _my = 0;

let _g_moveTo = (x,y) => {
   if (! isNoise) {
      _g.moveTo(x, y);
      return;
   }

   _g.moveTo(noiseX(x,y), noiseY(x,y));
   _mx = x;
   _my = y;
}

let _g_lineTo = (x,y) => {
   if (! isNoise) {
      _g.lineTo(x, y);
      return;
   }

   let dx = x-_mx;
   let dy = y-_my;
   let d = sqrt(dx*dx + dy*dy);

   for (let i = 10 ; i < d ; i += 10) {
      let xx = lerp(_mx, x, i/d);
      let yy = lerp(_my, y, i/d);
      _g.lineTo(noiseX(xx,yy), noiseY(xx,yy));
   }

   _g.lineTo(noiseX(x,y), noiseY(x,y));
   _mx = x;
   _my = y;
}

let arrow = (ax, ay, bx, by, r=10) => {
   let angle = Math.atan2(bx - ax, by - ay);
   let x = r * Math.cos(angle), y = r * Math.sin(angle);

   _g.beginPath();
   _g_moveTo(ax, ay);
   _g_lineTo(bx, by);
   _g.stroke();

   _g_moveTo(bx - x - y, by + y - x);
   _g_lineTo(bx, by);
   _g_lineTo(bx + x - y, by - y - x);
   _g.stroke();
}

let doubleArrow = (ax, ay, bx, by, r=10) => {
   let angle = Math.atan2(bx - ax, by - ay);
   let x = r * Math.cos(angle), y = r * Math.sin(angle);

   _g.beginPath();
   _g_moveTo(ax, ay);
   _g_lineTo(bx, by);
   _g.stroke();

   _g_moveTo(ax + x + y, ay - y + x);
   _g_lineTo(ax, ay);
   _g_lineTo(ax - x + y, ay + y + x);
   _g.stroke();

   _g_moveTo(bx - x - y, by + y - x);
   _g_lineTo(bx, by);
   _g_lineTo(bx + x - y, by - y - x);
   _g.stroke();
}

let line = (ax, ay, bx, by) => {
   _g.beginPath();
   _g_moveTo(ax, ay);
   _g_lineTo(bx, by);
   _g.stroke();
}

let color = (red, grn, blu) => {
   _g.strokeStyle = _g.fillStyle = _color(red, grn, blu);
}

let fill = (red, grn, blu) => {
   _g.fillStyle = _color(red, grn, blu);
}

let _color = (red, grn, blu) => {
   if (typeof red == 'string' && red.charAt(0) == '#')
      return red;
   else {
      [red,grn,blu] = xyz(red,grn,blu);
      return "rgba(" + (255*Math.sqrt(red)) + ","
                     + (255*Math.sqrt(grn)) + ","
                     + (255*Math.sqrt(blu)) + ",255)";
   }
}

let drawPath = (p, x, y, r) => {
   makePath(p, x, y, r);
   _g.stroke();
}

let fillPath = (p, x, y, r) => {
   makePath(p, x, y, r);
   _g.fill();
}

let drawRect = (x, y, w, h) => {
   makeRectPath(x, y, w, h);
   _g.stroke();
}

let fillRect = (x, y, w, h) => {
   makeRectPath(x, y, w, h);
   _g.fill();
}

let drawOval = (x, y, w, h, n) => {
   makeOvalPath(x, y, w, h, n);
   _g.stroke();
}

let fillOval = (x, y, w, h, n) => {
   makeOvalPath(x, y, w, h, n);
   _g.fill();
}

// HELPER FUNCTIONS FOR 2D DRAWING

let width = () => _g.canvas.width;
let height = () => _g.canvas.height;

let makeRectPath = (x, y, w, h) => {
   makePath([ [x,y],[x+w,y], [x+w,y+h], [x,y+h], [x,y] ]);
}

let makeOval = (x, y, w, h, n=32, angle0=0, angle1=2*PI) => {
   let xy = new Array();
   for (let i = 0 ; i < n ; i++) {
      let theta = angle0 + (angle1 - angle0) * i / (n-1);
      xy[i] = [x + w/2 + w/2 * Math.cos(theta),
               y + h/2 - h/2 * Math.sin(theta)];
   }
   if (window.debug) {
      for (let i = 0 ; i < n-1 ; i++) {
         let a = xy[i];
         let b = xy[i+1];
         let d = [a[0]-b[0], a[1]-b[1]];
         let r = Math.sqrt(d[0]*d[0] + d[1]*d[1]);
      }
   }
   return xy;
}

let makeOvalPath = (x, y, w, h, n) => makePath(makeOval(x, y, w, h, n));

let makePath = (p, x=0, y=0, r=0) => {
   _g.beginPath();
   if (r == 0) {
      _g_moveTo(x + p[0][0], y + p[0][1]);
      for (let i = 1 ; i < p.length ; i++)
         _g_lineTo(x + p[i][0], y + p[i][1]);
   }
   else {
      let s = Math.sin(r);
      let c = Math.cos(r);
      _g_moveTo(x + c*p[0][0] + s*p[0][1],
                y - s*p[0][0] + c*p[0][1]);
      for (let i = 1 ; i < p.length ; i++)
         _g_lineTo(x + c*p[i][0] + s*p[i][1],
                   y - s*p[i][0] + c*p[i][1]);
   }
}

// 2D TEXT DRAWING FUNCTIONS

let textWidth = str => _g.measureText(str).width;
let textFont = font => _g.font = font;

let textHeight = value => {
   if (value)
      _g.textHeight = value;
   return _g.textHeight;
}

let text = (message, x, y, alignX=0, alignY=1) => {
   _g.font = _g.textHeight + 'px "SF Mono", Monaco, "Courier New", monospace';
   let lines = ('' + message).split('\n');
   for (let n = 0 ; n < lines.length ; n++)
      _g.fillText(lines[n], x - alignX * textWidth(lines[n]),
                            y + 1.2 * (n - (1-alignY) * (lines.length - 1.6)) * textHeight());
}

// SUPPORT FOR 4x4 MATRIX TRANSFORMATIONS

let M4=function() {

   // USER-ACCESSIBLE MATRIX METHODS

   this.alpha=a=>{this.ctx.globalAlpha=a;return this;}
   this.arrow=(a,b,r)=>{mArrow(a,b,r);return this;}
   this.ball =(x,y,z)=>{[x,y,z]=xyz(x,y,z);this.push().scale(x,y,z);unitBall(4);return this.pop();}
   this.clear=()=>{to=0;id();return this;}
   this.color=(r,g,b)=>{color(r,g,b);return this;}
   this.coneX=(x,y,z)=>{[x,y,z]=xyz(x,y,z);this.push().scale(x,y,z);unitTube(0,15,0);return this.pop();}
   this.coneY=(x,y,z)=>{[x,y,z]=xyz(x,y,z);this.push().scale(x,y,z);unitTube(1,15,0);return this.pop();}
   this.coneZ=(x,y,z)=>{[x,y,z]=xyz(x,y,z);this.push().scale(x,y,z);unitTube(2,15,0);return this.pop();}
   this.cube =(x,y,z)=>{[x,y,z]=xyz(x,y,z);this.push().scale(x,y,z);unitCube();return this.pop();}
   this.doubleArrow=(a,b,r)=>{mDoubleArrow(a,b,r);return this;}
   this.drawOval=(a,b)=>{mDrawOval(a,b);return this;}
   this.drawPath=p=>{mDrawPath(p);return this;}
   this.drawRect=(a,b)=>{mDrawRect(a,b);return this;}
   this.fillOval=(a,b)=>{mFillOval(a,b);return this;}
   this.fillPath=p=>{mFillPath(p);return this;}
   this.fillRect=(a,b)=>{mFillRect(a,b);return this;}
   this.get=arg=>{if(typeof arg!='undefined')mS[to]=arg;return mS[to].slice();}
   this.identity=()=>{id();return this;}
   this.line=(a,b)=>{mLine(a,b);return this;}
   this.lineWidth=s=>{lineWidth(s*this.width);return this;}
   this.move=(x,y,z)=>{xf(mo(x,y,z));return this;}
   this.perspective=(x,y,z)=>{xf(pe(x,y,z));return this;}
   this.pop=()=>{--to;return this;}
   this.push=()=>{mS[to+1]=mS[to++];return this;}
   this.scale=(x,y,z)=>{xf(sc(x,y??x,z??x));return this;}
   this.set=arg=>{mS[to]=arg.slice();return this;}
   this.square=(x,y,z)=>{[x,y,z]=xyz(x,y,z);this.push().scale(x,y,z);unitSquare();return this.pop();}
   this.text=(str,p,jx,jy)=>{mText(str,p,jx,jy);return this;}
   this.textHeight=s=>{textHeight(s*this.height);return this;}
   this.transform=v=>mv(this.get(),v);
   this.transpose=m=>tr(m);
   this.torusX=(x,y,z)=>{this.push().scale(x??1,y??x??1,z??x??1);unitTorus(0,12);return this.pop();}
   this.torusY=(x,y,z)=>{this.push().scale(x??1,y??x??1,z??x??1);unitTorus(1,12);return this.pop();}
   this.torusZ=(x,y,z)=>{this.push().scale(x??1,y??x??1,z??x??1);unitTorus(2,12);return this.pop();}
   this.tubeX=(x,y,z)=>{this.push().scale(x??1,y??x??1,z??x??1);unitTube(0,15,1);return this.pop();}
   this.tubeY=(x,y,z)=>{this.push().scale(x??1,y??x??1,z??x??1);unitTube(1,15,1);return this.pop();}
   this.tubeZ=(x,y,z)=>{this.push().scale(x??1,y??x??1,z??x??1);unitTube(2,15,1);return this.pop();}
   this.turnX=a=>{xf(rX(a));return this;}
   this.turnY=a=>{xf(rY(a));return this;}
   this.turnZ=a=>{xf(rZ(a));return this;}

   // INTERNAL MATRIX SUPPORT METHODS AND VARIABLES

   let _w=m=>[m[12],m[13],m[14],m[15]];
   let _x=m=>[m[0],m[1],m[ 2],m[ 3]];
   let _y=m=>[m[4],m[5],m[ 6],m[ 7]];
   let _z=m=>[m[8],m[9],m[10],m[11]];
   let c=Math.cos;
   let s=Math.sin;
   let d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*(b[2]??0)+a[3]*(b[3]??1);
   let id=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
   let mm=(a,b)=>{let t=tr(b), x=_x(a),y=_y(a),z=_z(a),w=_w(a), X=_x(t),Y=_y(t),Z=_z(t),W=_w(t);
      return [d(x,X),d(x,Y),d(x,Z),d(x,W), d(y,X),d(y,Y),d(y,Z),d(y,W),
              d(z,X),d(z,Y),d(z,Z),d(z,W), d(w,X),d(w,Y),d(w,Z),d(w,W)]; };
   let mv=(m,v)=>{let w=d(_w(m),v);return[d(_x(m),v)/w,d(_y(m),v)/w,d(_z(m),v)/w];};
   let mS=[id()];
   let pe=(x,y,z)=>{let rr=x*x+y*y+z*z;return[1,0,0,0,0,1,0,0,0,0,1,0,x/rr,y/rr,z/rr,1];};
   let rX=a=>[1,0,0,0,0,c(a),-s(a),0,0,s(a),c(a),0,0,0,0,1];
   let rY=a=>[c(a),0,s(a),0,0,1,0,0,-s(a),0,c(a),0,0,0,0,1];
   let rZ=a=>[c(a),-s(a),0,0,s(a),c(a),0,0,0,0,1,0,0,0,0,1];
   let sc=(x,y,z)=>{[x,y,z]=xyz(x,y,z);return [x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1];}
   let to=0;
   let tr=m=>[m[0],m[4],m[8],m[12],m[1],m[5],m[9],m[13],m[2],m[6],m[10],m[14],m[3],m[7],m[11],m[15]];
   let mo=(x,y,z)=>{[x,y,z]=xyz(x,y,z);return [1,0,0,x, 0,1,0,y, 0,0,1,z, 0,0,0,1];}
   let xf=m=>this.get(mm(this.get(),m));
};

let m = new M4();
           
// 3D DRAWING AND VECTOR FUNCTIONS

let mArrow=(a,b,r)=>{let A=m.transform(a);let B=m.transform(b);arrow(A[0],A[1],B[0],B[1],r);};
let mDoubleArrow=(a,b,r)=>{let A=m.transform(a);let B=m.transform(b);doubleArrow(A[0],A[1],B[0],B[1],r);};
let mDrawOval=(a,b)=>mDrawPath(makeOval(a[0],a[1],b[0]-a[0],b[1]-a[1],30));
let mDrawPath=(p,c)=>{let N=p.length;for(let n=1;n<(c?N+1:N);n++)
                      {let A=m.transform(p[n-1]);let B=m.transform(p[n%N]);line(A[0],A[1],B[0],B[1]);}};
let mDrawRect=(a,b)=>{mDrawPath([ a, [a[0],b[1]], b, [b[0],a[1]], a ]);}
let mFillOval=(a,b)=>mFillPath(makeOval(a[0],a[1],b[0]-a[0],b[1]-a[1],30));
let mFillPath=p=>{let q=[];for(let i=0;i<p.length;i++)q.push(m.transform(p[i]));fillPath(q);}
let mFillRect=(a,b)=>{mFillPath([ a, [a[0],b[1]], b, [b[0],a[1]] ]);}
let mLine=(a,b)=>{let A=m.transform(a);let B=m.transform(b);line(A[0],A[1],B[0],B[1]);};
let mText=(str,p,jx,jy)=>{let P=m.transform(p);text(str,P[0],P[1],jx,jy);}
let standardView=(m,x,y,theta,phi,s)=>{
   s*=width()/2;
   m.move(width()*x,height()*(1-y),0)
    .perspective(0,0,-width()*2)
    .turnX(phi)
    .turnY(theta)
    .scale(s,-s,s);
};
let unitSquare = () => {
   mLine([-1,-1,0],[ 1,-1,0]);
   mLine([ 1,-1,0],[ 1, 1,0]);
   mLine([ 1, 1,0],[ 1,-1,0]);
   mLine([ 1,-1,0],[-1,-1,0]);
}
let unitCube = () => {
   let pts=[[-1,-1,-1],[1,-1,-1],[-1,1,-1],[1,1,-1],[-1,-1,1],[1,-1,1],[-1,1,1],[1,1,1]];
   let edges=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
   for (let i = 0 ; i < edges.length ; i++)
      mLine(pts[edges[i][0]], pts[edges[i][1]]);
}    
let unitTorus = (axis, N, r = .5) => {
   let rot = p => axis == 0 ? [p[2],p[0],p[1]] : axis == 1 ? [p[1],p[2],p[0]] : p;
   let T = (u,v) => { u *= 2*PI; v *= 2*PI;
                      return [ Math.cos(u) * (1 + r * Math.cos(v)),
                               Math.sin(u) * (1 + r * Math.cos(v)),
                                                  r * Math.sin(v) ]; }
   for (let u = 0 ; u < 1 ; u += 1/N)
   for (let v = 0 ; v < 1 ; v += 1/N) {
      mLine(rot(T(u,v)), rot(T(u+1/N,v)));
      mLine(rot(T(u,v)), rot(T(u,v+1/N)));
   }
}
let unitTube = (axis, N, s = 1) => {
   let rot = (x,y,z) => axis == 0 ? [z,x,y] : axis == 1 ? [y,z,x] : [x,y,z];
   for (let n = 0 ; n < N ; n++) {
      let a = 2 * PI *  n    / N, ca = Math.cos(a), sa = Math.sin(a);
      let b = 2 * PI * (n+1) / N, cb = Math.cos(b), sb = Math.sin(b);
      mLine(rot(  ca,  sa,-1),rot(s*ca,s*sa, 1));
      mLine(rot(  ca,  sa,-1),rot(  cb,  sb,-1));
      mLine(rot(s*ca,s*sa, 1),rot(s*cb,s*sb, 1));
   }
}
let unitBall = N => {
   for (let i = 0 ; i < 6 ; i++) {
      m.push();
         m[i < 2 ? 'turnY' : 'turnX']((i < 2 ? 2*i+1 : i) * PI/2);
         for (let x = -1 ; x < 1.001 ; x += 2/N)
         for (let y = -1 ; y < 1.001 ; y += 2/N) {
            if (x < 1) mLine(normalize([x,y,1]),normalize([x+2/N,y,1]));
            if (y < 1) mLine(normalize([x,y,1]),normalize([x,y+2/N,1]));
         }
      m.pop();
   }
}

// INITIALIZE ALL CANVASES

let figures = {};

let setFigureSrc = (id, src) => {
   if (src.charAt(src.length-1) == '\n')
      src = src.slice(0, src.length-1);

   figures[id] = src;
   let elementId = id + '_code';
   let element = window[elementId];
   if (element) {
      if (element.tagName == 'TEXTAREA') {
         element.cols = 80;
         element.rows = src.split('\n').length;
         element.innerHTML = src;
         element.reset_value = src;
         element.last_good_value = src;
         element.addEventListener('keyup', e => {
            element.style.backgroundColor = '#ffffff';
            try {                               // IF MODIFIED CODE RESULTS IN
               eval(element.value);             // COMPILE OR RUN-TIME ERRORS,
               let canvas = window[id];
               if (canvas.draw2D ) canvas.draw2D(canvas.cg);
               if (canvas.diagram) { m.push(); canvas.diagram(canvas.cg); m.pop(); }
               if (canvas.render ) canvas.render(canvas.cg);
            }
            catch (e) {                         // THEN JUST CONTINUE BY USING THE
               eval(element.last_good_value);   // LAST GOOD VERSION OF THE CODE.
               element.style.backgroundColor = '#e8e8e8';
               return;
            }
            element.last_good_value = element.value;
         });
         let resetId = id + '_reset';
         let reset = window[resetId];
         if (reset)
            reset.addEventListener('click', () => {
               eval(element.value = element.reset_value);
               element.style.backgroundColor = '#ffffff';
            });
      }
      else
         element.innerHTML = "<pre>" + src + "</pre>";
   }

   eval(src);

   initEventHandlers(window[id]);
   if (window[id].draw2D || window[id].diagram)
      drawStart(id);
   else if (window[id].render)
      renderStart(window[id], window[id].shader);
}

let toggleCode = (figureID, buttonID, onTrue, onFalse) => {
   window[buttonID].style.fontFamily = 'Courier, monospace';
   window[buttonID].addEventListener("click", () => {
      let stateID = buttonID + '_state';
      console.log('in toggleCode, figures[figureID] =', figures[figureID]);
      setFigureSrc(figureID, (window[stateID] = ! window[stateID])
                             ? onTrue (figures[figureID])
                             : onFalse(figures[figureID]));
   });
}

let graphicsStart = () => {
   for (let id in figures) {
      setFigureSrc(id, figures[id]);
      initializeSourceCodePopup(id);
   }
   adjustSliderPositions();
}

let popup = null;

let initializeSourceCodePopup = id => {
   let button = window[id + '_src'];
   if (button)
      button.addEventListener('click', () => {
         let nLines = figures[id].split('\n').length + 1;
	 if (popup)
	    popup.close();
         popup = window.open('my popup', id, 'width=700,height='+(15*nLines)+',left=0,top=0');
         let src = figures[id].replaceAll('<','&lt;').replaceAll('>','&gt;');
         popup.document.write('<pre>' + src);
         popup.document.title = id + ' source code';
         popup.document.body.style.backgroundColor = '#d0eaff';
      });
}

let drawStart = name => {
   window.requestAnimFrame = (callback =>
      window.requestAnimationFrame ||
      window.webkitRequestAnimationFrame ||
      window.mozRequestAnimationFrame ||
      window.oRequestAnimationFrame ||
      window.msRequestAnimationFrame ||
      function(callback) { window.setTimeout(callback, 1000 / 60); })();

   let canvas = document.getElementById(name);
   let g = canvas.getContext('2d');
   g.textHeight = 12;
   g.lineCap = "round";
   g.lineJoin = "round";
   g.lineWidth = 2;
   g.canvas = canvas;
   g.name = name;
   if (is(window[g.name].setup)) {
      _g = g;
      _g.clearRect(0, 0, _g.canvas.width, _g.canvas.height);
      window[g.name].setup();
   }

   let drawFrame = g => {
      requestAnimFrame(() => drawFrame(g));

      let isDrawing = true;
      let r = g.canvas.getBoundingClientRect();
      if (r.top > screen.height || r.bottom < 0)
         isDrawing = false;

      time = Date.now() / 1000 - _startTime;
      _g = g;
      if (! m.noClear)
         _g.clearRect(0, 0, _g.canvas.width, _g.canvas.height);
      let figure = window[g.name];
      if (figure.diagram) {
         m.clear();
	 m.ctx = _g;
         m.push();
         standardView(m, .5, .5, 0, 0, 1);
         figure.cg = m;
         copyMouseState(figure, m);
         if (isDrawing) {
            m.ctx = g;
            m.time = time;
            figure.diagram(m);
         }
         copyEventHandlers(m, figure);
         m.pop();
      }
      else {
         if (! figure.cg)
            figure.cg = {};
   
         copyMouseState(figure, figure.cg);
         if (isDrawing) {
            figure.cg.time = time;
            figure.draw2D(figure.cg);
         }
         copyEventHandlers(figure.cg, figure);
      }
   }
   drawFrame(g);
}

let _g, time, _startTime = Date.now() / 1000;

// MATRIX INVERSE

let matrixInverse = m => {
   let d = [], de = 0, co = (c, r) => {
      let s = (i, j) => m[c+i & 3 | (r+j & 3) << 2];
      return (c+r & 1 ? -1 : 1) * ( (s(1,1) * (s(2,2) * s(3,3) - s(3,2) * s(2,3)))
                                  - (s(2,1) * (s(1,2) * s(3,3) - s(3,2) * s(1,3)))
                                  + (s(3,1) * (s(1,2) * s(2,3) - s(2,2) * s(1,3))) );
   }
   for (let n = 0 ; n < 16 ; n++) d.push(co(n >> 2, n & 3));
   for (let n = 0 ; n <  4 ; n++) de += m[n] * d[n << 2]; 
   for (let n = 0 ; n < 16 ; n++) d[n] /= de;
   return d;
}

// TRANSFORM A POINT

let mxp = (m,p) => { let x = p[0], y = p[1], z = p[2], w = p[3] ?? 1;
                     return [ m[0] * x + m[4] * y + m[ 8] * z + m[12] * w,
                              m[1] * x + m[5] * y + m[ 9] * z + m[13] * w,
                              m[2] * x + m[6] * y + m[10] * z + m[14] * w,
                              m[3] * x + m[7] * y + m[11] * z + m[15] * w ]; }

// MATRIX OBJECT

function Matrix() {
   let mxm = (a, b) => a.map((A,n) => a[n&3]*b[n&12] + a[n&3|4]*b[n&12|1] + a[n&3|8]*b[n&12|2] + a[n&3|12]*b[n&12|3]);
   let C = t => Math.cos(t), S = t => Math.sin(t);
   let mId = () => [ 1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1 ];
   let mPe = (fl, m) => mxm(m, [1,0,0,0, 0,1,0,0, 0,0,1,-1/fl, 0,0,0,1]);
   let mRX = (t, m) => mxm(m, [1,0,0,0, 0,C(t),S(t),0, 0,-S(t),C(t),0, 0,0,0,1]);
   let mRY = (t, m) => mxm(m, [C(t),0,-S(t),0, 0,1,0,0, S(t),0,C(t),0, 0,0,0,1]);
   let mRZ = (t, m) => mxm(m, [C(t),S(t),0,0, -S(t),C(t),0,0, 0,0,1,0, 0,0,0,1]);
   let mSc = (x,y,z, m) => {[x,y,z]=xyz(x,y,z);return mxm(m, [x,0,0,0, 0,y,0,0, 0,0,z,0, 0,0,0,1]);}
   let mMv = (x,y,z, m) => mxm(m, [1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1]);
   let mTp = m => [m[0],m[4],m[8],m[12],m[1],m[5],m[9],m[13],m[2],m[6],m[10],m[14],m[3],m[7],m[11],m[15]];
   let stack = [mId()], top = 0;
   let get = () => stack[top];
   let set = arg => { stack[top] = arg; return this; }

   this.clear = () => { top = 0; return this.identity(); }
   this.copyTo = a => { for (let n = 0 ; n < 16 ; n++) a[n] = stack[top][n]; return this; }
   this.get = () => get().slice();
   this.identity = () => set(mId());
   this.move = (x,y,z) => { [x,y,z] = xyz(x,y,z); return set(mMv(x,y,z, get())); }
   this.perspective = fl => set(mPe(fl, get()));
   this.pop = () => { --top; return this; }
   this.push = () => set(stack[top++].slice());
   this.scale = (x,y,z) => { [x,y,z] = xyz(x,y,z); return set(mSc(x,y,z, get())); }
   this.set = arg => set(arg.slice());
   this.xf = arg => set(mxm(stack[top],arg));
   this.transform = p => mxp(stack[top],p);
   this.transpose = m => set(mTp(m));
   this.turnX = t => set(mRX(t, get()));
   this.turnY = t => set(mRY(t, get()));
   this.turnZ = t => set(mRZ(t, get()));
}

window.M = new Matrix();

///////////////////////////////////////////////////////////////////////////////////////

let renderer = (canvas, width, fl, shader) => {

   // INITIALIZE WEBGL

   canvas.defineShaders = shader => {
      let addshader = (type, src) => {
         let shader = gl.createShader(type);
         gl[type] = shader;
         gl.shaderSource(shader, src);
         gl.compileShader(shader);
         if (! gl.getShaderParameter(shader, gl.COMPILE_STATUS))
            throw "Cannot compile shader:\n\n" + gl.getShaderInfoLog(shader);
         gl.attachShader(gl.program, shader);
         return shader;
      };
      gl.vertexShader = addshader(gl.VERTEX_SHADER  , vertexShader  );
      gl.fragmentShader = addshader(gl.FRAGMENT_SHADER, fragmentShader(shader));
      gl.linkProgram(gl.program);
      if (! gl.getProgramParameter(gl.program, gl.LINK_STATUS))
         throw "Could not link the shader program!";
      gl.detachShader(gl.program, gl.vertexShader);
      gl.detachShader(gl.program, gl.fragmentShader);
      gl.useProgram(gl.program);
   }

   let gl;
   
   let start_gl = (canvas, vertexSize, vertexShader, fragmentShader) => {
      gl = canvas.getContext("webgl");
      gl.program = gl.createProgram();

      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthFunc(gl.LEQUAL);

      canvas.defineShaders(shader);

      let vertexAttribute = (name, size, position) => {
         let attr = gl.getAttribLocation(gl.program, name);
         gl.enableVertexAttribArray(attr);
         gl.vertexAttribPointer(attr, size, gl.FLOAT, false, vertexSize * 4, position * 4);
      }
      vertexAttribute('aPos', 3, 0);
      vertexAttribute('aNor', 3, 3);
      vertexAttribute('aUV' , 2, 6);
   }
   
   // IMPLEMENT SOME 3D SHAPES
   
   let createMesh = (nu, nv, p, X) => {
      if (Array.isArray(nu)) { nv = nu[1]; nu = nu[0]; }
      let mesh = [];
      for (let j = nv-1 ; j >= 0 ; j--) {
         for (let i = 0 ; i <= nu ; i++)
            mesh.push(p(i/nu,(j+1)/nv,X), i/nu,(j+1)/nv, p(i/nu,j/nv,X), i/nu,j/nv);
         mesh.push(p(1,j/nv,X), 1/nu,j/nv, p(0,j/nv,X), 0,j/nv);
      }
      return new Float32Array(mesh.flat());
   }
   let strToTris = s => {
      let t = [], i;
      for (let n = 0 ; n < s.length ; n++)
         if ((i = 'n0p'.indexOf(s.charAt(n))) >= 0)
            t.push((i-1)/2);
         else if ((i = 'N0P'.indexOf(s.charAt(n))) >= 0)
            t.push(i-1);
      return new Float32Array(t);
   }

   let ballMesh = (nu, nv) => createMesh(nu, nv, (u,v) => {
      let theta = 2 * PI * u;
      let phi = PI * (v - .5);
      let x = cos(phi) * cos(theta),
          y = cos(phi) * sin(theta),
          z = sin(phi);
      return [ x,y,z, x,y,z ];
   });
   let cubeMesh = strToTris(`PNP00PPP PPP00PP0 NPP00P00  NPP00P00 NNP00P0P PNP00PPP
                             NPN00N0P PPN00NPP PNN00NP0  PNN00NP0 NNN00N00 NPN00N0P
                             PPNP00PP PPPP00P0 PNPP0000  PNPP0000 PNNP000P PPNP00PP
                             NNPN000P NPPN00PP NPNN00P0  NPNN00P0 NNNN0000 NNPN000P
                             NPP0P0PP PPP0P0P0 PPN0P000  PPN0P000 NPN0P00P NPP0P0PP
                             PNN0N00P PNP0N0PP NNP0N0P0  NNP0N0P0 NNN0N000 PNN0N00P`);
   let squareMesh = (nu, nv, X) => createMesh(nu, nv, (u,v) => {
      switch (X) {
      case 0: let nx = normalize([-1, 2*u-1, 2*v-1]); return nx.concat(nx);
      case 1: let ny = normalize([2*v-1, -1, 2*u-1]); return ny.concat(ny);
      case 2: let nz = normalize([2*u-1, 2*v-1, -1]); return nz.concat(nz);
      case 3: let px = normalize([ 1, 2*u-1, 2*v-1]); return px.concat(px);
      case 4: let py = normalize([2*v-1,  1, 2*u-1]); return py.concat(py);
      case 5: let pz = normalize([2*u-1, 2*v-1,  1]); return pz.concat(pz);
      }
      return [2*u-1,1-2*v,0, 0,0,1];
   });

   let torusMesh = (n, r = .5) => createMesh(n, n, (u,v) => {
      let theta = 2 * PI * u;
      let phi   = 2 * PI * v;

      let x = cos(theta) * (1 + r * cos(phi));
      let y = sin(theta) * (1 + r * cos(phi));
      let z = r * sin(phi);

      let nx = cos(theta) * cos(phi);
      let ny = sin(theta) * cos(phi);
      let nz = sin(phi);

      return [ x,y,z, nx,ny,nz ];
   });
   let tubeMesh = (nu, s) => createMesh(nu, 6, (u,v) => {
      s = s ?? 1;
      let x = cos(2 * PI * u),
          y = sin(2 * PI * u);
      switch (5 * v >> 0) {
      case 0: return [ 0,0,-1, 0,0,-1 ];
      case 1: return [ x,y,-1, 0,0,-1 ];
      case 2: return [ x,y,-1, x,y, 0 ];
      case 3: return [ s*x,s*y, 1, x,y, 0 ];
      case 4: return [ s*x,s*y, 1, 0,0, 1 ];
      case 5: return [ 0,0, 1, 0,0, 1 ];
      }
   });

   let volumeMesh = (f,N,C) => {
      let m = 2;
      let fS = String(f);
      let isAnimated = fS.indexOf('time') > 0;
      let nn = 40000 / N / N >> 0;

      if (isAnimated) {
         N = Math.min(N, 30);
         delete C.fS;
         nn = N-m;
      }

      if (N != C.N || fS != C.fS)
         delete C.I0;

      if (! C.I0) {
         C.V = {};
         C.W = {};
         C.I0 = m;
         C.I1 = Math.min(nn, N-m);
         C.c = [];
         C.isComplete = false;
      }
      else {
         C.I0 = C.I1;
         C.I1 = Math.min(C.I1 + nn, N-m);
      }

      if (fS == C.fS && N == C.N && C.isComplete)
         return C.mesh;

      C.fS = fS;
      C.N = N;
      let H = (i,j,k) => i << 24 | j << 12 | k;
      let F = (i,j,k) => { let h = H(i,j,k); return C.V[h] ?? ( C.V[h] = f(2*(i+.5)/N-1, 2*(j+.5)/N-1, 2*(k+.5)/N-1) ); }
      let G = (i,j,k) => { let h = H(i,j,k); return C.W[h] ?? ( C.W[h] = [ F(i+1,j,k) - F(i,j,k),
                                                                           F(i,j+1,k) - F(i,j,k),
                                                                           F(i,j,k+1) - F(i,j,k) ] ); }
      for (let I = C.I0 ; I < C.I1 ; I += m)
      for (let J = m ; J < N-m ; J += m)
      for (let K = m ; K < N-m ; K += m) {
         let F0 = F(I,J,K);
         loop:
         for (let II = I-m ; II <= I+m ; II++)
         for (let JJ = J-m ; JJ <= J+m ; JJ++)
         for (let KK = K-m ; KK <= K+m ; KK++)
            if (F0 * F(II,JJ,KK) < 0) {
               for (let i = I ; i < I+m ; i++)
               for (let j = J ; j < J+m ; j++)
               for (let k = K ; k < K+m ; k++) {
                  let S = (i,j,k) => Math.sign(F(i,j,k)) < 0 ? 0 : 1;
                  let t = table[ S(i,j  ,k  )      | S(i+1,j  ,k  ) << 1 |
                                 S(i,j+1,k  ) << 2 | S(i+1,j+1,k  ) << 3 |
                                 S(i,j  ,k+1) << 4 | S(i+1,j  ,k+1) << 5 |
                                 S(i,j+1,k+1) << 6 | S(i+1,j+1,k+1) << 7 ];
                  for (let n = 0 ; n < t.length ; n += 2) {
                     let s = d => t[n+1] == d ? .5 : t[n] & 1<<d ? 1 : 0;
                     let u = s(0), v = s(1), w = s(2);
		     let ab = (a,b) => a / (a-b);
		     if (u == .5) u = ab(F(i,j+v,k+w), F(i+1,j+v,k+w));
		     if (v == .5) v = ab(F(i+u,j,k+w), F(i+u,j+1,k+w));
		     if (w == .5) w = ab(F(i+u,j+v,k), F(i+u,j+v,k+1));
                     let g = mix(mix(mix(G(i,j  ,k  ), G(i+1,j  ,k  ), u),
                                     mix(G(i,j+1,k  ), G(i+1,j+1,k  ), u), v),
                                 mix(mix(G(i,j  ,k+1), G(i+1,j  ,k+1), u),
                                     mix(G(i,j+1,k+1), G(i+1,j+1,k+1), u), v), w);
                     C.c.push( 2*(i+u+.5)/N-1, 2*(j+v+.5)/N-1, 2*(k+w+.5)/N-1, g, 0,0 );
                  }
               }
               break loop;
            }
      }
      if (C.I1 == N-m)
         C.isComplete = true;

      return C.mesh = new Float32Array(C.c.flat());
   }

   let Cube    = ()      => { return { type: 0, mesh: cubeMesh }; }
   let Square  = n       => { return { type: 1, mesh: squareMesh(n, n) }; }
   let Torus   = (n,r)   => { return { type: 1, mesh: torusMesh(n,r) }; }
   let Tube    = (n,s)   => { return { type: 1, mesh: tubeMesh(n,s) }; }
   let Volume  = (f,n,c) => { return { type: 0, mesh: volumeMesh(f, n, c) }; }

   let glue = (a,b) => {
      let c = [];
      for (let i = 0 ; i < a.length ; i++) c.push(a[i]);
      for (let i = 0 ; i < vertexSize ; i++) c.push(a[a.length - vertexSize + i]);
      for (let i = 0 ; i < vertexSize ; i++) c.push(b[i]);
      for (let i = 0 ; i < b.length ; i++) c.push(b[i]);
      return c;
   }

   let Ball = n => {
      let mesh = squareMesh(n, n, 0);
      for (let i = 1 ; i < 6 ; i++)
         mesh = glue(mesh, squareMesh(n, n, i));
      return { type: 1, mesh: new Float32Array(mesh) };
   }

   let vertexSize = 8;
   
   // GPU SHADERS
   
   let vertexShader = `
      const int NB = 32; // Maximum number of blobs

      attribute vec3 aPos, aNor;
      attribute vec2 aUV;

      uniform float uAspect;
      uniform mat4 uMatrix, uInvMatrix;
      uniform int uNBlobs;
      uniform mat4 uBI[NB], uBO[NB], uBM[NB], uBN[NB];
      uniform vec3 uBC[NB];

      varying vec3 vAPos, vPos, vNor, vCol;
      varying vec2 vUV;

      float blob(vec4 p) { return 1. - p.x*p.x - p.y*p.y - p.z*p.z; }

      void main() {
         vec4 pos = vec4(aPos, 1.);
         vec4 nor = vec4(aNor, 1.);
         vec4 col = vec4(1.);

         if (uNBlobs > 0) {
            vec4 p = vec4(0.);
            vec4 n = vec4(0.);
            vec4 c = vec4(0.);
            for (int i = 0 ; i < NB ; i++) {
               if (i >= uNBlobs)
                  break;
               float bo = blob(uBO[i] * .5 * pos);
               if (bo > 0.) {
                  float bi = blob(uBI[i] * .5 * pos);
                  float t = bo / (bo - bi);
                  p += t * t * (uBM[i] * pos);
                  n += t * t * (nor * uBN[i]);
		  c += t * t * vec4(uBC[i],1.);
               }
            }
            pos = p / p.w;
            nor = n / n.w;
            col = c / c.w;
	    //col = vec4(1.);
         }

         pos = uMatrix * pos;
         nor = nor * uInvMatrix;

         pos.y *= uAspect;
         vPos = pos.xyz;
         vNor = nor.xyz;
         vCol = col.xyz;
         vAPos = aPos;
         vUV = aUV;
         gl_Position = pos * vec4(1.,1.,-.1,1.);
      }
   `;
   let fragmentShader = shader => `
      precision mediump float;
      vec3  _s(vec3 i) { return cos(5.*(i+5.*cos(5.*(i.yzx+5.*cos(5.*(i.zxy+5.*cos(5.*i))))))); }
      float _t(vec3 i, vec3 u, vec3 a) { return dot(normalize(_s(i + a)), u - a); }
      float noise(vec3 p) {
         vec3 i = floor(p), u = p - i, v = 2.*mix(u*u, u*(2.-u)-.5, step(.5,u));
         return mix(mix(mix(_t(i, u, vec3(0.,0.,0.)), _t(i, u, vec3(1.,0.,0.)), v.x),
                        mix(_t(i, u, vec3(0.,1.,0.)), _t(i, u, vec3(1.,1.,0.)), v.x), v.y),
                    mix(mix(_t(i, u, vec3(0.,0.,1.)), _t(i, u, vec3(1.,0.,1.)), v.x),
                        mix(_t(i, u, vec3(0.,1.,1.)), _t(i, u, vec3(1.,1.,1.)), v.x), v.y), v.z);
      }
      float turbulence(vec3 p) {
         float t = 0., f = 1.;
         for (int i = 0 ; i < 8 ; i++) {
	    t += abs(noise(f * p)) / f;
	    float x = p.x, y = p.y;
	    p.x = .6 * x + .8 * y;
	    p.y = .8 * x - .6 * y;
	    f *= 2.;
         }
	 return t;
      }
      uniform sampler2D uSampler[16];
      uniform vec3 uTint, uLDir, uHColor;
      uniform float uHPower, uOpacity, uTime;
      uniform vec3 uCursor, uBacklight;
      uniform int uTexture;
      uniform float uP[16];
      varying vec3 vAPos, vPos, vNor, vCol;
      varying vec2 vUV;
      void main(void) {

         // THESE ARE THE VARIABLES AVAILABLE TO USER DEFINED SHADERS.

         float P[16];
         for (int n = 0 ; n < 16 ; n++)
            P[n] = uP[n];
         vec3  apos      = vAPos;
         vec3  backlight = uBacklight;
         vec3  diffuse   = vec3(.1);
         vec3  lDir      = uLDir;
         vec3  hColor    = uHColor;
         float hPower    = uHPower;
         vec3  nor       = vNor;
         float opacity   = uOpacity;
         vec3  pos       = vPos;
         vec4  texture   = vec4(1.);
         float time      = uTime;
         vec3  tint      = uTint;
         float x         = uCursor.x,
               y         = uCursor.y,
               z         = uCursor.z;
         for (int i = 0 ; i < 16 ; i++)
            if (uTexture == i)
               texture = texture2D(uSampler[i], vUV);

` + (shader ?? '') + `

         nor = normalize(nor);
         float d = dot(nor, lDir);
         float r = 2. * dot(lDir, nor) * nor.z - lDir.z;
         vec3 color = diffuse + tint * max(0., d) + tint * backlight * .5 * max(0., -d);
         color = vCol * color + .8 * hColor * pow(max(0.,r), hPower);
         color = sqrt(color) * texture.rgb;
         gl_FragColor = vec4(color, opacity * texture.a);
      }
   `;
   
   // DECLARE GL-RELATED VARIABLES AND MATRIX OBJECT
   
   start_gl(canvas, vertexSize, vertexShader, fragmentShader);

   let u = name => gl.getUniformLocation(gl.program, 'u' + name);

   let defineTextureFrom = (index, src) => {
      gl.activeTexture (gl.TEXTURE0 + index);
      gl.bindTexture   (gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D    (gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.texParameteri (gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR_MIPMAP_NEAREST);
      gl.texParameteri (gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_NEAREST);
      gl.generateMipmap(gl.TEXTURE_2D);
   }

   let defineTexture = (index, fileName) => {
      let image = new Image();
      image.onload = function() {
         try {
            defineTextureFrom(index, image);
         }
	 catch (e) { console.log(e); }
      }
      image.src = fileName;
   }
   
   gl.uniform1iv(u('Sampler'), [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]);

   let cg = new Matrix();
   cg.gl = gl;
   cg._textures = [];
   cg.texture = fileName => {
      let n = -1;
      if (fileName) {
         for (n = 0 ; n < cg._textures.length ; n++)
            if (cg._textures[n] == fileName)
               break;
         if (n == cg._textures.length) {
            defineTexture(n, fileName);
            cg._textures[n] = fileName;
         }
      }
      cg._texture = n;
      return cg;
   }
   cg._tint = [1,1,1];
   cg._lDir = normalize([1,1,1]);
   cg._opacity = 1;
   cg._texture = -1;
   cg._cube = Cube();
   cg._tube = Tube(30);
   cg._cone = Tube(30,0);
   cg._torus = Torus(20,.5);
   cg._ball = Ball(8);
   cg._square = Square(4);
   cg._isVolume = false;
   cg.shader = s => {
      if (s != canvas._previous_shader) {
         canvas.defineShaders(s);
         canvas._previous_shader = s;
      }
      return cg;
   }
   cg.color      = (r,g,b) => { cg._tint = xyz(r,g,b); return cg; }
   cg.opacity    = value   => { cg._opacity = value; return cg; }
   cg.ball       = (x,y,z) => { return cg.push().scale(xyz(x,y,z))                  .draw(cg._ball  ).pop(); }
   cg.cube       = (x,y,z) => { return cg.push().scale(xyz(x,y,z))                  .draw(cg._cube  ).pop(); }
   cg.isosurface = (f,n)   => {
      cg._isVolume = true;
      cg.draw(Volume(f,n,cg.volume_cache = cg.volume_cache ?? {}));
      cg._isVolume = false;
      return cg;
   }
   cg.text       = text    => { return cg.draw(Text(text)); }
   cg.square     = (x,y,z) => { return cg.push().scale(xyz(x,y,z))             .draw(cg._square).pop(); }
   cg.tubeX      = (x,y,z) => { return cg.push().scale(xyz(x,y,z)).turnY( PI/2).draw(cg._tube  ).pop(); }
   cg.tubeY      = (x,y,z) => { return cg.push().scale(xyz(x,y,z)).turnX(-PI/2).draw(cg._tube  ).pop(); }
   cg.tubeZ      = (x,y,z) => { return cg.push().scale(xyz(x,y,z))             .draw(cg._tube  ).pop(); }
   cg.torusX     = (x,y,z) => { return cg.push().scale(xyz(x,y,z)).turnY( PI/2).draw(cg._torus ).pop(); }
   cg.torusY     = (x,y,z) => { return cg.push().scale(xyz(x,y,z)).turnX(-PI/2).draw(cg._torus ).pop(); }
   cg.torusZ     = (x,y,z) => { return cg.push().scale(xyz(x,y,z))             .draw(cg._torus ).pop(); }
   cg.coneX      = (x,y,z) => { return cg.push().scale(xyz(x,y,z)).turnY( PI/2).draw(cg._cone  ).pop(); }
   cg.coneY      = (x,y,z) => { return cg.push().scale(xyz(x,y,z)).turnX(-PI/2).draw(cg._cone  ).pop(); }
   cg.coneZ      = (x,y,z) => { return cg.push().scale(xyz(x,y,z))             .draw(cg._cone  ).pop(); }
   cg.draw       = shape => { // DRAW A SINGLE SHAPE TO THE WEBGL CANVAS
      gl.uniform1f       (u('Aspect')   , canvas.width / canvas.height);
      gl.uniform3fv      (u('Backlight'), [1,1,1]);
      gl.uniform3fv      (u('LDir')     , cg._lDir);
      gl.uniform3fv      (u('HColor')   , [1,1,1]);
      gl.uniform1f       (u('HPower')   , 20);
      gl.uniform1i       (u('NBlobs')   , cg._isVolume ? cg.nBlobs : 0);
      if (cg.nBlobs > 0) {
         gl.uniformMatrix4fv(u('BI'), false, cg.BI.flat());
         gl.uniformMatrix4fv(u('BO'), false, cg.BO.flat());
         gl.uniformMatrix4fv(u('BM'), false, cg.BM.flat());
         gl.uniformMatrix4fv(u('BN'), false, cg.BN.flat());
         gl.uniform3fv(u('BC'), cg.BC.flat());
      }
      gl.uniform1f       (u('Opacity')  , cg._opacity);
      gl.uniform1fv      (u('P')        , cg.P);
      gl.uniform1i       (u('Texture')  , shape.text ? 15 : cg._texture);
      gl.uniform1f       (u('Time')     , time);
      gl.uniform3fv      (u('Tint')     , cg._tint);
      gl.uniform3fv      (u('Cursor')   , [ 2*cg.mouseX/cg.width-1, 1-2*cg.mouseY/cg.height, cg.mousePressed?1:0 ]);
      gl.uniformMatrix4fv(u('InvMatrix'), false, matrixInverse(cg.get()));
      gl.uniformMatrix4fv(u('Matrix')   , false, cg.get());
      gl.bufferData(gl.ARRAY_BUFFER, shape.mesh, gl.STATIC_DRAW);
      gl.drawArrays(shape.type ? gl.TRIANGLE_STRIP : gl.TRIANGLES, 0, shape.mesh.length / vertexSize);
      return cg;
   }

   cg.P = [ 0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0 ];

   cg.nBlobs = 0;
   cg.BI = [];
   cg.BO = [];
   cg.BM = [];
   cg.BN = [];
   cg.BC = [];

   cg.blobsClear = () => {
      delete cg.volume_cache;
      cg.nBlobs = 0;
      return cg;
   }
   cg.blobsColors = colors => {
      cg.BC = colors;
      return cg;
   }
   cg.blobsAnimate = (M, r=.5) => {
      if (cg.nBlobs == 0) {
         cg.nBlobs = M.length;
         for (let n = 0 ; n < M.length ; n++) {
            cg.BI[n] = matrixInverse(M[n]);
            cg.BO[n] = matrixInverse(growBlob(M[n], r));
            cg.BC[n] = cg.BC[n] ?? [1,1,1];
         }
      }
      let mxm = (a, b) => a.map((A,n) => a[n&3]*b[n&12] + a[n&3|4]*b[n&12|1] + a[n&3|8]*b[n&12|2] + a[n&3|12]*b[n&12|3]);
      for (let n = 0 ; n < M.length ; n++) {
         cg.BM[n] = mxm(M[n], cg.BI[n]);
         cg.BN[n] = matrixInverse(M[n]).slice(0,12).concat(0,0,0,1);
      }
      return cg;
   }
   cg.blobs = (x,y,z) => {
      let S = p => 1 - p[0]*p[0] - p[1]*p[1] - p[2]*p[2];
      let p = [x,y,z];
      let t = -1;
      for (let n = 0 ; n < cg.nBlobs ; n++) {
         let bo = S(mxp(cg.BO[n], p));
         if (bo > 0) {
            let bi = S(mxp(cg.BI[n], p));
            let b = bo / (bo - bi);
            t += b * b;
         }
      }
      return t;
   }

   canvas.cg = cg;
}

let growBlob = (I, r) => {
   let O = I.slice();
   for (let i = 0 ; i < 12 ; i += 4) {
      let X = I.slice(i,i+3);
      [O[i],O[i+1],O[i+2]] = resize(X, 1 + r / norm(X));
   }
   return O;
}

let copyMouseState = (src, dst) => {
   dst.width        = src.width;
   dst.height       = src.height;
   dst.mouseX       = src.mouseX;
   dst.mouseY       = src.mouseY;
   dst.mousePressed = src.mousePressed;
   dst.x            = 2 * src.mouseX / src.width - 1;
   dst.y            = (src.height - 2 * src.mouseY) / src.width;

   if (dst.dx === undefined)
      dst.dx = dst.dy = 0;
   if (dst.mousePressed) {
      dst.dy += dst.x - src._x0;
      dst.dx -= dst.y - src._y0;
   }
   src._x0 = dst.x;
   src._y0 = dst.y;
}

let copyEventHandlers = (src, dst) => {
   dst.mouseDown  = src.mouseDown;
   dst.mouseDrag  = src.mouseDrag;
   dst.mouseLeave = src.mouseLeave;
   dst.mouseMove  = src.mouseMove;
   dst.mouseUp    = src.mouseUp  ;
   dst.keyDown    = src.keyDown  ;
   dst.keyUp      = src.keyUp    ;
}

let timePerFrame = 1/30;

let renderStart = (canvas, shader) => {
   renderer(canvas, canvas.width, 5, shader);
   let renderFrame = () => {
      requestAnimationFrame(renderFrame);

      let r = canvas.getBoundingClientRect();
      if (r.top > screen.height || r.bottom < 0)
         return;

      let cg = canvas.cg;
      cg.clear().perspective(5);

      copyMouseState(canvas, cg);

      let time = Date.now() / 1000 - _startTime;
      if (cg.time)
         timePerFrame = .5 * timePerFrame + .5 * (time - cg.time);
      cg.time = time;

      canvas.render(cg);
      copyEventHandlers(cg, canvas);
   }
   renderFrame();
}

