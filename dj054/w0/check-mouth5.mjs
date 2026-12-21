// Mouth display mesh only. Use the built editor's actual Three.js buffers without a GPU.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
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
  section('const mouthPresets=', '// Highlight only contact'),
  section('const smooth53=', 'function fusedArch('),
  section('let earFrame4=', 'function draw()'),
  section('let sampleView=', 'function syncOral('),
  section('function previewTeeth(', 'let bank53='),
  'const $ = id => ({checked:id==="printQA-chin"});',
  section('const lipExamples4=', 'const groupFace4='),
  `return {empty, mouthPresets, lipExamples4, lipSkin5, spec, field, lipRing, lipRoll, relief,
    previewArch, showWell, oralGroup, disposeGroup, pos, base, body, q, updateMesh};`
].join('\n;\n');
const {empty, mouthPresets, lipExamples4, lipSkin5: skin, spec, field, lipRing, lipRoll, relief,
    previewArch, showWell, oralGroup, disposeGroup, pos, base, body, q, updateMesh} =
  new Function('self', source)(globalThis);
const {W, H, U, V, C, N, geo} = skin;
assert.equal(base.length / 3, 77540, 'unexpected P5 master');
assert.equal(mouthPresets.length, 6);
assert.equal(lipExamples4.length, 3);
const original = [base, body, q].map(a => a.slice());
const stress = process.argv.includes('--stress');
function sampler(seed) {
  const rand = n => Math.floor((seed=seed*16807%2147483647)/2147483647*n);
  const value = () => rand(2) ? (rand(2)?100:-100) : rand(201)-100;
  return {rand,value};
}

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
    if (!well) assert(ny<0,'fold in the closed lip');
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
  if (!well) {
    let displacement = 0;
    for (let i=0; i<3*N; i+=3) {
      assert.equal(p[i],skin.points[i]);
      assert.equal(p[i+2],skin.points[i+2]);
      displacement = Math.max(displacement,Math.abs(p[i+1]-skin.points[i+1]));
    }
    assert(displacement>.1, 'missing closed lip relief');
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

// Pass actual display buffers to the optional Blender test. This never
// invokes the fabrication worker, exports files or changes the active scene.
const bvh = process.argv.includes('--blender') ? [] : null;
function checkArch(s) {
  updateMesh(s);
  skin.refresh(s,0);
  const arch = previewArch(s), v = arch.v.slice(), f = arch.f.slice();
  showWell(s,spec(s));
  assert.equal(oralGroup.children.length,1);
  const g = oralGroup.children[0].geometry;
  assert.deepEqual(arch.v,v);
  assert.deepEqual(arch.f,f);
  assert(g.attributes.normal.array.every(Number.isFinite));
  if (s.oral===4) {
    const p = g.attributes.position.array, t = g.index.array;
    assert.equal(t.length,f.length);
    for (let i=0; i<f.length; ++i) for (let j=0; j<3; ++j)
      assert.equal(p[3*t[i]+j],v[3*f[i]+j],'preview changed the tooth surface');
    const colors = g.attributes.color.array;
    assert(colors.every(x=>x>0 && x<=1) && colors.some(x=>x<.5));
    if (bvh) {
      const face = geo.attributes.position.array.subarray(0,skin.used*3);
      const triangles = geo.index.array.subarray(0,geo.drawRange.count);
      const header = new Uint32Array([face.length,triangles.length,p.length,t.length,N,skin.well.flange]);
      for (const a of [header,face,triangles,p,t])
        bvh.push(Buffer.from(a.slice().buffer));
    }
  } else {
    // The original fang path uses non-indexed triangles.
    assert.equal(g.index,null);
    assert.equal(g.attributes.position.count,f.length);
  }
  disposeGroup();
}
for (const oral of [2,3]) {
  const s = empty();
  s.oral = oral;
  s.mouth.splice(0,5,...mouthPresets[3].slice(1));
  checkArch(s);
}
for (let i=0; i<20; i++) {
  const s=empty();
  s.oral=4;
  if (i<4) s.mouth.splice(0,5,...mouthPresets[i+2].slice(1));
  else {
    const [a,b,c,d]=Array.from({length:4},(_,j)=>(i-4)&(1<<j)?100:-100);
    s.mouth=[a,b>0?100:18,c,d,-c,c>0?20:11,30];
    s.lip4=[b,-d,c]; s.face=[c,b,a,d]; s.dent=[-c,d,a,c,b,-d]; s.toothGauge=d;
  }
  checkArch(s);
}
// Run in batches so Blender's input buffer stays bounded in stress mode.
function inspectBatch() {
  if (!bvh) return;
  const script = fileURLToPath(new URL('./check-arch6.py',import.meta.url));
  const result = spawnSync('blender',['-b','--factory-startup','--python-exit-code','1','-P',script],
    {input:Buffer.concat(bvh),stdio:['pipe','inherit','inherit']});
  bvh.length = 0;
  if (result.error) throw result.error;
  assert.equal(result.status,0,'Blender mouth checks failed');
}
inspectBatch();
console.log('20 flat arches and both fang styles OK');

if (stress) {
  const mix = sampler(12345321);
  for (let i=0; i<60; i++) {
    const s=empty(), {rand,value}=mix;
    s.oral=4;
    s.mouth=[value(),[18,100,rand(83)+18][rand(3)],value(),value(),value(),rand(2)?11:20,30];
    for (const k of ['face','lip4','nose4','contour','dent']) s[k]=s[k].map(value);
    s.toothGauge=value();
    checkArch(s);
    if ((i+1)%20===0) inspectBatch();
  }
  console.log('60 mixed flat arches OK');
  // Include near-vertex clips, wide shallow openings and deformed faces.
  const {rand,value} = sampler(32);
  for (let i=0; i<512; i++) {
    const s=empty();
    s.mouth.splice(0,6,value(),[18,100,rand(83)+18][rand(3)],value(),value(),value(),rand(2)?11:20);
    for (const k of ['face','lip4','nose4','contour','dent']) s[k]=s[k].map(value);
    s.oral=rand(5);
    try { check(s,false); } catch (error) { console.error('stress sample',i); throw error; }
  }
  for (let i=0; i<128; i++) {
    const s=empty();
    const [a,b,c,d,e,f,g]=Array.from({length:7},(_,j)=>i&(1<<j)?100:-100);
    s.mouth.splice(0,5,a,0,b,c,d); s.lip4=[e,f,g]; s.face=[b,c,d,a];
    check(s,false);
  }
  console.log('512 mixed openings and 128 closed-mouth limits OK');
}
assert.deepEqual([base,body,q], original, 'master changed');
console.log('Mouth preview OK:', cases.length, 'shapes + 4 cache cases,', 4*W+2*H, 'seam vertices per case');
