import {createOperationalSky} from './operational-sky-001.js?v=001';
import * as T from 'three';
// Camera-centered sky, independent of the world grid and shadow maps.
export function createProceduralSky(scene){
 const uniforms={
  horizon:{value:new T.Color(0x859ca4)},zenith:{value:new T.Color(0x477eb5)},
  solarDirection:{value:new T.Vector3(0,1,0)},lunarDirection:{value:new T.Vector3(0,1,0)},
  night:{value:0},sunVisibility:{value:1},moonVisibility:{value:0},
  twilight:{value:0},clockTime:{value:0},quality:{value:1},stars:{value:1}
 };
 const material=new T.ShaderMaterial({uniforms,side:T.BackSide,depthWrite:false,depthTest:true,fog:false,toneMapped:false,
 vertexShader:`
 precision highp float;
 varying vec3 vSky;
 void main(){vSky=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}
 `,
 fragmentShader:`
 precision highp float;
 uniform vec3 horizon,zenith,solarDirection,lunarDirection;
 uniform float night,sunVisibility,moonVisibility,twilight,clockTime,quality,stars;
 varying vec3 vSky;
 highp float hash(highp vec2 p){highp vec3 q=fract(vec3(p.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noise2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
 void main(){
  vec3 d=normalize(vSky);
  float height=max(d.y,0.0);
  vec3 col=mix(horizon,zenith,smoothstep(0.0,.85,height));
  float sd=dot(d,solarDirection),md=dot(d,lunarDirection);
  float warm=pow(max(sd,0.0),5.0)*twilight*(1.0-smoothstep(.0,.72,height));
  col=mix(col,vec3(.76,.27,.085),warm*.55);
  if(quality>0.5 && height>.015){
   vec2 uv=d.xz/(height+.48)*3.0+vec2(clockTime*.006,clockTime*.002);
   vec2 warp=vec2(noise2(uv*.7+vec2(13.,7.)),noise2(uv*.7+vec2(5.,19.)))-.5;
   uv+=warp*.75;
   float n=noise2(uv)*.62+noise2(uv*2.03+7.0)*.27;
   if(quality>1.5)n+=noise2(uv*4.1+19.0)*.11;else n+=.055;
   float cloud=smoothstep(.53,.76,n)*smoothstep(.015,.22,height);
   vec3 cloudCol=mix(vec3(.88,.91,.94),vec3(.095,.125,.19),night);
   cloudCol=mix(cloudCol,vec3(.92,.49,.29),twilight*.48);
   col=mix(col,cloudCol,cloud*.39);
  }
  if(stars>.5 && night>.25 && height>.10){
   vec2 starUV=vec2(atan(d.z,d.x)/6.2831853+.5,asin(clamp(d.y,-1.,1.))/3.14159265+.5)*vec2(320.,160.);
   vec2 cell=floor(starUV),local=fract(starUV)-.5;
   float seed=hash(cell+41.0);
   float star=(1.0-smoothstep(.025,.12,length(local)))*step(.985,seed);
   col+=vec3(.60,.72,.92)*star*night*.64;
  }
  float sunDisk=smoothstep(.99935,.99975,sd)*sunVisibility;
  float moonDisk=smoothstep(.99925,.9997,md)*moonVisibility;
  col+=vec3(1.0,.64,.25)*pow(max(sd,0.0),75.0)*sunVisibility*.52;
  col=mix(col,vec3(1.0,.91,.62),sunDisk);
  col+=vec3(.24,.32,.48)*pow(max(md,0.0),120.0)*moonVisibility*.16;
  col=mix(col,vec3(.72,.81,.93),moonDisk*.92);
  gl_FragColor=vec4(col,1.0);
  #include <colorspace_fragment>
 }
 `});
 const dome=new T.Mesh(new T.SphereGeometry(900,24,12),material);
 dome.name='procedural_sky';dome.frustumCulled=false;dome.renderOrder=-10000;scene.add(dome);
 const dayTop=new T.Color(0x397ab4),nightTop=new T.Color(0x0a1733),warmTop=new T.Color(0x627ba0);
 let operationalSky=null;
 function update(camera,hour,night,clouds,time,sun,stars,lighting=null){
  dome.position.copy(camera.position);
  if(lighting){
   operationalSky??=createOperationalSky();
   operationalSky.update(lighting,clouds,time,stars);
   dome.material=operationalSky.material;
   // Opaque geometry can reject hidden sky fragments before cloud shading.
   dome.renderOrder=10000;
   return;
  }
  dome.material=material;dome.renderOrder=-10000;
  uniforms.horizon.value.copy(scene.background);
  const angle=(hour-6)*Math.PI/12,alt=Math.sin(angle);
  const twilight=Math.max(0,1-Math.abs(alt)*3.5);
  uniforms.zenith.value.copy(dayTop).lerp(warmTop,twilight*.6).lerp(nightTop,night);
  uniforms.solarDirection.value.copy(sun.position).sub(sun.target.position).normalize();
  uniforms.lunarDirection.value.set(Math.cos(angle),Math.max(.025,.16-.78*alt),-.46).normalize();
  uniforms.sunVisibility.value=Math.max(0,Math.min(1,(alt+.035)/.12));
  uniforms.moonVisibility.value=Math.max(0,Math.min(1,(-alt+.035)/.16))*night;
  uniforms.night.value=night;uniforms.twilight.value=twilight*(1-night*.65);
  uniforms.clockTime.value=time;uniforms.quality.value=clouds;uniforms.stars.value=stars?1:0;
 }
 return {update};
}
