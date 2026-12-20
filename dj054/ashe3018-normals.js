    // Display-only creases. Split a corner at a hard change of normal so that
    // the planar seats do not inherit the normals of their holes or walls.
    function shaded(v,f){
      const positions=new Float32Array(v.length+3*f.length),indices=new Uint32Array(f.length);
      positions.set(v);
      let count=v.length/3;
      const normal=new Float32Array(positions.length),next=new Uint32Array(positions.length/3);
      const limit=Math.cos(35*Math.PI/180);
      for(let i=0;i<f.length;i+=3){
        const a=f[i]*3,b=f[i+1]*3,c=f[i+2]*3;
        const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2];
        const p=v[c]-v[a],q=v[c+1]-v[a+1],r=v[c+2]-v[a+2];
        const nx=y*r-z*q,ny=z*p-x*r,nz=x*q-y*p,len=Math.hypot(nx,ny,nz);
        for(let k=i;k<i+3;k++){
          let j=f[k];
          for(;;){
            const o=j*3;
            if(!normal[o]&&!normal[o+1]&&!normal[o+2]){
              normal[o]=nx/len;normal[o+1]=ny/len;normal[o+2]=nz/len;
              break;
            }
            if(normal[o]*nx+normal[o+1]*ny+normal[o+2]*nz>=limit*len)break;
            if(!next[j]){
              next[j]=count++;
              positions.copyWithin(3*next[j],o,o+3);
            }
            j=next[j];
          }
          indices[k]=j;
        }
      }
      return {v:positions.slice(0,3*count),f:indices};
    }
