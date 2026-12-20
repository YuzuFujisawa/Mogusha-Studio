function mountAsheViewer(host, out) {
  let box, renderer, observer, frame = 0, dead = false;
  const clean = [], resources = [];
  function safe(fn) { try { fn(); } catch (_) {} }
  function dispose() {
    if (!dead) {
      dead = true;
      safe(() => cancelAnimationFrame(frame));
      safe(() => observer?.disconnect());
      clean.splice(0).forEach(safe);
      resources.splice(0).forEach(r => safe(() => r.dispose()));
      safe(() => renderer?.dispose());
      safe(() => renderer?.forceContextLoss());
    }
    safe(() => box?.remove());
  }
  function fail() {
    if (dead) return;
    dispose();
    safe(() => {
      box = document.createElement('div');
      box.style.cssText = 'padding:14px;color:#c6d7de;background:#14232f;border-radius:14px;font:13px/1.5 system-ui';
      box.textContent = '3D 预览暂不可用，不影响网格质检。';
      host.appendChild(box);
    });
  }
  function on(target, name, fn, options) {
    const run = e => { if (!dead) try { fn(e); } catch (_) { fail(); } };
    target.addEventListener(name, run, options);
    clean.push(() => target.removeEventListener(name, run, options));
  }
  try {
    const T = THREE, mouth = !!out.insert;
    box = document.createElement('div');
    box.style.cssText = 'display:block;width:100%;min-width:0';
    const root = box.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>
      *{box-sizing:border-box}
      section{font:13px/1.4 system-ui,sans-serif;letter-spacing:normal;text-align:left;color:#ecf6fb;background:#14232f;border:1px solid #344853;border-radius:18px;overflow:hidden;color-scheme:dark;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;container-type:inline-size}
      header,label,footer{display:flex;align-items:center;gap:10px;padding:0 12px}
      header{height:42px;color:#d7e5eb;font-size:12px}
      span{display:flex;align-items:center;gap:5px;white-space:nowrap}
      span:before{content:'';width:9px;height:9px;border-radius:50%;background:var(--c)}
      button{appearance:none;min-width:0;padding:0;border:1px solid #364c59;border-radius:10px;color:#deedf4;background:#1e333f;font:600 13px/1.2 system-ui;cursor:pointer;touch-action:manipulation}
      header button{margin-left:auto;color:#9ce6d6;display:flex;align-items:center;gap:4px;font-size:12px;background:none;border:0;min-height:38px}
      button:active{filter:brightness(.88)}
      button[aria-pressed=true]{background:#9ce6d6;color:#102e32;border-color:#9ce6d6}
      :focus-visible{outline:2px solid #f4d18f;outline-offset:-3px}
      canvas{display:block;width:100%;height:258px;height:clamp(218px,78cqw,346px);touch-action:pan-y;cursor:grab;background:radial-gradient(ellipse at center,#2a4250 0%,#14232f 74%)}
      canvas:active{cursor:grabbing}
      footer{justify-content:center;min-height:25px;color:#a2bac8;font-size:11px;letter-spacing:.6px}
      label{height:43px;color:#c8dbe4;font-weight:500;border-top:1px solid #2b404c;margin-top:4px}
      input{flex:1;min-width:0;height:38px;margin:0;accent-color:#9ce6d6;cursor:pointer}
      output{width:57px;font:600 12px system-ui;font-variant-numeric:tabular-nums;text-align:right;color:#9ce6d6}
      nav{display:grid;grid-template-columns:3fr 3fr 5fr 5fr ${mouth ? '4fr' : ''};gap:4px;padding:0 8px 9px}
      nav button{height:42px;font-size:clamp(12px,4cqw,14px)}
    </style>
    <section aria-label="分件预览">
      <header><span style="--c:#efa27d">前脸</span><span style="--c:#9ce6d6">后壳</span>${mouth ? '<span style="--c:#f4d18f">口腔</span>' : ''}
      <button type="button" aria-label="复位当前视角和缩放"><svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v5h5M3.4 8A7 7 0 1 1 4 14"/></svg>复位</button></header>
      <canvas tabindex="0" aria-label="三维预览，可横拖旋转、双指缩放，或用方向键和加减键操作"></canvas>
      <footer>横拖旋转 · 双指缩放 · 纵滑滚动</footer>
      <label>分离<input aria-label="沿 Y 轴增加分离距离，单位毫米" type="range" min="0" max="210" step="1" value="140"><output></output></label>
      <nav aria-label="查看方式">${['合拢','斜侧','前脸内侧','后壳内侧','仅口腔'].slice(0,mouth ? 5 : 4).map(s => `<button type="button">${s}</button>`).join('')}</nav>
    </section>`;
    host.appendChild(box);
    const $ = s => root.querySelector(s), canvas = $('canvas'), slider = $('input');
    const buttons = Array.from(root.querySelectorAll('nav button'));
    renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
    const scene = new T.Scene(), camera = new T.OrthographicCamera(-1,1,1,-1,1,3000);
    camera.up.set(0,0,1);
    scene.add(camera, new T.HemisphereLight(0xf2fbff,0xd7d1cd,1.55));
    function light(color, power, x, y, z) {
      const l = new T.DirectionalLight(color, power);
      l.position.set(x,y,z);
      camera.add(l, l.target);
    }
    light(0xfff4e8,2.25,-4,6,5);
    light(0xd2f5ff,1.5,4,3,-4);
    light(0xe4f4ff,.7,5,-2,3);
    // Share the typed arrays without modifying the print data or expanding its indices.
    function part({v,f}, color) {
      const g = new T.BufferGeometry();
      resources.push(g);
      g.setAttribute('position',new T.BufferAttribute(v,3));
      g.setIndex(new T.BufferAttribute(f,1));
      g.computeVertexNormals();
      g.computeBoundingBox();
      const m = new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.72});
      resources.push(m);
      const mesh = new T.Mesh(g,m);
      mesh.frustumCulled = false;
      scene.add(mesh);
      return mesh;
    }
    const parts = [part(out.front,0xe89570),part(out.back,0x84daca)];
    if (mouth) parts.push(part(out.insert,0xf5bf71));
    let mode, yaw, pitch, zoom, expanded = 140, width = 0, height = 0;
    const target = new T.Vector3(), clamp = T.MathUtils.clamp;
    function render() {
      frame = 0;
      if (dead) return;
      try {
        const w = canvas.clientWidth, h = canvas.clientHeight;
        if (!w || !h) return;
        if (w !== width || h !== height) {
          width = w; height = h;
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
          renderer.setSize(w,h,false);
        }
        // Project only the visible boxes onto camera right/up, including the Y offsets.
        const c = Math.cos(yaw), s = Math.sin(yaw), a = Math.cos(pitch), b = Math.sin(pitch);
        let l = Infinity, r = -Infinity, t = -Infinity, d = Infinity;
        for (const p of parts) if (p.visible) {
          const {min,max} = p.geometry.boundingBox;
          for (const x of [min.x,max.x]) for (let y of [min.y,max.y]) {
            y += p.position.y;
            const u = c*x+s*y, v = b*(c*y-s*x);
            l = Math.min(l,u); r = Math.max(r,u);
            d = Math.min(d,v+a*min.z); t = Math.max(t,v+a*max.z);
          }
        }
        const scale = Math.max((r-l)/w,(t-d)/h,.001)*.55/zoom;
        camera.left = -w*scale; camera.right = w*scale;
        camera.top = h*scale; camera.bottom = -h*scale;
        const u = (r+l)/2, v = (t+d)/2;
        target.set(c*u-s*b*v,s*u+c*b*v,a*v);
        camera.position.set(s*a,-c*a,b).multiplyScalar(1200).add(target);
        camera.lookAt(target);
        camera.updateProjectionMatrix();
        renderer.render(scene,camera);
      } catch (_) { fail(); }
    }
    function draw() { if (!dead && !frame) frame = requestAnimationFrame(render); }
    function select(n, reset = true) {
      mode = n;
      if (reset) {
        yaw = [.22,1.10,Math.PI,0,0][mode];
        pitch = [.09,.19,.04,.04,.08][mode];
        zoom = 1;
      }
      const gap = n === 1 ? expanded : 0;
      parts.forEach((p,i) => {
        p.visible = mode < 2 || i === mode-2;
        p.position.y = [-gap/2,gap/2,0][i];
      });
      buttons.forEach((btn,i) => btn.setAttribute('aria-pressed', String(i === mode)));
      slider.disabled = mode >= 2;
      slider.value = gap;
      $('output').textContent = slider.disabled ? '单件' : gap+' mm';
      draw();
    }
    buttons.forEach((btn,i) => on(btn,'click',() => select(i)));
    on($('header button'),'click',() => select(mode));
    on(slider,'input',() => {
      const mm = Number(slider.value);
      if (mm) expanded = mm;
      select(mm ? 1 : 0, !!mm && mode === 0);
    });
    function rotate(x,y) {
      yaw -= x*.012;
      pitch = clamp(pitch+y*.012,-1.54,1.54);
      draw();
    }
    function scaleBy(factor) {
      zoom = clamp(zoom*factor,.45,5);
      draw();
    }
    const pointers = new Map();
    let turning = false;
    function distance() {
      const [p,q] = pointers.values();
      return Math.max(4,Math.hypot(q.clientX-p.clientX,q.clientY-p.clientY));
    }
    on(canvas,'pointerdown',e => {
      if (e.button !== 0 || pointers.size >= 2) return;
      turning = e.pointerType !== 'touch';
      pointers.set(e.pointerId,e);
      safe(() => canvas.setPointerCapture(e.pointerId));
    });
    on(canvas,'pointermove',e => {
      const p = pointers.get(e.pointerId);
      if (!p) return;
      const before = pointers.size === 2 ? distance() : 0;
      const dx = e.clientX-p.clientX, dy = e.clientY-p.clientY;
      if (!before && !turning) {
        if (Math.abs(dx) < Math.max(5,Math.abs(dy))) return;
        turning = true;
      }
      pointers.set(e.pointerId,e);
      if (before) scaleBy(distance()/before);
      else rotate(dx,dy);
    });
    for (const evt of ['pointerup','pointercancel','lostpointercapture'])
      on(canvas,evt,e => pointers.delete(e.pointerId));
    on(canvas,'touchmove',e => {
      if (e.touches.length === 2 && e.cancelable) e.preventDefault();
    },{passive:false});
    on(canvas,'wheel',e => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      scaleBy(Math.exp(-e.deltaY*.01));
    },{passive:false});
    on(canvas,'keydown',e => {
      switch(e.key) {
        case 'ArrowLeft': rotate(-10,0); break;
        case 'ArrowRight': rotate(10,0); break;
        case 'ArrowUp': rotate(0,-10); break;
        case 'ArrowDown': rotate(0,10); break;
        case '+': case '=': scaleBy(1.15); break;
        case '-': scaleBy(1/1.15); break;
        case 'Home': select(mode); break;
        default: return;
      }
      e.preventDefault();
    });
    on(canvas,'webglcontextrestored',draw);
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(draw);
      observer.observe(canvas);
    } else on(window,'resize',draw);
    select(1);
  } catch (_) { fail(); }
  return dispose;
}
