const TAU=2*Math.PI;
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const normalize=a=>{const d=Math.hypot(...a)||1;return a.map(v=>v/d);};
export function buildFlower(phase, petals) {
    const points = [], faces = [], nu = 576, nv = 24;
    // A finite polar Fourier surface. The angular coordinate twists with radius.
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = TAU * i / nu, v = j / nv;
      const r = v * (3 + Math.cos(petals*u + phase) + .3*Math.cos(3*petals*u - phase));
      const angle = u + .65*v;
      const y = 1.2*(1-v)**2 + .8*v*v*Math.sin(petals*u + phase) - .3;
      points.push([r*Math.cos(angle), y, r*Math.sin(angle), i/nu]);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = j*(nu+1)+i, b = a+1, c = a+nu+1, d = c+1;
      if (j) faces.push([a, c, b]);
      faces.push([b, c, d]);
    }
    return {points, faces, bound: 4.5, cyclic: true};
  }

export function buildWaves(phase, count, span=1) {
    const extent=4.1*span;const resolution=Math.max(112,32*Math.ceil((16*2*extent*3.2/(2*Math.PI))/32));const points = [], faces = [];
    const directions = Array.from({length: count}, (_, j) => {const a = TAU*j/count; return [Math.cos(a), Math.sin(a), .7*Math.sin(3*a)];});
    // Equal-frequency plane waves: H_tt = (H_xx + H_zz) / k^2 for t = phase.
    // Each amplitude is 1/count, so the unscaled sum stays inside [-1, 1].
    for (let j = 0; j <= resolution; j++) for (let i = 0; i <= resolution; i++) {
      const x = (i/resolution*2-1)*extent, z = (j/resolution*2-1)*extent;
      const h = directions.reduce((sum, [dx, dz, delta]) => sum + Math.cos(3.2*(x*dx+z*dz)-phase+delta), 0)/count;
      points.push([x, 2.5*h, z, (h+1)/2]);
    }
    for (let j = 0; j < resolution; j++) for (let i = 0; i < resolution; i++) {
      const a = j*(resolution+1)+i, b = a+1, c = a+resolution+1;
      faces.push([a, c, b], [b, c, c+1]);
    }
    return {points, faces, bound: 5.9, cyclic: false};
  }

export function buildLabyrinth(phase, level) {
    const points = [], faces = [], n = 25, size = n+1, grid = [], values = [];
    // A trigonometric level set, not a claim of an exact minimal surface.
    const field = (x, y, z) => Math.sin(x)*Math.cos(y)+Math.sin(y)*Math.cos(z)+Math.sin(z)*Math.cos(x);
    const index = (i, j, k) => (k*size+j)*size+i;
    for (let k = 0; k <= n; k++) for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
      const p = [i, j, k].map(v => (v/n*2-1)*Math.PI);
      grid.push(p); values.push(field(p[0]+phase, p[1]+phase*.5, p[2]-phase*.3)-level);
    }
    const tetrahedra = [[0,1,2,6],[0,2,3,6],[0,3,7,6],[0,7,4,6],[0,4,5,6],[0,5,1,6]];
    const edges = [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
    for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const cube = [index(i,j,k),index(i+1,j,k),index(i+1,j+1,k),index(i,j+1,k),index(i,j,k+1),index(i+1,j,k+1),index(i+1,j+1,k+1),index(i,j+1,k+1)];
      for (const tetra of tetrahedra) {
        const ids = tetra.map(t => cube[t]), polygon = [];
        for (const [a, b] of edges) {
          const va = values[ids[a]], vb = values[ids[b]];
          if ((va < 0) !== (vb < 0)) polygon.push(lerp(grid[ids[a]],grid[ids[b]],va/(va-vb)));
        }
        if (polygon.length < 3) continue;
        const center = [0,1,2].map(axis => polygon.reduce((s, p) => s+p[axis],0)/polygon.length);
        const [x,y,z] = [center[0]+phase,center[1]+phase*.5,center[2]-phase*.3];
        const normal = normalize([Math.cos(x)*Math.cos(y)-Math.sin(z)*Math.sin(x), Math.cos(y)*Math.cos(z)-Math.sin(x)*Math.sin(y), Math.cos(z)*Math.cos(x)-Math.sin(y)*Math.sin(z)]);
        const tangent = normalize(sub(polygon[0],center)), other = cross(normal,tangent);
        polygon.sort((a,b) => Math.atan2(dot(sub(a,center),other),dot(sub(a,center),tangent))-Math.atan2(dot(sub(b,center),other),dot(sub(b,center),tangent)));
        const start = points.length;
        for (const p of polygon) points.push([...p,(p[1]/Math.PI+1)/2]);
        for (let t = 1; t < polygon.length-1; t++) faces.push([start,start+t,start+t+1]);
      }
    }
    return {points, faces, bound: 5.45, cyclic: false};
  }

