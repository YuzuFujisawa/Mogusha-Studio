const lidGroup7=new T.Group();scene.add(lidGroup7);
const lidActive7={value:0};let lidKey7='',lidOuter7=null;
const lidMat7=new T.MeshStandardMaterial({color:ivory,roughness:.73,side:T.DoubleSide,vertexColors:true});
const lidBlack7=new T.MeshBasicMaterial({color:0x091323,side:T.DoubleSide});
function displayLids7(s,wearing){
 const on=!!(s.show&&filled&&s.finish7?.[0]&&!sampleView);
 const sig=on?JSON.stringify([s.face,s.nose4,s.contour,s.index,s.styles[s.index],s.port,s.finish7,wearing,paper.line]):'';
 if(sig!==lidKey7){
  lidKey7=sig;lidOuter7=null;
  while(lidGroup7.children.length){const m=lidGroup7.children[0];m.geometry.dispose();lidGroup7.remove(m)}
  if(on){
   const pts=shape(s).pts,profile=eyeProfile7(s,pts);
   if(profile){
    const get=localEyeSurface(pos,body),rows=profile.rows,n=pts.length;
    const layers=rows.map(r=>r.map(([x,t,d])=>[x,get(x,t),t,d]));
    if(layers.every(layer=>layer.every(p=>p[1]!=null))){
     lidOuter7=profile.rim;
     for(const side of [-1,1]){
      const V=[],C=[],I=[];
      for(let j=0;j<layers.length;j++)for(let k=0;k<n;k++){
       const [x,y,t,d]=layers[j][k],u=j/6;
       V.push(side*x,y+d-(j===0?.055:0),-t);
       const light=1-.55*u*u,ink=wearing&&paper.line&&k<80;
       if(ink)C.push(.035,.015,.012);else C.push(light,light,light);
       if(j){const a=(j-1)*n+k,b=(j-1)*n+(k+1)%n;I.push(a,b,b+n,a,b+n,a+n)}
      }
      if(side>0)I.reverse();
      const mesh=(v,f,mat,colors)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(f);g.computeVertexNormals();const obj=new T.Mesh(g,mat);obj.frustumCulled=false;lidGroup7.add(obj)};
      mesh(V,I,lidMat7,C);
      if(!wearing){
       const tri=T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(...p)),[]).flat();
       const A=V.slice(-3*n),B=A.slice(),f=[];
       for(let j=0;j<n;j++){B[3*j+1]=Math.max(B[3*j+1]+3,-29);const b=(j+1)%n;f.push(j,b,b+n,j,b+n,j+n)}
       mesh(A.concat(B),f.concat(tri.map(j=>j+n)),lidBlack7);
      }
     }
    }
   }
  }
 }
 lidGroup7.visible=!!lidOuter7;lidActive7.value=lidOuter7?1:0;
}
