// Mouth display mesh only. Use the built editor's actual Three.js buffers without a GPU.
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
  section('const smooth53=', 'function fusedArch('),
  section('let earFrame4=', 'function draw()'),
  section('let sampleView=', 'function disposeGroup()'),
  section('const lipExamples4=', 'const groupFace4='),
  'return {empty, mouthPresets, lipExamples4, lipSkin5, spec, field, lipRing, lipRoll, relief, pos, base, body, q, updateMesh};'
].join('\n;\n');
const {empty, mouthPresets, lipExamples4, lipSkin5: skin, spec, field, lipRing, lipRoll, relief, pos, base, body, q, updateMesh} =
  new Function('self', source)(globalThis);
const {W, H, U, V, C, N, geo} = skin;
assert.equal(base.length / 3, 77540, 'unexpected P5 master');
assert.equal(mouthPresets.length, 6);
assert.equal(lipExamples4.length, 3);
const original = [base, body, q].map(a => a.slice());

function check(s, full = true) {
  updateMesh(s);
  const before = pos.slice();
  skin.refresh(s, 0);
  assert.deepEqual(pos, before, 'preview modified the sculpt');
  const p = geo.attributes.position.array, f = geo.index.array;
  const n = geo.attributes.normal.array, well = skin.well;
  assert.equal(!!well, !!s.mouth[1]);
  const count = geo.drawRange.count;
  assert(count > 0 && count <= f.length && count % 3 === 0);
  assert(p.subarray(0, skin.used * 3).every(Number.isFinite));
  assert(geo.attributes.normal.array.subarray(0, skin.used * 3).every(Number.isFinite));

  // The dish now shares vertices with the rim. Only the exact perimeter
  // of the patch may be open. Skip the large edge set in the stress sweep.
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
    const nx = v*z-w*y, ny = w*x-u*z, nz = u*y-v*x;
    assert(Math.hypot(nx,ny,nz) > 0, 'degenerate triangle');
    if (well && Math.max(a,b,c) >= N) {
      if (Math.max(a,b,c) < well.start + well.steps || Math.min(a,b,c) >= well.flange)
        assert(ny < 0, 'fold in the face strip or cup');
      const sum = j => n[3*a+j]+n[3*b+j]+n[3*c+j];
      assert(nx*sum(0)+ny*sum(1)+nz*sum(2)>0, 'flipped inner wall');
    }
    if (full) { edge(a,b); edge(b,c); edge(c,a); }
  }
  if (well) {
    const {start, steps, throat, flange, center} = well;
    const m = spec(s), F = field(s);
    const near = (a,b) => assert(Math.abs(a-b) < .00002, 'mouth profile mismatch');
    for (const [row, offset, depth] of [[start,lipRoll(m)[0][0]], [throat,0,2.95], [flange,2.1,5.5]]) {
      lipRing(m,offset,steps).forEach(([x,t],j) => {
        const k = 3*(row+j);
        near(p[k],x); near(-p[k+2],t);
        if (depth) near(p[k+1],F(x,t)+depth);
      });
    }
    near(p[3*center],0); near(-p[3*center+2],m.cy);
    near(p[3*center+1],F(0,m.cy)+m.depth-relief(m,0,m.cy,s.oral));
  }
  if (!full) return;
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
  assert.equal(edges.size,0,'unmatched inner edge');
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
// Change only the depth or tongue. Both must invalidate the cached dish.
const open = empty();
open.mouth.splice(0,5,...mouthPresets[3].slice(1));
check(open);
open.mouth[5] = 20; check(open);
open.oral = 1; check(open);
open.dent.splice(4,2,100,100); check(open);

if (process.argv.includes('--stress')) {
  // Include near-vertex clips, wide shallow openings and deformed faces.
  let seed = 32;
  const rand = n => Math.floor((seed=seed*16807%2147483647)/2147483647*n);
  const value = () => rand(2) ? (rand(2)?100:-100) : rand(201)-100;
  for (let i=0; i<512; i++) {
    const s=empty();
    s.mouth.splice(0,6,value(),[18,100,rand(83)+18][rand(3)],value(),value(),value(),rand(2)?11:20);
    for (const k of ['face','lip4','nose4','contour','dent']) s[k]=s[k].map(value);
    s.oral=rand(5);
    try { check(s,false); } catch (error) { console.error('stress sample',i); throw error; }
  }
  console.log('512 mixed open-mouth profiles and face orientations OK');
}
assert.deepEqual([base,body,q], original, 'master changed');
console.log('Mouth preview OK:', cases.length, 'shapes + 4 cache cases,', 4*W+2*H, 'seam vertices per case');
