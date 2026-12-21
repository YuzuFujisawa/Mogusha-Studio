// P5 display mesh only. Use the built editor's actual Three.js buffers without a GPU.
import assert from 'node:assert/strict';
import {block, read, span} from '../ashe3018-model.mjs';

const page = read('../Mogusha.html');
const app = block(page, 'studio-app');
const section = (from, to) => span(app, from, to);
const source = [
  ...['studio-three', 'studio-compress', 'studio-model-data'].map(id => block(page, id)),
  'const T = THREE, scene = new T.Scene(); let split = false, lastMesh = "";',
  section('const dec=', 'globalThis.studioBoot'),
  section('const attr=new T.BufferAttribute(pos', 'scene.add(cam)'),
  section('const clamp=', 'function clean('),
  section('const mouthPresets=', '// Connected height fields'),
  section('const smooth53=', 'function crown53('),
  section('let earFrame4=', 'function draw()'),
  section('let sampleView=', 'function disposeGroup()'),
  section('const lipExamples4=', 'const groupFace4='),
  'return {empty, mouthPresets, lipExamples4, lipSkin5, pos, base, body, q, updateMesh};'
].join('\n;\n');
const {empty, mouthPresets, lipExamples4, lipSkin5: skin, pos, base, body, q, updateMesh} =
  new Function('self', source)(globalThis);
const {W, H, U, V, C, N, geo} = skin;
assert.equal(base.length / 3, 77540, 'unexpected P5 master');
assert.equal(mouthPresets.length, 6);
assert.equal(lipExamples4.length, 3);
const original = [base, body, q].map(a => a.slice());

function check(s) {
  updateMesh(s);
  const before = pos.slice();
  skin.refresh(s, 0);
  assert.deepEqual(pos, before, 'preview modified the sculpt');
  const p = geo.attributes.position.array, f = geo.index.array;
  const count = geo.drawRange.count;
  assert(count > 0 && count <= f.length && count % 3 === 0);
  assert(p.subarray(0, skin.used * 3).every(Number.isFinite));
  assert(geo.attributes.normal.array.subarray(0, skin.used * 3).every(Number.isFinite));

  // Cancel opposite edges. The only boundaries allowed are the exact patch
  // perimeter and, for open mouths, one loop at the end of the rolled rim.
  const edges = new Set(), stride = skin.used;
  function edge(a, b) {
    const key = a * stride + b;
    assert(!edges.has(key), 'repeated directed edge');
    edges.add(key);
  }
  for (let i = 0; i < count; i += 3) {
    const a = f[i], b = f[i+1], c = f[i+2];
    assert(Math.max(a,b,c) < stride, 'invalid vertex index');
    const u = p[3*b]-p[3*a], v = p[3*b+1]-p[3*a+1], w = p[3*b+2]-p[3*a+2];
    const x = p[3*c]-p[3*a], y = p[3*c+1]-p[3*a+1], z = p[3*c+2]-p[3*a+2];
    assert(Math.hypot(v*z-w*y, w*x-u*z, u*y-v*x) > 0, 'degenerate triangle');
    edge(a,b); edge(b,c); edge(c,a);
  }
  for (const key of edges) {
    const reverse = (key % stride) * stride + Math.floor(key / stride);
    if (edges.delete(reverse)) edges.delete(key);
  }
  const perimeter = [];
  function seam(x,y) {
    const k = y*V*C + x*U, master = skin.id(x-W,y);
    for (let j = 0; j < 3; ++j) assert.equal(p[3*k+j], pos[3*master+j], 'seam gap');
    perimeter.push(k);
  }
  for (let y = 0; y < H; ++y) seam(0,y);
  for (let x = 0; x < 2*W; ++x) seam(x,H);
  for (let y = H; y > 0; --y) seam(2*W,y);
  for (let x = 2*W; x > 0; --x) seam(x,0);
  perimeter.forEach((a,i) => {
    const b = perimeter[(i+1) % perimeter.length];
    assert(edges.delete(a * stride + b), 'missing outer seam edge');
  });
  if (!s.mouth[1]) return assert.equal(edges.size, 0, 'hole in closed lip');
  const rim = new Map();
  for (const key of edges) {
    const a = Math.floor(key/stride), b = key % stride;
    assert(a >= N && b >= N && !rim.has(a), 'gap or fork in rim');
    rim.set(a,b);
  }
  assert(rim.size > 2, 'missing aperture');
  const start = rim.keys().next().value;
  let at = start;
  do {
    const next = rim.get(at);
    assert(rim.delete(at), 'broken rim');
    at = next;
  } while (at !== start);
  assert.equal(rim.size, 0, 'extra open loop');
}

const cases = mouthPresets.map(([name,...m]) => [name, m, [0,0,0]]);
for (const [name,m,lip] of lipExamples4) {
  cases.push([name,m,lip], [name+' open',[m[0],32,...m.slice(2)],lip]);
}
for (const x of [-100,100]) for (const y of [-100,100]) for (const open of [0,18,100]) {
  cases.push(['limit '+[x,y,open], [x,open,y,x,-y], [y,-x,x], [x,y,-x,-y]]);
}
for (const [name,m,lip,face] of cases) {
  const state = empty();
  state.mouth.splice(0,5,...m);
  state.lip4 = lip.slice();
  if (face) state.face = face;
  try { check(state); } catch (error) { console.error(name); throw error; }
}
assert.deepEqual([base,body,q], original, 'master changed');
console.log('P5 mouth preview OK:', cases.length, 'cases,', 4*W+2*H, 'seam vertices per case');
