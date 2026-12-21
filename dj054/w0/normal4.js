let earFrame4='';
// Same indexed, area-weighted normals as THREE. Avoid per-corner attribute
// access and redundant work on the detached ears; never used in manufacturing.
function fastNormal4(g,f,v){
 if(!g.attributes.normal)g.setAttribute('normal',new T.BufferAttribute(new Float32Array(v.length),3).setUsage(T.DynamicDrawUsage));
 const attr=g.attributes.normal,n=attr.array;n.fill(0,0,nv*3);
 for(let k=0;k<f.length;k+=3){
  const a=3*f[k],b=3*f[k+1],c=3*f[k+2],u=v[c]-v[b],h=v[c+1]-v[b+1],w=v[c+2]-v[b+2],p=v[a]-v[b],q=v[a+1]-v[b+1],r=v[a+2]-v[b+2];
  const x=h*r-w*q,y=w*p-u*r,z=u*q-h*p;
  n[a]+=x;n[b]+=x;n[c]+=x;n[a+1]+=y;n[b+1]+=y;n[c+1]+=y;n[a+2]+=z;n[b+2]+=z;n[c+2]+=z;
 }
 for(let i=0;i<nv*3;i+=3){const x=n[i],y=n[i+1],z=n[i+2],k=1/(Math.sqrt(x*x+y*y+z*z)||1);n[i]=x*k;n[i+1]=y*k;n[i+2]=z*k}
 attr.needsUpdate=true;
}
