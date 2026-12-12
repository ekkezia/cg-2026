   let volumeMesh = (f,N,cache) => {
      if (cache && cache.mesh)
         return cache.mesh;

      let V = {}, W = {}, C = [];
      let H = (i,j,k) => i << 24 | j << 12 | k;
      let F = (i,j,k) => { let h = H(i,j,k); return V[h] ?? ( V[h] = f(2 * i/N - 1,
                                                                       2 * j/N - 1,
								       2 * k/N - 1) ); }
      let G = (i,j,k) => { let h=H(i,j,k); return W[h] ?? ( W[h] = [ F(i+1,j,k) - F(i,j,k),
                                                                     F(i,j+1,k) - F(i,j,k),
                                                                     F(i,j,k+1) - F(i,j,k) ] ); }
      let ab = (a,b) => a / (a-b);
      for (let i = 0 ; i < N ; i++)
      for (let j = 0 ; j < N ; j++)
      for (let k = 0 ; k < N ; k++) {
         let S = (i,j,k) => Math.sign(F(i,j,k)) < 0 ? 0 : 1;
         let t = table[ S(i,j  ,k  )      | S(i+1,j  ,k  ) << 1 |
                        S(i,j+1,k  ) << 2 | S(i+1,j+1,k  ) << 3 |
                        S(i,j  ,k+1) << 4 | S(i+1,j  ,k+1) << 5 |
                        S(i,j+1,k+1) << 6 | S(i+1,j+1,k+1) << 7 ]; // t returns array of the triangles formed according to the marching cube table
                        // t[corner,axis,corner,axis,...]
         for (let n = 0 ; n < t.length ; n += 2) {
            // t[n+1] refers to the axis
            let s = d => t[n+1] == d ? .5 : t[n] & 1<<d ? 1 : 0;
            let u = s(0), v = s(1), w = s(2);
            u = u == .5 ? ab(F(i  ,j+v,k+w), F(i+1,j+v,k+w)) : u;
            v = v == .5 ? ab(F(i+u,j  ,k+w), F(i+u,j+1,k+w)) : v;
            w = w == .5 ? ab(F(i+u,j+v,k  ), F(i+u,j+v,k+1)) : w;
            C.push( 2*(i+u+.5)/N-1, 2*(j+v+.5)/N-1, 2*(k+w+.5)/N-1,
                    mix(mix(mix(G(i,j  ,k  ),G(i+1,j  ,k  ),u),
                            mix(G(i,j+1,k  ),G(i+1,j+1,k  ),u),v),
                        mix(mix(G(i,j  ,k+1),G(i+1,j  ,k+1),u),
                            mix(G(i,j+1,k+1),G(i+1,j+1,k+1),u),v),w), 0,0 );
         }
      }
      let mesh = new Float32Array(C.flat());
      return cache ? cache.mesh = mesh : mesh;
   }

