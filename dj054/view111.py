def enhance(change):
    # Leave the editor's fast preview alone. These views display only the actual output.
    change('    const buttons = Array.from(root.querySelectorAll(\'nav button\'));', '''    const tabs=root.querySelector('nav');
    if(!mouth){const b=document.createElement('button');b.hidden=true;tabs.append(b)}
    for(const label of ['正侧','后脑','四孔特写','仰视']){
      const btn=document.createElement('button');btn.type='button';btn.textContent=label;tabs.append(btn);
    }
    tabs.style.gridTemplateColumns='repeat(4,minmax(0,1fr))';
    if(mouth)tabs.children[4].style.gridColumn='1 / -1';
    const buttons = Array.from(root.querySelectorAll('nav button'));''')
    change('const scale = Math.max((r-l)/w,(t-d)/h,.001)*.55/zoom;', 'const scale = mode===7?Math.max(90/w,83/h)*.5/zoom:Math.max((r-l)/w,(t-d)/h,.001)*.55/zoom;')
    change('target.set(c*u-s*b*v,s*u+c*b*v,a*v);','''target.set(c*u-s*b*v,s*u+c*b*v,a*v);
        if(mode===7){
          const holes=out.ashe.holes.filter(h=>h.side===1);
          target.set(0,0,0);
          for(const h of holes)target.add(new T.Vector3().fromArray(h.center));
          target.multiplyScalar(1/holes.length);target.y-=3;target.z-=3;
        }''')
    change('yaw = [.22,1.10,Math.PI,0,0][mode];','yaw = [.22,1.10,Math.PI,0,0,Math.PI/2,Math.PI,Math.PI/2,.001][mode];')
    change('pitch = [.09,.19,.04,.04,.08][mode];','pitch = [.09,.19,.04,.04,.08,0,0,0,-1.51][mode];')
    change('p.visible = mode < 2 || i === mode-2;','p.visible = mode < 2 || (mode>=5 && i<2) || i === mode-2;')
    change("slider.disabled ? '单件' : gap+' mm'", "slider.disabled ? (mode>=5?'合拢':'单件') : gap+' mm'")
    change("'分离距离只用于查看，不改变 STL。请复核配件、孔缘与净空；只用同一包内的前后壳。'", "(options.a2?'四孔凹位中心设计深度 '+a.mounts[0].centerDepth.toFixed(2)+' mm；每侧槽深 '+a.slots[1].depth.toFixed(1)+' mm。':'')+'分离仅示意，请复核孔缘、配件和净空；前后壳须成套使用。'")
    change('拆件方案<select id="style111" style="flex:1;max-width:100%;', '拆件方案<select id="style111" style="flex:1;min-width:0;max-width:100%;')
    change('function draw() { if (!dead && !frame) frame = requestAnimationFrame(render); }', '''function draw() {
      if(dead||frame)return;
      if(document.hidden){render();return}
      frame=requestAnimationFrame(render);
    }''')
    change('    select(1);', '''    on(document,'visibilitychange',()=>{if(!document.hidden)draw()});
    select(1);
    if(!width&&!dead){cancelAnimationFrame(frame);render()}''')
