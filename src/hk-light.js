// Lighting is computed in the local east/south coordinate system. The sky and
// the two reflective surfaces share the same light direction and horizon.
import * as T from 'three';
import { canvasTex } from './world.js';

const noise = `
float hash2(vec2 q){vec3 p=fract(vec3(q.xyx)*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float noise2(vec2 p){
 vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x),mix(hash2(i+vec2(0,1)),hash2(i+vec2(1)),f.x),f.y);
}
float clouds(vec2 v){
 mat2 m=mat2(1.71,-1.22,1.22,1.71);
 float a=.53*noise2(v);v=m*v;
 a+=.26*noise2(v);v=m*v; a+=.13*noise2(v);return a+.08*noise2(m*v);
}
`;
function surface(uniforms, source, extra = {}) {
  return new T.ShaderMaterial({
    uniforms,
    side: T.DoubleSide,
    toneMapped: false,
    vertexShader: `varying vec3 pos; varying vec2 uv0; varying vec3 mask;
 void main(){
 vec4 p=modelMatrix*vec4(position,1.); pos=p.xyz;uv0=uv;
 #ifdef USE_COLOR
 mask=color;
 #else
 mask=vec3(1.);
 #endif
 gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `varying vec3 pos; varying vec2 uv0; varying vec3 mask;
 uniform float time,evening;
 uniform vec3 sun;
 ${noise}
 void main(){vec3 viewRay=pos-cameraPosition;float dist=length(viewRay);vec3 dir=viewRay/dist;
 ${source}
 gl_FragColor=vec4(clamp(result,0.,1.),1.);
 }`,
    ...extra,
  });
}
function asphalt() {
  return canvasTex(512, 1024, (c, w, h) => {
    let r = 57;
    const random = () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296;
    const im = c.createImageData(w, h);
    for (let y = 0, i = 0; y < h; y++)
      for (let x = 0; x < w; x++, i += 4) {
        const f = x / w;
        let col =
          128 +
          (random() + random() - 1) * 69 +
          (random() > 0.981 ? 56 : 0) +
          Math.pow(Math.sin(f * 6.28 * 3), 4) * 14 +
          Math.sin(f * 46) * 7 +
          Math.cos(f * 196) * 4 -
          30 * Math.pow(Math.abs(f - 0.5) * 2, 10);
        im.data[i] = im.data[i + 1] = im.data[i + 2] = col;
        im.data[i + 3] = 255;
      }
    c.putImageData(im, 0, 0);
    for (let i = 0; i < 2800; i++) {
      c.fillStyle = random() > 0.48 ? '#00000018' : '#ffffff0e';
      c.fillRect(random() * w, random() * h, random() * 1.7, random() * 70);
    }
  }).clone();
}
export function sunlight(scene, sunset, env) {
  const uniforms = {
    time: { value: 0 },
    evening: { value: +sunset },
    sun: { value: new T.Vector3(-1, sunset ? 0.075 : 1.48, sunset ? 0.145 : 0.48).normalize() },
  };
  const sky = new T.Mesh(
    new T.SphereGeometry(5300, 36, 24),
    surface(
      uniforms,
      `
 float y=max(0.,dir.y); float fd=length(dir-sun);
 vec3 low=mix(vec3(.82,.92,.99),mix(vec3(.97,.48,.47),vec3(1.,.795,.463),exp(-fd*1.85)),evening);
 vec3 high=mix(vec3(.092,.417,.795),vec3(.145,.132,.377),evening);
 vec3 result=mix(low,high,pow(clamp(y*1.43,0.,1.),.63));
 vec2 v=dir.xz/(y+.049)*1.42;
 float n=clouds(v*vec2(.67,1.57)+vec2(7.1+time*.003,0.));
 float fill=smoothstep(.506,.764,n)*smoothstep(.006,.14,y);
 vec3 haze=mix(vec3(.995,.988,.953),mix(vec3(1.,.65,.50),vec3(.56,.315,.526),smoothstep(.16,.71,y)+.15*(n-.5)),evening);
 result=mix(result,haze,fill*.83);
 result+=vec3(1.,.685,.34)*(.54*exp(-6.*fd)+.48*exp(-32.*fd));
 result=mix(result,vec3(1.,.998,.897),1.-smoothstep(.022,.025,fd));
 `,
      { depthWrite: false, side: T.BackSide },
    ),
  );
  sky.renderOrder = -100;
  sky.frustumCulled = false;
  scene.add(sky);
  const sea = new T.Mesh(
    new T.PlaneGeometry(11700, 11700).rotateX(-Math.PI / 2),
    surface(
      uniforms,
      `
 vec2 p=pos.xz*vec2(.44,.13);
 float r=clouds(p+vec2(time*.65,0.))*.6+.4*noise2(p*3.15-vec2(time*.43,0.));
 float w=noise2(p*vec2(13.,3.)+time*.24);
 float facing=dot(normalize(dir.xz),normalize(sun.xz));
 float k=pow(max(0.,facing),9.);
 float streak=smoothstep(.95,1.,facing+.055*(r-.45));
 r=mix(r,.45,smoothstep(180.,1320.,dist));
 float twinkle=smoothstep(.59,.76,r+w*.17)*streak;
 vec3 day=mix(vec3(.045,.285,.37),vec3(.55,.838,.918),r);
 vec3 dusk=mix(vec3(.133,.145,.31),vec3(.751,.446,.56),r)+vec3(.43,.163,.015)*k;
 vec3 result=mix(day,dusk,evening)+vec3(.91,.78,.44)*twinkle + .07*w;
 result=mix(result,mix(vec3(.74,.86,.92),vec3(.97,.595,.526),evening),smoothstep(500.,4000.,dist)*.8);
 `,
    ),
  );
  sea.userData.moving = true;
  scene.add(sea);
  const roadTex = asphalt();
  roadTex.colorSpace = T.NoColorSpace;
  roadTex.needsUpdate = true;
  const pavement = surface(
    { ...uniforms, grain: { value: roadTex } },
    `
 float a=texture2D(grain,uv0).r;
 vec3 day=vec3(.378,.406,.452),eve=vec3(.358,.322,.399);
 float burn=pow(max(0.,dot(normalize(dir.xz),normalize(sun.xz))),8.);
 float fres=pow(1.-abs(dir.y),4.);
 float sunlit=mask.r;
 vec3 result=mix(day,eve,evening) * mix(vec3(.53,.64,.79),vec3(1.04,1.03,1.),sunlit);
 result+=vec3(.125,.151,.169)*fres*(.5+sunlit*.5);
 result+=vec3(1.,.51,.19)*evening*burn*(fres*.32+.15)*sunlit;
 result+=vec3(a-.53)*.39;
 float warm=smoothstep(.0,1.,mask.g);
 if(warm>.1){
 float band=.5+.5*cos(uv0.y*6.2831853);
 float lights=pow(abs(sin(uv0.x*3.14159*2.)),8.);
 result=mix(result,vec3(.15,.195,.257)+vec3(.125,.089,.063)*(band+lights)+vec3(.34,.213,.095)*lights*fres+.28*(a-.51),warm);
 }
 result=mix(result,mix(vec3(.785,.877,.946),vec3(.92,.58,.505),evening),smoothstep(38.,1130.,dist)*.8);
 `,
    { vertexColors: true },
  );
  pavement.fragmentShader = 'uniform sampler2D grain;\n' + pavement.fragmentShader;
  const key = new T.DirectionalLight(sunset ? 0xff9b52 : 0xffedd5, 3.1);
  key.position.copy(uniforms.sun.value);
  const rim = new T.DirectionalLight(sunset ? 0xffaba0 : 0xdbf4ff, 1);
  rim.position.set(0.04, 0.72, -0.58);
  const ambient = new T.HemisphereLight(
    sunset ? 0xf5c0e4 : 0xe6f5ff,
    sunset ? 0x9c6152 : 0x88867c,
    1.15,
  );
  scene.add(key, rim, ambient);
  scene.environment = env;
  scene.background = new T.Color(sunset ? 0xe99791 : 0xc8e6ff);
  scene.fog = new T.FogExp2(sunset ? 0xef9f91 : 0xc5dcee, sunset ? 0.00063 : 0.00078);
  return {
    sky,
    sea,
    key,
    rim,
    ambient,
    pavement,
    mirror: {
      dispose() {
        roadTex.dispose();
      },
    },
    tick(t, s, cam, bore, shade) {
      uniforms.time.value = t;
      sea.position.set(cam.position.x, -0.64, cam.position.z);
      sea.visible = !bore;
      const pulse = 0.5 + 0.5 * Math.cos((s * Math.PI) / 8);
      key.intensity = bore ? 0.7 + 1.24 * pulse : (sunset ? 4.15 : 3.05) * (0.14 + 0.86 * shade);
      rim.intensity = bore ? 1.4 * pulse + 0.35 : sunset ? 1.05 : 0.56;
      ambient.intensity = bore ? 0.63 : sunset ? 1.32 : 1.48;
      scene.environmentIntensity = bore ? 0.46 + 0.17 * pulse : sunset ? 0.85 : 1.05;
      scene.fog.color.setHex(bore ? 0x344357 : sunset ? 0xef9f91 : 0xc5dcee);
      scene.fog.density = bore ? 0.00316 : sunset ? 0.00063 : 0.00078;
    },
  };
}
