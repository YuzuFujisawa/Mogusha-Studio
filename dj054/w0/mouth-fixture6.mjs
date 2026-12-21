// Build the actual editor skin in memory for preview and print checks.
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
export const editor = new Function('self', source)(globalThis);

// Legacy numerical state retained for regression tests after removing the preset.
export const legacySweet6=['旧闭口存档',[21,0,65,0,4],[0,44,18]];
export const closedExamples6=[...editor.lipExamples4,legacySweet6];
