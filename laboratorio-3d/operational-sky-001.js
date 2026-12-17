import * as T from 'three';

// A small, seamless density field. Bake the octaves on first use so that the
// shaded clouds need only a handful of filtered samples per visible sky pixel.
function cloudTexture(){
 const size=256,table=new Float32Array(size*size),rgba=new Uint8Array(size*size*4);
 let seed=7123;
 for(let i=0;i<table.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  table[i]=seed/4294967296;
 }
 function noise(x,y,n){
  const px=x*n/size,py=y*n/size,ix=px|0,iy=py|0;
  let u=px-ix,v=py-iy;u=u*u*(3-2*u);v=v*v*(3-2*v);
  const j=(ix+1)%n,k=(iy+1)%n;
  return (1-v)*((1-u)*table[iy*size+ix]+u*table[iy*size+j])+
           v*((1-u)*table[k*size+ix]+u*table[k*size+j]);
 }
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=y*size+x;
  let value=0;
  for(let n=8,a=.48;n<=256;n*=2,a*=.54)value+=noise(x,y,n)*a;
  rgba[4*i]=Math.min(255,value*249);rgba[4*i+1]=table[i]*255;rgba[4*i+3]=255;
 }
 const texture=new T.DataTexture(rgba,size,size);
 texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;
 texture.generateMipmaps=true;texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.needsUpdate=true;
 return texture;
}

export function createOperationalSky(){
 const uniforms={
  uHorizon:{value:null},uZenith:{value:null},uSun:{value:null},uMoon:{value:null},
  uPhase:{value:new T.Vector4()},uClouds:{value:null},uWind:{value:new T.Vector2()},
  uDetail:{value:0},uStars:{value:0}
 };
 const material=new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,fog:false,uniforms,
  vertexShader:`
   varying vec3 vSky;
   void main(){
    vSky=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
   }
  `,
  fragmentShader:`
   uniform vec3 uHorizon,uZenith,uSun,uMoon;
   uniform vec4 uPhase;
   uniform sampler2D uClouds;
   uniform vec2 uWind;
   uniform float uDetail,uStars;
   varying vec3 vSky;
   float hash(vec2 p){
    vec3 q=fract(vec3(p.xyx)*.1031);
    q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
   }
   void main(){
    vec3 d=normalize(vSky);
    float h=max(0.,d.y),sun=uPhase.x,moon=uPhase.y,gold=uPhase.z,night=uPhase.w;
    float sd=clamp(dot(d,uSun),0.,1.),md=clamp(dot(d,uMoon),0.,1.);
    float sunset=gold*(1.-night);
    // Rapid colour falloff low in the sky, with a cooler anti-solar horizon.
    vec3 rim=mix(uHorizon,vec3(.82,.36,.36),sunset*(1.-sd)*.47);
    vec3 col=mix(rim,uZenith,1.-exp(-h*4.45));
    col+=vec3(1.,.21,.075)*sunset*exp(-h*6.)*(.14+.94*sd*sd);
    vec3 sunlight=mix(vec3(1.,.94,.77),vec3(1.,.53,.16),gold);
    float nearSun=1.-sd;
    col+=sunlight*sun*(.24*exp(-nearSun*5.)+1.35*exp(-nearSun*42.)+2.2*exp(-nearSun*390.));
    col+=vec3(.17,.32,.64)*moon*(.22*exp((md-1.)*8.)+.63*exp((md-1.)*160.));
    if(uStars>.5&&night>.01&&h>.045){
     vec2 uv=d.xz/(1.0+h)*230.;
     vec2 cell=floor(uv),at=fract(uv)-.5;
     float r=hash(cell),spark=1.-smoothstep(.018,.22,length(at));
     vec3 tint=mix(vec3(.48,.72,1.),vec3(1.,.89,.7),hash(cell+189.));
     col+=tint*spark*step(.984,r)*night*smoothstep(.045,.32,h)*(.22+.78*hash(cell+49.));
    }
    float disc=1.-smoothstep(.026,.029,length(d-uSun));
    col+=vec3(9.,7.6,4.9)*disc*sun;
    float radius=length(d-uMoon);
    if(moon>.0&&radius<.034){
     float seas=texture2D(uClouds,d.xz*2.3).r;
     vec3 albedo=vec3(.84,1.01,1.29)*(.70+seas*.84);
     col=mix(col,albedo,moon*(1.-smoothstep(.030,.033,radius)));
    }
    if(uDetail>.5&&h>.018){
     vec2 p=d.xz/(h+.16)*vec2(.185,.16)+uWind;
     vec2 light=uSun.xz*.013;
     float n=texture2D(uClouds,p).r;
     float edge=texture2D(uClouds,p+light).r;
     if(uDetail>1.5){
      vec2 fine=p*2.78-uWind*1.85;
      n=mix(n,texture2D(uClouds,fine).r,.24);
      edge=mix(edge,texture2D(uClouds,fine+light*1.9).r,.24);
     }
     float cloud=smoothstep(.483,.65,n)*smoothstep(.018,.17,h);
     float lit=clamp(.57+(n-edge)*4.6-(n-.52)*2.45,0.,1.);
     vec3 shade=mix(vec3(.35,.53,.75),vec3(.23,.15,.32),gold);
     vec3 crest=mix(vec3(1.65,1.68,1.69),vec3(1.95,.67,.32),gold);
     vec3 vapor=mix(shade,crest,lit);
     vapor=mix(vapor,vec3(.021,.044,.104)*(.45+lit+md*md),night);
     vapor+=sunlight*sun*exp(-nearSun*8.)*(1.-cloud)*2.25;
     col=mix(col,vapor,cloud*.91);
    }
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }
  `
 });
 function update(state,clouds,time,stars){
  uniforms.uHorizon.value=state.horizon;uniforms.uZenith.value=state.zenith;
  uniforms.uSun.value=state.solar;uniforms.uMoon.value=state.lunar;
  uniforms.uPhase.value.set(state.sunFade,state.moonFade,state.twilight,state.night);
  uniforms.uDetail.value=clouds;uniforms.uStars.value=stars?1:0;
  uniforms.uWind.value.set(time*.00095,time*.00036);
  if(clouds||state.moonFade)uniforms.uClouds.value??=cloudTexture();
 }
 return {material,update};
}
