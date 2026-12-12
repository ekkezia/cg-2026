// --- 1. CORE 3D PRIMITIVES ---
let ball = (x, y, z, cx, cy, cz, r) => {
   let dx = x - cx, dy = y - cy, dz = z - cz;
   return r*r - (dx*dx + dy*dy + dz*dz);
};

let stem = (x, y, z, x1, y1, z1, x2, y2, z2, r) => {
   let vx = x2 - x1, vy = y2 - y1, vz = z2 - z1;
   let wx = x - x1,  wy = y - y1,  wz = z - z1;
   let t = Math.max(0, Math.min(1, (wx*vx + wy*vy + wz*vz) / (vx*vx + vy*vy + vz*vz)));
   let px = x1 + t*vx, py = y1 + t*vy, pz = z1 + t*vz;
   return r*r - ((x - px)*(x - px) + (y - py)*(y - py) + (z - pz)*(z - pz)); 
   //+ noise(8*x,8*y,8*z)/10;
};

let bowl = (x, y, z, cx, cy, rx, ry, r) => {
   let dx = (x - cx) / rx, dy = (y - cy) / ry;
   let d = Math.sqrt(dx*dx + dy*dy) - 1.0;
   return r*r - (d*d*0.16 + z*z) ;
   //+ noise(8*x,8*y,8*z)/10;
};

// --- 2. COMPLETE A-Z ALPHABET ---
let r = 0.12; // Global stroke thickness

let letters = {
   A: (x,y,z) => Math.max(
      stem(x,y,z, -0.35,-0.5,0,  0.00, 0.5,0, r),
      stem(x,y,z,  0.35,-0.5,0,  0.00, 0.5,0, r),
      stem(x,y,z, -0.20,-0.1,0,  0.20,-0.1,0, r * 0.85)
   ),
   B: (x,y,z) => Math.max(
      stem(x,y,z, -0.25,-0.5,0, -0.25, 0.5,0, r),
      bowl(x,y,z, -0.05, 0.25, 0.34, 0.25, r),
      bowl(x,y,z, -0.02,-0.25, 0.38, 0.25, r)
   ),
   C: (x,y,z) => Math.min(
      bowl(x,y,z, 0.05, 0.0, 0.42, 0.50, r),
      -(x - 0.22)
   ),
   D: (x,y,z) => Math.max(
      stem(x,y,z, -0.25,-0.5,0, -0.25, 0.5,0, r),
      bowl(x,y,z, -0.10, 0.0, 0.48, 0.50, r)
   ),
   E: (x,y,z) => Math.max(
      stem(x,y,z, -0.28,-0.5,0, -0.28, 0.5,0, r),
      stem(x,y,z, -0.28, 0.5,0,  0.30, 0.5,0, r),
      stem(x,y,z, -0.28, 0.0,0,  0.20, 0.0,0, r * 0.9),
      stem(x,y,z, -0.28,-0.5,0,  0.30,-0.5,0, r)
   ),
   F: (x,y,z) => Math.max(
      stem(x,y,z, -0.28,-0.5,0, -0.28, 0.5,0, r),
      stem(x,y,z, -0.28, 0.5,0,  0.30, 0.5,0, r),
      stem(x,y,z, -0.28, 0.02,0, 0.20, 0.02,0, r * 0.9)
   ),
   G: (x,y,z) => Math.max(
      Math.min(bowl(x,y,z, 0.02, 0.0, 0.44, 0.50, r), -(x - 0.24)),
      stem(x,y,z,  0.05,-0.05,0,  0.35,-0.05,0, r * 0.9),
      stem(x,y,z,  0.35,-0.05,0,  0.35,-0.45,0, r * 0.9)
   ),
   H: (x,y,z) => Math.max(
      stem(x,y,z, -0.30,-0.5,0, -0.30, 0.5,0, r),
      stem(x,y,z,  0.30,-0.5,0,  0.30, 0.5,0, r),
      stem(x,y,z, -0.30, 0.0,0,  0.30, 0.0,0, r * 0.9)
   ),
   I: (x,y,z) => Math.max(
      stem(x,y,z,  0.00,-0.5,0,  0.00, 0.5,0, r),
      stem(x,y,z, -0.22, 0.5,0,  0.22, 0.5,0, r * 0.9),
      stem(x,y,z, -0.22,-0.5,0,  0.22,-0.5,0, r * 0.9)
   ),
   J: (x,y,z) => Math.max(
      stem(x,y,z,  0.18,-0.20,0,  0.18, 0.50,0, r),
      stem(x,y,z, -0.05, 0.50,0,  0.32, 0.50,0, r * 0.9),
      Math.min(bowl(x,y,z, -0.04,-0.20, 0.22, 0.30, r), y + 0.18)
   ),
   K: (x,y,z) => Math.max(
      stem(x,y,z, -0.28,-0.5,0, -0.28, 0.5,0, r),
      stem(x,y,z, -0.24, 0.0,0,  0.32, 0.5,0, r),
      stem(x,y,z, -0.10, 0.12,0, 0.34,-0.5,0, r)
   ),
   L: (x,y,z) => Math.max(
      stem(x,y,z, -0.28,-0.5,0, -0.28, 0.5,0, r),
      stem(x,y,z, -0.28,-0.5,0,  0.30,-0.5,0, r)
   ),
   M: (x,y,z) => Math.max(
      stem(x,y,z, -0.38,-0.5,0, -0.38, 0.5,0, r),
      stem(x,y,z, -0.38, 0.5,0,  0.00,-0.15,0, r * 0.9),
      stem(x,y,z,  0.00,-0.15,0, 0.38, 0.5,0, r * 0.9),
      stem(x,y,z,  0.38,-0.5,0,  0.38, 0.5,0, r)
   ),
   N: (x,y,z) => Math.max(
      stem(x,y,z, -0.32,-0.5,0, -0.32, 0.5,0, r),
      stem(x,y,z, -0.32, 0.5,0,  0.32,-0.5,0, r),
      stem(x,y,z,  0.32,-0.5,0,  0.32, 0.5,0, r)
   ),
   O: (x,y,z) => bowl(x,y,z, 0.0, 0.0, 0.42, 0.50, r),
   P: (x,y,z) => Math.max(
      stem(x,y,z, -0.25,-0.5,0, -0.25, 0.5,0, r),
      bowl(x,y,z, -0.05, 0.22, 0.36, 0.28, r)
   ),
   Q: (x,y,z) => Math.max(
      bowl(x,y,z, 0.0, 0.04, 0.42, 0.46, r),
      stem(x,y,z, 0.12,-0.18,0, 0.42,-0.52,0, r)
   ),
   R: (x,y,z) => Math.max(
      stem(x,y,z, -0.25,-0.5,0, -0.25, 0.5,0, r),
      bowl(x,y,z, -0.05, 0.23, 0.36, 0.27, r),
      stem(x,y,z, -0.02,-0.02,0, 0.34,-0.5,0, r)
   ),
   S: (x,y,z) => Math.max(
      Math.min(bowl(x,y,z,  0.02, 0.24, 0.30, 0.26, r), Math.max(-(x - 0.05), y - 0.22)),
      Math.min(bowl(x,y,z, -0.02,-0.24, 0.32, 0.26, r), Math.max(x + 0.05, -(y + 0.22))),
      stem(x,y,z, -0.22, 0.12,0, 0.22,-0.12,0, r)
   ),
   T: (x,y,z) => Math.max(
      stem(x,y,z,  0.00,-0.5,0,  0.00, 0.5,0, r),
      stem(x,y,z, -0.36, 0.5,0,  0.36, 0.5,0, r)
   ),
   U: (x,y,z) => Math.max(
      stem(x,y,z, -0.30,-0.15,0, -0.30, 0.5,0, r),
      stem(x,y,z,  0.30,-0.15,0,  0.30, 0.5,0, r),
      Math.min(bowl(x,y,z, 0.0,-0.15, 0.30, 0.35, r), -(y + 0.12))
   ),
   V: (x,y,z) => Math.max(
      stem(x,y,z, -0.35, 0.5,0,  0.00,-0.5,0, r),
      stem(x,y,z,  0.35, 0.5,0,  0.00,-0.5,0, r)
   ),
   W: (x,y,z) => Math.max(
      stem(x,y,z, -0.42, 0.5,0, -0.22,-0.5,0, r),
      stem(x,y,z, -0.22,-0.5,0, 0.00, 0.15,0, r * 0.9),
      stem(x,y,z,  0.00, 0.15,0, 0.22,-0.5,0, r * 0.9),
      stem(x,y,z,  0.22,-0.5,0,  0.42, 0.5,0, r)
   ),
   X: (x,y,z) => Math.max(
      stem(x,y,z, -0.34,-0.5,0,  0.34, 0.5,0, r),
      stem(x,y,z, -0.34, 0.5,0,  0.34,-0.5,0, r)
   ),
   Y: (x,y,z) => Math.max(
      stem(x,y,z, -0.34, 0.5,0,  0.00, 0.02,0, r),
      stem(x,y,z,  0.34, 0.5,0,  0.00, 0.02,0, r),
      stem(x,y,z,  0.00,-0.5,0,  0.00, 0.02,0, r)
   ),
   Z: (x,y,z) => Math.max(
      stem(x,y,z, -0.32, 0.5,0,  0.32, 0.5,0, r),
      stem(x,y,z,  0.32, 0.5,0, -0.32,-0.5,0, r),
      stem(x,y,z, -0.32,-0.5,0,  0.32,-0.5,0, r)
   )
};

// --- 3. USE ANY LETTER (OR SPELL A WORD) ---
let f = (x, y, z) => letters.B(x, y, z) + noise(8*x, 8*y, 8*z) / 25;