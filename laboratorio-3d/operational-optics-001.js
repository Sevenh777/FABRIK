import * as T from 'three';

// Only the cinematic profile renders offscreen. One world pass, then two
// small buffers for scattered light and a single display conversion.
const vertexShader=`
 varying vec2 vUv;
 varying vec3 vRay;
 uniform mat4 inverseProjection,eyeToWorld;
 void main(){
  vUv=position.xy*.5+.5;
  vec4 p=inverseProjection*vec4(position.xy,1.,1.);
  vRay=mat3(eyeToWorld)*p.xyz/(-p.z);
  gl_Position=vec4(position.xy,0.,1.);
 }
`;
const common=`
 varying vec2 vUv;
 varying vec3 vRay;
 uniform highp sampler2D frame,depth;
 uniform float zNear,zFar;
 float eyeZ(vec2 uv){
  return zNear*zFar/(zFar-texture2D(depth,uv).r*(zFar-zNear));
 }
`;
const scatter=common+`
 #include <packing>
 uniform highp sampler2D sunMap;
 uniform mat4 toShadow;
 uniform vec3 eye,forwardLight;
 uniform vec2 pixel;
 uniform float glow,shafts,haze;
 uniform vec4 lamps[3];
 // Closest approach to a short cone in the air below each lens. Limit the ray
 // to the first opaque surface so a wall hides the light behind it.
 float lampMist(vec4 lamp,vec3 ray,float endZ){
  vec3 delta=lamp.xyz-eye;
  vec3 offset=ray*clamp(dot(delta,ray),0.,endZ)-delta;
  float drop=-offset.y;
  float radius=.14+.66*max(drop,0.);
  float falloff=(1.-smoothstep(.04,1.48,drop))*smoothstep(-.03,.14,drop);
  return lamp.w*falloff*(1.-smoothstep(.0,radius,length(offset.xz+vec2(0.,offset.y*.2))));
 }
 vec3 bright(vec2 uv){
  vec3 c=texture2D(frame,uv).rgb;
  float peak=max(max(c.r,c.g),c.b);
  return c*min(1.,5./max(peak,.01))*smoothstep(.88,1.95,peak);
 }
 void main(){
  vec3 bloom=vec3(0.);
  if(glow>0.){
   bloom=(bright(vUv+pixel)+bright(vUv-pixel)+bright(vUv+vec2(-pixel.x,pixel.y))
     +bright(vUv+vec2(pixel.x,-pixel.y)))*.25;
  }
  float energy=0.;
  vec3 ray=normalize(vRay);
  float distanceZ=eyeZ(vUv)*length(vRay);
  if(glow>0.&&haze>0.&&lamps[0].w>0.){
   float dust=0.;
   for(int i=0;i<3;i++)dust+=lampMist(lamps[i],ray,distanceZ);
   bloom+=vec3(.56,.33,.14)*dust*haze;
  }
  float facing=max(0.,dot(ray,forwardLight));
  if(shafts>0.&&facing>.18){
   float path=min(distanceZ,15.);
   // Directional shadow projection is orthographic. Compute both endpoints
   // once and jitter the strata in screen space without temporal shimmer.
   vec3 start=(toShadow*vec4(eye,1.)).xyz;
   vec3 stepUV=(toShadow*vec4(ray*(path/12.),0.)).xyz;
   float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
   vec3 coord=start+stepUV*jitter;
   for(int i=0;i<12;i++){
    float border=max(abs(coord.x-.5),abs(coord.y-.5));
    float inside=1.-smoothstep(.405,.5,border);
    float occluder=unpackRGBAToDepth(texture2D(sunMap,coord.xy));
    energy+=inside*step(coord.z-.0001,occluder);
    coord+=stepUV;
   }
   float cone=smoothstep(.18,1.,facing);
   energy*=shafts*(path/144.)*cone*cone*(.15+.85*pow(facing,9.));
  }
  gl_FragColor=vec4(bloom,energy);
 }
`;
const blur=`
 varying vec2 vUv;
 uniform highp sampler2D light;
 uniform vec2 spread;
 // Filter the four broad lobes on the 1/8 target. The full-resolution
 // pass only needs one bilinear lookup, including on high-DPI screens.
 vec3 lobe(vec2 uv){
  vec3 b=vec3(0.);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
   b+=texture2D(light,uv+vec2(float(x),float(y))*spread).rgb;
  }
  return b;
 }
 void main(){
  vec2 r=spread*2.35;
  vec3 sum=lobe(vUv+r)+lobe(vUv-r)+lobe(vUv+vec2(r.x,-r.y))+lobe(vUv+vec2(-r.x,r.y));
  gl_FragColor=vec4(sum/36.,1.);
 }
`;
const combine=common+`
 uniform highp sampler2D light,wide;
 uniform vec2 pixel,spread;
 uniform vec3 key,air,forwardLight;
 uniform float glow,haze,night;
 void main(){
  vec3 base=texture2D(frame,vUv).rgb;
  // Light edge smoothing for the single-sample HDR buffer.
  vec2 stepUV=pixel*.54;
  vec3 a=texture2D(frame,vUv+stepUV).rgb,b=texture2D(frame,vUv-stepUV).rgb;
  vec3 c=texture2D(frame,vUv+vec2(stepUV.x,-stepUV.y)).rgb;
  vec3 d=texture2D(frame,vUv+vec2(-stepUV.x,stepUV.y)).rgb;
  float edge=dot(abs(a-b)+abs(c-d),vec3(.21,.64,.15));
  vec3 color=mix(base,(a+b+c+d)*.25,.58*smoothstep(.045,.25,edge));
  vec4 scatter=texture2D(light,vUv)*.32;
  vec2 offset=spread*.56;
  scatter+=.17*(texture2D(light,vUv+offset)+texture2D(light,vUv-offset)
    +texture2D(light,vUv+vec2(offset.x,-offset.y))+texture2D(light,vUv+vec2(-offset.x,offset.y)));
  vec3 ray=normalize(vRay);
  float z=eyeZ(vUv),dist=z*length(vRay);
  float nearFade=smoothstep(.22,3.,dist);
  float alignment=pow(max(0.,dot(ray,forwardLight)),5.);
  // A thin, low layer of haze separates the first machines from the hills.
  float mist=haze*(1.-exp(-.024*dist))*exp(-max(0.,ray.y)*min(dist,16.)*.60)
   *(1.-smoothstep(37.,80.,z));
  color=mix(color,air,mist*.45);
  color+=key*(scatter.a*nearFade+mist*alignment*.29);
  if(glow>0.){
   vec3 soft=texture2D(wide,vUv).rgb;
   color+=glow*(scatter.rgb*.10+soft*.265);
  }
  vec2 v=vUv-.5;
  color*=1.-.32*dot(v,v);
  // Keep detail on the dark side of the machines, including under moonlight.
  color+=vec3(.004,.007,.012)*(1.+.5*night);
  gl_FragColor=vec4(color,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`;

function allocate(renderer,width,height){
 const full=new T.WebGLRenderTarget(width,height,{
  type:T.HalfFloatType,depthTexture:new T.DepthTexture(width,height,T.UnsignedIntType)
 });
 const small=new T.WebGLRenderTarget(Math.ceil(width/4),Math.ceil(height/4),{type:T.HalfFloatType,depthBuffer:false});
 const wide=new T.WebGLRenderTarget(Math.ceil(width/8),Math.ceil(height/8),{type:T.HalfFloatType,depthBuffer:false});
 const dispose=()=>{full.dispose();small.dispose();wide.dispose();};
 const gl=renderer.getContext();
 try{
  for(const target of [full,small,wide]){
   renderer.setRenderTarget(target);
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('HDR indisponível');
  }
 }catch(error){
  renderer.setRenderTarget(null);dispose();
  return null;
 }
 renderer.setRenderTarget(null);
 return {full,small,wide,dispose};
}

export function createOptics(renderer){
 let buffers=null,failed=false,passes=null;
 const size=new T.Vector2();
 function release(){
  buffers?.dispose();buffers=null;
  if(passes)for(const key of ['frame','depth','light','wide','sunMap'])passes.uniforms[key].value=null;
 }
 renderer.domElement.addEventListener('webglcontextrestored',()=>{release();failed=false;});
 function init(){
  const uniforms={};
  for(const id of ['frame','depth','light','wide','eye','inverseProjection','eyeToWorld','zNear','zFar',
   'forwardLight','key','air','sunMap','toShadow','night','glow','shafts','haze'])uniforms[id]={value:null};
  uniforms.lamps={value:Array.from({length:3},()=>new T.Vector4())};
  uniforms.pixel={value:new T.Vector2()};uniforms.spread={value:new T.Vector2()};
  const pass=(fragmentShader,toneMapped=false)=>new T.ShaderMaterial({
   uniforms,vertexShader,fragmentShader,depthWrite:false,depthTest:false,toneMapped
  });
  const triangle=new T.BufferGeometry();
  triangle.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  const extract=pass(scatter),soften=pass(blur),finish=pass(combine,true);
  const mesh=new T.Mesh(triangle,extract),view=new T.Camera();
  mesh.frustumCulled=false;
  function draw(target,material){
   mesh.material=material;renderer.setRenderTarget(target);renderer.render(mesh,view);
  }
  return {uniforms,draw,extract,soften,finish};
 }
 function render(scene,camera,sun,state,gfx,lamps){
  if(failed||!renderer.capabilities.isWebGL2)return false;
  if(!renderer.extensions.has('EXT_color_buffer_float')&&!renderer.extensions.has('EXT_color_buffer_half_float'))return false;
  renderer.getDrawingBufferSize(size);
  if(!size.x||!size.y||Math.max(size.x,size.y)>renderer.capabilities.maxTextureSize)return false;
  if(!buffers||buffers.full.width!==size.x||buffers.full.height!==size.y){
   release();buffers=allocate(renderer,size.x,size.y);
   if(!buffers){failed=true;return false;}
  }
  passes??=init();
  const {uniforms:u,draw,extract,soften,finish}=passes,{full,small,wide}=buffers;
  try{
   renderer.setRenderTarget(full);
   renderer.render(scene,camera);
   u.frame.value=full.texture;u.depth.value=full.depthTexture;
   u.light.value=small.texture;u.wide.value=wide.texture;
   u.pixel.value.set(1/size.x,1/size.y);
   u.spread.value.set(1/small.width,1/small.height);
   u.eye.value=camera.position;u.eyeToWorld.value=camera.matrixWorld;
   u.inverseProjection.value=camera.projectionMatrixInverse;
   u.zNear.value=camera.near;u.zFar.value=camera.far;
   u.forwardLight.value=state.direction;u.key.value=state.key;u.air.value=scene.fog.color;
   u.night.value=state.night;u.haze.value=gfx.fog;
   u.sunMap.value=sun.shadow.map?.texture??null;u.toShadow.value=sun.shadow.matrix;
   u.shafts.value=sun.castShadow&&u.sunMap.value?gfx.fog*(.21+.23*state.twilight):0;
   u.glow.value=gfx.glow/24;
   for(let i=0;i<3;i++){
    const lamp=lamps[i],p=lamp.position;
    u.lamps.value[i].set(p.x,p.y,p.z,lamp.visible?lamp.intensity*.24:0);
   }
   draw(small,extract);
   if(gfx.glow)draw(wide,soften);
   draw(null,finish);
  }finally{
   renderer.setRenderTarget(null);
  }
  return true;
 }
 return {render,release};
}
