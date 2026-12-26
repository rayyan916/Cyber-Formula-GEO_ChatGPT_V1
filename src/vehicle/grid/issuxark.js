import * as T from 'three';
import {sampleCarBody,pi,Z,add,material,paint,group,mesh,box,ball,cyl,hoop,rod,pipe,slab,side,face,reverse,grid,loft,weldSeam,spun,bore,twin,compact,mix,at,surf,sheet,V3,seam,stamp,hinge,smooth,skin,tau,V,X,Y,UP,mul,lim,both} from './geometry.js';
// Issuxark 00-X3II. +Z is the nose. Body stations are in model space.
const E=[0,0,0],down=[0,-1,0],back=[0,0,-1],negX=[-1,0,0];
const profile=(a,z)=>{let l=0,h=1;for(let i=0;i<15;i++){let t=(l+h)/2;if(at(a,t)[0]<z)l=t;else h=t}return at(a,(l+h)/2)};
// spoke covers, wing tops and the two tyre diameters.
function graphics(race,pearl){
 const c=document.createElement('canvas');c.width=c.height=2048;
 const ctx=c.getContext('2d'),map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
 const ink=material('Screen printed graphics',0xfffaff,.079,.57,{map,alphaTest:.27,alphaToCoverage:false,polygonOffset:true,polygonOffsetFactor:-.9,polygonOffsetUnits:-1});
 const fields={},grey='#a39baa',cold='#a3a5b2',ice='#687886',silver='#bebeba';
 const patch=(name,x,y,w,h,draw)=>{fields[name]=[x,y,w,h];ctx.save();ctx.translate(x,y);ctx.scale(w/100,h/100);draw();ctx.restore()};
 const path=(P,color=grey,sz=0)=>{ctx.beginPath();for(let [x,y] of P)ctx.lineTo(x,y);if(sz){ctx.strokeStyle=color;ctx.lineWidth=sz;ctx.stroke()}else{ctx.fillStyle=color;ctx.closePath();ctx.fill()}};
 const txt=(s,x,y,w,h,col=grey,weight=740,font='Detail',slant=0)=>{
  ctx.save();ctx.fillStyle=col;ctx.font=weight+' 100px '+font+', sans-serif';let m=ctx.measureText(s);
  ctx.translate(x,y+h);ctx.scale(w/m.width,h/(m.actualBoundingBoxAscent||74));ctx.transform(1,0,-slant,1,0,0);ctx.fillText(s,0,0);ctx.restore()
 };
 const white='#fffdf7',black='#121422',red='#cf1223',accent=pearl?red:'#ffd720',a=pearl?red:white,b=pearl?black:white;
 const label=(k,st,x,y,w,h,col=b,face='Detail',slant=.018,wt=780)=>patch(k,x,y,w,h,()=>txt(st,2,7,96-slant*60,81,col,wt,face,slant));
 patch('number',14,15,385,555,()=>{
   if(pearl)path([[5,35],[32,3],[84,25],[70,43],[94,58],[56,96],[8,71],[53,79],[74,59],[49,42],[62,28],[33,15]],a);
   else {
    const four=[[76,2],[54,54],[88,54],[34,98],[49,67],[5,67],[76,2],[51,32],[29,54],[46,54],[76,2]];
    for(const d of [2,0]){
     ctx.fillStyle=d?'#451013':a;ctx.beginPath();
     for(const [x,y] of four.slice(0,7))ctx.lineTo(x+d,y+d);
     ctx.moveTo(56+d,28+d);ctx.lineTo(28+d,54+d);ctx.lineTo(44+d,54+d);ctx.closePath();ctx.fill('evenodd')
    }
   }
 });
 patch('emblem',412,15,485,485,()=>{
  const ring=(x,y,r,c)=>{ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=c;ctx.fill()};
  ring(50,50,49,black);ring(50,50,47,'#eef0e6');ring(50,50,44,'#4d5c64');ring(50,50,40,'#c0cdd0');
  for(let i=0;i<5;i++)path([[48,53+i*5],[14+i*4,58+i*5],[29+i*3,47+i*5],[48,42+i*5]],'#647687');
  path([[44,50],[87,12],[62,53],[50,59],[36,92]],black);path([[46,51],[83,18],[61,51],[51,55],[40,83]],red);
  ring(51,50,5,'#93323a');
 });
 label('rotar','ROTAR',918,14,1110,260,a,'Race',.021,830);
 label('strobos','strobos',918,296,1018,213,b,'Detail',.036,780);
 patch('engine',16,589,1183,252,()=>{
  if(pearl){
   txt('POWERED',3,6,34,29,black,520);
   txt('U',2,40,13,50,a,920,'serif');txt('NION',15,58,28,32,a,850,'serif');
   txt('S',46,39,10,51,a,920,'serif');txt('AVIOR',56,57,40,33,a,840,'serif')
  }else{txt('supported  by',5,8,49,19,a,580,'Detail',.076);txt('STROBRAMS',4,39,92,51,a,900,'Race',.054)}
 });
 label('cluster','CLUSTER',1226,589,796,177,b,'serif',.018,700);
 label('dance','Dark / Dance',16,873,799,142,white,'serif',.141,840);
 label('view',"View-Cam’s",839,869,879,147,b,'Detail',0,485);
 label('eco','eco-jet',12,1036,641,135,white,'Detail',.23,510);
 label('tea','tea party',688,1036,675,128,white,'serif',.21);
 label('koe','koekᐟ',1404,1036,588,123,pearl?red:'#9de8ff','Detail',.16);
 patch('shinano',12,1188,934,235,()=>{
  if(pearl)txt('Afternoon light',4,19,87,48,black,460,'serif',.48);
  else{txt('OPTICS',1,5,53,32,b,510,'Detail',.151);path([[1,44],[98,44]],b,3);txt('SHINANO',2,53,88,42,b,800,'Detail',.06)}
 });
 label('sakura',pearl?'CIBRO':'SakuraPoint',968,1190,700,145,a,pearl?'Detail':'serif',.024,820);
 label('driver',pearl?'▣  K.L.RANDOLL':'▣  N.SHINJYO',976,1360,688,106,b,'Detail',0,580);
 label('union','Union Savior',14,1470,830,137,a,'serif',0,850);
 label('band','CLUSTER',875,1498,689,159,b,'serif');
 label('track','MAXIMUM',15,1655,696,119,pearl?'#e8dec1':'#292831','Race');
 label('letter','SOLID',751,1686,461,109,pearl?'#e7dbab':'#282727','Detail',.12);
 label('wide','WIDE-CROSS',1253,1693,750,86,b,'Race',.17);
 label('vintage','– vintage craft –',20,1831,647,98,b,'Detail',.08);
 label('green','◀ Green Scale ▶',735,1840,644,99,b,'Detail');
 label('night','Night',1463,1828,543,149,b,'Race');
 patch('bird',1787,1212,242,307,()=>{
  for(const s of [1,-1])path([[0,89],[31,56],[16,60],[43,24],[22,38],[47,2],[5,31],[0,58]].map(([x,y])=>[50+s*x,y]),accent)
 });
 patch('bolt',1757,806,274,199,()=>{
  if(pearl){
   path([[1,88],[54,51],[51,57],[99,36],[99,51]],'#11343b');
   path([[1,88],[61,34],[54,46],[99,21],[99,39]],'#e30923')
  }
 });
 patch('strips',1696,1178,69,302,()=>{
  if(pearl){
   path([[0,0],[57,0],[57,100],[0,100]],'#153139');
   path([[43,0],[100,0],[100,100],[43,100]],'#db0d20')
  }
 });
 const D=(g,id,F,n=14,k=9,offset=Y,lift=.0038)=>{
  if(race){n=Math.ceil(n*.6);k=Math.ceil(k*.53)}
  const [x,y,w,h]=fields[id];
  const o=grid(g,ink,n,k,(u,v)=>add(F(u,v),mul(offset,lift)));
  const uv=o.geometry.getAttribute('uv');
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+w*uv.getX(i))/2048,1-(y+h*(1-uv.getY(i)))/2048);
  return o;
 };
 D.ink=ink;return D;
}
const signpow=(a,b)=>Math.sign(a)*Math.pow(Math.abs(a),b);
function weldTube(g,m,F,n=36,k=7){
 const o=grid(g,m,n,k,F);weldSeam(o,n,k);return o
}
const AXLES=[[1.55,.286,2.321,.436],[1.55,.286,1.722,.436],[1.637,.45,-1.976,.566]];
function wheels(root,M,D,rig,race){
 twin(root,'Axle_bank',(g,s,tag)=>{
  for(const [i,[x,r,z,width]] of AXLES.entries()){
   const f=i<2,w=width*.5;
   const kn=group(g,'Knuckle_'+tag+(i+1),[x,r,z]);
   if(f)rig.steering.push({group:kn,sign:s,ratio:i?.712:1});
   const t=group(kn,'Wheel_'+tag+(i+1));rig.wheels.push({group:t,radius:r});
   const j=(a,b=0,c=0)=>[w+a*r,b*r,c*r];
   const steps=f?64:74;
   spun(t,M.tyre,E,[[-w,.671],[-w,.865],[-w+.017*r,.961],[-w+.042*r,.989],[-w+.115*r,.997],[0,1],[w-.119*r,.997],[w-.059*r,.993],[w-.017*r,.977],[w,.912],[w+.006*r,.86],[w,.689]].map(([a,b])=>[a,b*r]),X,steps);
   if(!race)for(let k of [-1,1]){
    hoop(t,M.edge,[k*w,0,0],r*.72,.007*r,X,steps,5);hoop(t,M.edge,[k*w,0,0],r*.937,.004*r,X,steps,5);
   }
   const arc=(a,b,o,h)=>[w+o*r,Math.cos(a)*b*r,Math.sin(a)*b*r];
   D(t,'letter',(u,v)=>arc(s*(.5-u)*1.163,.768+.156*v,.012),32,3,X,.0008);
   for(let k of [-1,1]){
    const F=(u,v)=>arc(k*(1.63+.639*u),.843+.019*v,.015);
    grid(t,M.print,race?11:31,1,F);
   }
   D(t,"track",(u,v)=>arc(pi+s*(.5-u)*1.759,.763+.125*v,.011),31,3,X,.001);const spin=(m,A)=>spun(t,m,E,A.map(([a,b])=>[w+a*r,b*r]),X,steps-6);
   spin(M.black,[[-1.15,.15],[-.34,.646],[-.041,.718],[.004,.702],[.008,.65]]);
   spin(M.wheel,[[-.453,.651],[-.096,.684],[-.017,.694],[.005,.684],[.014,.667],[.004,.644],[-.021,.634],[-.255,.616],[-.291,.481]]);
   hoop(t,M.wheel,j(.004),r*.677,.011*r,X,steps,6);
   cyl(t,M.dark,j(-.345),.611*r,.107*r,X,46);cyl(t,M.nickel,j(-.277),r*.53,r*.036,X,32);
   cyl(t,M.gap,j(-.246),r*.284,r*.032,X,24);
   if(!race){
    hoop(t,M.nickel,j(-.243),.506*r,.011*r,X,49);
    box(kn,M.red,j(-.218,.076,-.52),[.082*r,.292*r,.12*r],.01);
   }
   for(let n=0;n<(f?5:4);n++){
    const p=group(t,'Rotor_blade');p.rotation.x=n*tau/(f?5:4);
    const B=(u,v)=>{
     const [b,a,d,x]=at([[.133,-.66,.72,-.04],[.264,-.322,.334,-.082],[.513,-.205,.198,-.114],[.608,-.256,.244,-.109],[.65,-.269,.261,-.035]],v);
     const ang=(a+(d-a)*u)*s*(f?1.09:1.235);
     return j(x+.043*Math.sin(pi*u)-.052*u,b*Math.cos(ang),b*Math.sin(ang))
    };
    sheet(p,M.wheel,7,11,B,[-.109*r,0,0],X,M.wheel);
    if(!race){
     seam(p,M.wheel,v=>B(0,v),.008*r,11);
     for(let k=0;k<3;k++)cyl(p,M.gap,j(-.239,.392*Math.cos(.417+.211*k),.392*Math.sin(.417+.211*k)),r*.032,.007,X,7);
     cyl(p,M.dark,j(-.027,.177),r*.028,.021,X,8);
    }
   }
   cyl(t,M.wheel,j(-.084),.197*r,.179*r,X,32);hoop(t,M.wheel,j(.014),r*.139,.022*r,X,38);
   cyl(t,M.black,j(.018),.119*r,.021*r,X,12);cyl(t,M.dark,j(.021),.084*r,.021*r,X,8);
   const J=x-w;
   cyl(kn,M.carbon,[-w+.01,0,0],r*(f?.559:.72),r*.164,X,36);
   cyl(kn,M.dark,[-w-.033,0,0],r*(f?.344:.456),.038,X);
   cyl(kn,M.black,[-w-.071,0,0],r*.194,.057,X,20);
   if(!race)for(let n=0;n<6;n++)cyl(kn,M.nickel,[-w-.051,.291*r*Math.cos(tau*n/6),.291*r*Math.sin(tau*n/6)],.011,.023,X,6);
   if(f){
    cyl(g,M.dark,[J-.113,.265,z],.051,.23,X,17);
    box(g,M.carbon,[1.189,.286,z],[.171,.268,.381],.049);
    for(let k of [-1,1])rod(g,M.nickel,[1.108,.286,z+.148*k],[J-.055,.265,z],.022);
   }else{
    for(let dy of [.243,.462])for(let k of [-1,1])
     rod(g,M.carbon,[.277,dy,-1.94+k*.51],[J-.067,.381,z],.043,12,.027);
    cyl(g,M.dark,[.889,.421,z],.078,.998,X,22);
   }
  }
 })
}
function lacquer(race){
 const m={
  shell:paint('Composite pearl paint',0xf6f5f1,.29,.25),
  flank:paint('Fairing return',0xe2e5ec,.39,.273),
  metal:paint('Turbine nacelle',0xf0f0ed,.45,.249),
  collar:paint('Pivot collar',0xb90815,.515,.217),
  line:paint('Livery accent',0xcc0310,.426,.232),
  stripe:paint('Livery stripe',0x092d38,.381,.252),
  navy:paint('Lower air splitter',0x071936,.502,.277),
  cavity:material('Duct lining',0x282732,.31,.467),
  emerald:paint('Recess glass',0x007448,.502,.141),
  cell:material('Buried circuits',0x12a35b,.571,.266),
  tracery:material('Inset traces',0x034c39,.51,.317),
  teal:material('Turbine recess',0x006965,.716,.245),
  signal:paint('Corner lens',0xc81702,.485,.181),
  yellow:paint('Machined vanes',0xf7c865,.824,.263),
  white:paint('Brilliant white',0xf0f3ff,.401,.292),
  red:paint('Candy racing red',0xb10b24,.566,.241),
  ruby:paint('Tail lamps',0x96051a,.393,.211),
  print:material('Red ink',0x901124,.061,.461),
  shade:material('Dark red return',0x560414,.467,.36),
  glass:paint('Canopy',0x006661,.317,.114),
  reflector:material('Cut bronze reflector',0xe58c27,.612,.208,{emissive:0xe58518,emissiveIntensity:.087}),
  piston:material('Satin chrome',0xd6d5d9,.535,.294,{emissive:0x9ca8c6,emissiveIntensity:.178}),
  gold:paint('Amber optical coating',0xee9110,.719,.191),
  brass:material('Brass',0xb36a24,.734,.272),
  lens:paint('Amber lenses',0xee9209,.618,.137),
  led:material('Light filaments',0xffce73,.61,.22,{emissive:0xff9b19}),
  core:material('Turbine glow',0x370c0b,.451,.319,{emissive:0xff530f}),
  nickel:material('Brushed aluminium',0xaeb4c2,.796,.31),
  chrome:material('Polished edge',0xdce4f2,.878,.219),
  carbon:material('Carbon laminate',0x13151c,.315,.452),
  wheel:paint('Graphite wheels',0x535360,.762,.306),
  dark:material('Gunmetal',0x41404a,.754,.342),
  tyre:material('Slick rubber',0x0d0d10,.033,.575),
  edge:material('Embossed rubber',0x1e1e22,.035,.512),
  black:material('Light trap',0x050710,.107,.496),
  gap:material('Panel joints',0x21222c,.33,.41),
  seat:material('Deep marine Alcantara',0x0b2543,.03,.591),
  trim:material('Harness',0x1e5371,.19,.413),
  pilot:material('Instrument cluster',0x34bece,.17,.239,{emissive:0x00c5e1,emissiveIntensity:.3})
 };
 Object.assign(m.glass,{opacity:.586,transparent:true,depthWrite:false,clearcoat:1,clearcoatRoughness:.068,side:T.FrontSide});
 Object.assign(m.lens,{opacity:.47,transparent:true,depthWrite:false,side:T.FrontSide});
 m.lens.emissive.setHex(0xff9a0b);m.ruby.emissive.setHex(0xc1071a);
 m.white.clearcoat=.393;m.red.clearcoat=.84;
 if(race){
  m.edge=m.tyre;m.brass=m.gold;m.gap=m.black;m.cool=m.white;m.chrome=m.nickel;
  for(const a of Object.values(m))if(a.isMeshPhysicalMaterial)a.clearcoat=0
 }
 return m;
}
export function createIssuxark({merge=true,race=false,livery='white'}={}){
 return sampleCarBody(race,()=>{
  const model=group(null,'Issuxark_00_X3II'),M=lacquer(race),D=graphics(race,true);
  const rig={wheels:[],steering:[],nozzles:[],motion:[],lamps:[]};
  for(const build of [wheels,cockpit,front,rear,exhaust,blades,engine])build(model,M,D,rig,race);
  if(merge){
   const keep=new Set([rig.cockpit,...rig.wheels.map(w=>w.group),...rig.steering.map(w=>w.group),...rig.motion.map(o=>o.h)]);
   model.updateMatrixWorld(true);
   for(const p of [...rig.lamps,...rig.nozzles]){
    const v=p.parent.localToWorld(V(...p.pt));
    while(!keep.has(p.parent)&&p.parent!==model)p.parent=p.parent.parent;
    p.pt=p.parent.worldToLocal(v).toArray();
   }
   compact(model,keep);
  }
  const maps={white:D.ink.map},glass=[];
  model.traverse(o=>{if(o.material===M.glass)glass.push(o)});
  M.glass.vertexColors=true;M.glass.color.set(0xffffff);
  function setLivery(name){
   const p=name!=='red';name=p?'white':'red';
   if(name===rig.livery)return;
   rig.livery=name;
   if(!maps[name])maps[name]=graphics(race,p).ink.map;
   D.ink.map=maps[name];
   for(const [key,w,r] of [
    ['shell',0xfbfaf5,0xd51112],['flank',0xe8ebef,0x9b050b],['metal',0xe9ebef,0xc40c12],
    ['wheel',0xd9a632,0x615d58],['collar',0xc60c1e,0xffda10],['line',0xdd0b18,0xffd208],
    ['stripe',0x0c2335,0x160f16],['navy',0x071d32,0x090912],['red',0xcb0817,0xe41216],
    ['reflector',0xff8405,0xffdd08],['lens',0xff9906,0xffed14],['led',0xffbd27,0xffec35],
    ['signal',0xe32408,0xffdb0b],['print',0xfbeed0,0x241e1c],['seat',0x056746,0x391522],
    ['trim',0x70d17d,0xdf3030],['core',0x00c4fe,0xff5214]
   ])M[key].color.setHex(p?w:r);
   M.shell.metalness=p?.315:.339;M.metal.metalness=p?.51:.419;
   M.glass.opacity=p?.696:.684;
   M.led.emissive.setHex(p?0xffab06:0xffed18);M.core.emissive.setHex(p?0x16ceff:0xff4e10);
   for(const obj of glass){
    const g=obj.geometry,P=g.attributes.position,vc=g.attributes.color||new T.BufferAttribute(new Float32Array(P.count*3),3);
    const a=new T.Color(p?0x009e38:0x333357),b=new T.Color(p?0x0085ae:0x6f74aa),c=new T.Color();
    for(let i=0;i<P.count;i++){
     const z=P.getZ(i)+(merge?rig.cockpit.position.z:0);
     c.copy(a).lerp(b,smooth(z,.46,2.12));
     vc.setXYZ(i,c.r,c.g,c.b);
    }
    if(!g.attributes.color)g.setAttribute('color',vc);vc.needsUpdate=true
   }
  }
  function animate({distance=0,steer=0,extension=0,aero=0,headlights=false}={}){
   const a=smooth(aero),b=lim(extension);rig.boost=smooth(b,.65,1);
   steer=T.MathUtils.clamp(steer,-.26,.26);
   for(const p of rig.wheels)p.group.rotation.x=distance/p.radius-.31;
   for(const p of rig.steering)p.group.rotation.y=p.sign*p.ratio*steer;
   rig.cockpit.rotation.set(0,steer*.124,-steer*1.175,'YXZ');
   for(const {h,fn,origin} of rig.motion){
    const [delta,rot,sc]=fn(b,a);
    h.position.set(...add(origin,delta));if(rot)h.rotation.set(...rot);if(sc)h.scale.set(...sc)
   }
   M.led.emissiveIntensity=headlights?3.45:.321;M.lens.emissiveIntensity=headlights?1.58:.207;
   M.core.emissiveIntensity=.024+.739*rig.boost;M.ruby.emissiveIntensity=.671+.163*rig.boost;
   M.signal.emissive.copy(M.signal.color).multiplyScalar(headlights?.67:.105)
  }
  setLivery(livery);animate();return {model,animate,rig,materials:M,setLivery}
 })
}
// The cockpit rotates inside a bearing coaxial with the front of the spine.
function cockpit(root,M,D,rig,race){
 const origin=[0,1.027,-.125];
 rig.cockpit=group(root,'Cockpit_bank',origin);
 const nod=group(rig.cockpit,'Rake');nod.rotation.x=.086;
 const g=group(nod,'Capsule',mul(origin,-1));
 const ring=group(root,'Roll_bearing');
 spun(ring,M.collar,origin,[[-.193,.467],[-.178,.532],[-.151,.545],[.031,.545],[.046,.537],[.055,.511],[.051,.494],[.021,.488],[-.168,.48]],Z,76);
 cyl(ring,M.black,[0,1.027,-.153],.508,.131,Z,72);
 for(const z of [-.092,-.063,-.025])hoop(ring,z===-.063?M.nickel:M.gap,[0,1.027,z],.461,.013,Z,68);
 const A=[[-.21,.414,1.102,1.487,.388],[-.041,.43,1.118,1.484,.389],[.165,.426,1.059,1.498,.348],
  [.36,.402,.996,1.502,.302],[.558,.384,.961,1.485,.27],[.782,.36,.934,1.448,.258],
  [1.071,.341,.922,1.395,.248],[1.482,.311,.915,1.296,.239],[1.931,.271,.911,1.17,.212],
  [2.347,.214,.927,1.052,.179],[2.588,.163,.923,1.004,.144],[2.813,.097,.909,.967,.083],[3.018,.006,.898,.901,.009]];
 // Interpolate station parameters in z so that trim and painted masks share the glazing boundary.
 const pos=(z,phi)=>{
  const [,w,y,h,drop]=profile(A,z);
  return [w*Math.sin(phi),y+(h-y)*Math.max(0,Math.cos(phi))**.897,z]
 };
 const canopy=(u,v)=>{
  const t=2*u-1,k=Math.abs(t),start=.075+.287*k*k,end=2.395+.09*k-.22*Math.exp(-k*k*7);
  return pos(start+(end-start)*v,pi*.5*t)
 };
 const win=grid(g,M.glass,race?32:68,race?35:80,canopy,true);win.renderOrder=3;win.castShadow=false;
 for(let k of [0,1])seam(g,M.black,t=>canopy(t,k),.011,41);
 const rail=(z,t)=>{
  const [,w,y,h,drop]=profile(A,z);
  return at([[w,y,z],[1.038*w,y-.144*drop,z],[w*1.061,y-.393*drop,z],[w*.961,y-.673*drop,z],[w*.691,y-.954*drop,z],[0,y-drop,z]],t)
 };
 twin(g,'Window_sill',(q,s)=>{
  sheet(q,M.shell,16,78,(u,v)=>rail(-.204+3.222*v,u*.398),[-.023,-.01,0],X,M.flank);
  sheet(q,M.navy,18,74,(u,v)=>rail(-.204+3.222*v,.394+.606*u),[-.01,.026,0],down);
  seam(q,M.carbon,t=>rail(.362+t*2.12,.003),.008,53);
  for(let k of [0,1]){
   const cap=(u,v)=>{
    let x=canopy(.5+.5*u,k)[2];return pos(x+v*((k?3.018:-.188)-x),u*pi/2)
   };
   sheet(q,M.shell,27,26,cap,[0,-.029,0],Y,M.flank);
  }
  D(q,'driver',(u,v)=>rail(1.43+(.5-u)*s*.419,.334-.207*v),18,5,X);
  D(q,'union',(u,v)=>rail(.766+(.5-u)*s*.381,.306-.245*v),14,5,X);
  D(q,'green',(u,v)=>rail(2.236+(.5-u)*s*.368,.332-.258*v),17,5,X);
  D(q,'emblem',(u,v)=>{
   const z=.261+(.5-u)*s*.273,y=.959+(v-.5)*.27;
   const [,w,h,,depth]=profile(A,z);
   const k=lim((h-y)/depth);
   const dx=1+.198*k-.215*k*k;
   return [w*dx+.01*k,y,z]
  },20,17,X,.018);
  bore(q,M,[.429,1.086,.136],.022,X);
 });
 const nose=(u,v)=>pos(2.745-.444*v,(u-.5)*1.09);
 D(g,'number',nose,19,24,Y,.006);
 bore(g,M,[0,.96,2.841],.026,Y);
 // Underside with a narrow, fixed aerodynamic mounting for the front axle.
 skin(g,M.navy,32,[[-.167,.911,.337,.152,0,.616],[.18,.859,.354,.138,0,.718],[.68,.81,.303,.105,0,.714],[1.515,.803,.244,.081,0,.671],[2.165,.823,.16,.065,0,.651],[2.831,.892,.03,.029,0,.755]]);
 const tint=group(g,'Controls',[0,.369,.747]);tint.scale.set(1.023,1.009,.987);cabin(tint,M);
 skin(root,M.navy,28,[[1.989,.387,.026,.034,0,.646],[2.147,.423,.081,.117,0,.633],[2.34,.44,.077,.154,0,.65],[2.507,.447,.047,.125,0,.62],[2.606,.497,.016,.054,0,.72]]);
 ball(root,M.dark,[0,.554,2.37],.112,.056,.22);
 // Fixed forward fin and air scoop.
 skin(root,M.shell,38,[[-.258,1.527,.14,.109],[-.094,1.581,.128,.194],[.044,1.614,.107,.195],[.213,1.69,.091,.165],[.462,1.819,.022,.039]]);
 skin(root,M.gap,18,[[.185,1.713,.063,.119],[.31,1.75,.047,.086],[.465,1.817,.011,.03]]);
 twin(root,'Scoop_cheek',(q,s)=>{
  const crest=surf([[[.462,1.061,-.109],[.417,1.165,.082],[.34,1.243,.18],[.3,1.299,.278]],
  [[.257,1.464,-.152],[.265,1.441,-.024],[.249,1.421,.084],[.235,1.403,.149]],
  [[.079,1.739,-.164],[.094,1.716,-.081],[.094,1.694,.01],[.079,1.68,.064]]]);
  sheet(q,M.shell,16,20,crest,[-.03,-.024,0],X,M.flank);
  bore(q,M,[.332,1.295,.133],.017,X)
 });
}
function cabin(g,M){

 box(g,M.seat,[0,.705,-.141],[.443,.561,.134],.059,[-.351,0,0]);
 box(g,M.edge,[0,.71,-.098],[.368,.451,.119],.047,[-.344,0,0]);
 box(g,M.trim,[0,.935,-.265],[.285,.232,.175],.066,[-.216,0,0]);
 box(g,M.seat,[0,.93,-.213],[.266,.201,.114],.05,[-.16,0,0]);
 box(g,M.seat,[0,.508,.149],[.392,.105,.48],.046,[.089,0,0]);
 box(g,M.carbon,[0,.609,.87],[.489,.143,.286],.059);
 box(g,M.seat,[0,.674,.757],[.338,.18,.158],.048,[.266,0,0]);
 box(g,M.black,[0,.698,.668],[.272,.107,.017],.005,[.266,0,0]);
 for(let j=-3;j<4;j++)box(g,j==0?M.led:M.pilot,[.032*j,.724,.66],[.018,.006,.009],.002);
 rod(g,M.dark,[0,.61,.97],[0,.693,.482],.033);
 const yoke=group(g,'Yoke',[0,.702,.467]);yoke.rotation.x=.265;
 box(yoke,M.carbon,E,[.306,.075,.05],.015);box(yoke,M.wheel,[0,0,-.022],[.116,.104,.028],.012);
 cyl(yoke,M.black,[0,0,-.036],.032,.01,Z,16);
 twin(g,'Bucket',(q,s)=>{
  const lateral=surf([
    [[.139,.867,-.261],[.188,.844,-.061],[.203,.656,.178],[.169,.565,.412]],
    [[.182,.868,-.288],[.23,.861,-.042],[.239,.698,.171],[.2,.569,.437]],
    [[.193,.616,-.214],[.241,.604,.034],[.23,.549,.251],[.196,.49,.469]]]);
  sheet(q,M.seat,16,9,lateral,[0,-.031,0],Y);
  seam(q,M.trim,u=>lateral(u,.311),.0056,25);
  pipe(q,M.trim,[[.088,.854,-.119],[.11,.681,-.012],[.064,.547,.121]],.021,true);
  box(yoke,M.black,[s*.151,.003,0],[.045,.174,.049],.019,[0,0,-s*.104]);
  for(let i=0;i<3;i++)cyl(yoke,[M.pilot,M.ruby,M.led][i],[s*(.07+i*.024),.014,-.027],.008,.005,Z,8)
 });
}
// Thin two-storey front bridge, separate nacelles and moulded optical inserts.
function front(root,M,D,rig,race){
 twin(root,'Front',(g,s,tag)=>{
  const lower=surf([
   [[0,.178,2.098],[.417,.165,2.031],[.953,.153,1.904],[1.127,.173,1.762]],
   [[0,.264,2.391],[.485,.245,2.355],[.927,.234,2.283],[1.128,.222,2.329]],
   [[0,.213,2.637],[.491,.197,2.701],[.847,.186,2.778],[1.116,.181,2.881]],
   [[0,.166,2.702],[.595,.157,2.781],[.907,.146,2.858],[1.105,.121,3.133]]
  ]);
  sheet(g,M.shell,38,21,lower,[0,-.051,0],Y,M.flank);
  seam(g,M.flank,t=>lower(t,1),.008,36);
  const upper=surf([
   [[0,.346,2.244],[.238,.326,2.216],[.454,.37,2.123],[.916,.422,1.951],[1.134,.537,1.649]],
   [[0,.456,2.384],[.24,.384,2.357],[.483,.409,2.307],[.873,.432,2.202],[1.126,.495,2.128]],
   [[0,.442,2.43],[.222,.404,2.429],[.612,.388,2.434],[.917,.382,2.467],[1.122,.373,2.516]],
   [[0,.403,2.46],[.231,.348,2.461],[.603,.353,2.48],[.934,.332,2.543],[1.11,.286,2.665]]
  ]);
  sheet(g,M.shell,35,21,upper,(u,v)=>[0,-.041-.02*v,0],Y,M.flank);
  seam(g,M.shell,t=>upper(t,1),.009);
  D(g,'strobos',(u,v)=>upper(.616+(u-.5)*s*.322,.677-.31*v+.082*(u-.5)*s),23,14);
  for(let i of [.35,.847])bore(g,M,upper(i,.874),.019);
  D(g,'wide',(u,v)=>lower(.507+(u-.5)*s*.26,.734-v*.087),18,4);
  const corner=(u,v)=>lower(.526+(.111+.012*v)*(2*u-1)*(1-v),1-.212*v);
  sheet(g,M.gold,8,7,(u,v)=>add(corner(u,v),[0,.018+.061*Math.sin(pi*u)*Math.sin(pi*v),.011]),[0,-.013,0]);
  // Both shells have a rising outboard crease and a clearly defined wheel arch.
  const hood=(u,v)=>{
   const [xi,zi,yi,xp,zp,yp,xo,zo,yo,bulge]=at([
    [1.067,3.212,.213,1.601,2.957,.338,1.671,2.896,.349,.006],
    [1.081,2.946,.388,1.638,2.781,.484,1.748,2.68,.416,.011],
    [1.096,2.616,.554,1.639,2.501,.622,1.765,2.501,.561,.023],
    [1.103,2.312,.674,1.642,2.322,.722,1.759,2.315,.604,.026],
    [1.116,2.018,.757,1.642,2.018,.809,1.761,2.015,.436,.016],
    [1.141,1.802,.804,1.632,1.767,.845,1.757,1.771,.596,.014],
    [1.163,1.623,.829,1.633,1.591,.868,1.75,1.597,.567,.007],
    [1.199,1.531,.775,1.653,1.433,.825,1.738,1.427,.356,.006],
    [1.204,1.354,.324,1.669,1.312,.384,1.707,1.301,.311,.002]
   ],v);
   if(u<=.7){let k=u/.7;return [xi+k*(xp-xi),yi+(yp-yi)*k+bulge*Math.sin(pi*k),zi+k*(zp-zi)]}
   const k=(u-.7)/.3;
   return at([[xp,yp,zp],[xp+(xo-xp)*.454,yp-(yp-yo)*.124,zp+(zo-zp)*.37],[xo-.018,yp-(yp-yo)*.592,zp+(zo-zp)*.85],[xo,yo,zo]],k)
  };
  sheet(g,M.shell,30,64,hood,[0,-.028,0],Y,M.flank);
  seam(g,M.shell,t=>hood(.7,t),.009,42);
  sheet(g,M.shell,43,9,(u,v)=>{
   const [x,y,z]=hood(0,u);
   return [x+.012*v,y+(Math.min(y-.002,.19)-y)*v,z-.024*v]
  },[.036,0,0],negX,M.flank);
  // Horizontal cylinder behind each front wheel pair.
  const h=hinge(rig,g,'Front_wing_'+tag,[1.429,.793,1.55],(b,a)=>[[0,.027*a,0],[-.173*a,0,0]]);
  cyl(h,M.metal,[1.399,.808,1.558],.088,.484,X,36);
  for(let k of [1.159,1.622]){
   cyl(h,M.flank,[k,.808,1.558],.093,.025,X,33);bore(h,M,[k-.014,.808,1.558],.055,negX)
  }
  const flap=surf([[[1.216,.33,1.339],[1.47,.374,1.339],[1.735,.386,1.358]],[[1.23,.381,1.041],[1.423,.398,1.036],[1.701,.414,1.038]]]);
  sheet(h,M.navy,13,9,flap,[0,-.061,0]);
  D(h,'eco',(u,v)=>flap(.495+s*(u-.5)*.796,.519+(v-.5)*.432),13,6);
  const edge=surf([[[1.721,.34,1.42],[1.743,.372,1.221],[1.701,.414,1.038]],[[1.683,.102,1.376],[1.691,.175,1.217],[1.687,.292,1.047]]]);
  sheet(h,M.navy,13,7,edge,[-.441,0,0],X,M.carbon);
  D(h,'tea',(u,v)=>edge(.496+(u-.5)*s*.813,.501-.426*v),17,6,X);
  // Swept turn-indicator and yellow moulded headlight. Small facets behind a smooth glass.
  const chin=surf([
   [[1.053,.234,3.237],[1.235,.235,3.155],[1.646,.227,2.946],[1.75,.227,2.714],[1.762,.232,2.598]],
   [[1.045,.148,3.358],[1.239,.132,3.269],[1.645,.108,3.051],[1.758,.103,2.761],[1.765,.1,2.587]],
   [[1.107,.078,3.269],[1.268,.066,3.186],[1.645,.066,2.979],[1.737,.072,2.733],[1.73,.078,2.589]]
  ]);
  sheet(g,M.navy,38,9,chin,[-.043,0,-.14],Z,M.carbon);
  slab(g,M.carbon,[[1.074,3.241],[1.657,2.921],[1.716,2.599],[1.187,2.588],[1.181,1.366],[1.106,1.387]],.083,.076,.009);
  const beam=surf([
   [[1.174,.211,3.207],[1.243,.193,3.179],[1.46,.188,3.064],[1.637,.19,2.963],[1.738,.198,2.759],[1.765,.209,2.601]],
   [[1.198,.254,3.189],[1.276,.285,3.151],[1.47,.317,3.048],[1.636,.339,2.959],[1.737,.348,2.774],[1.766,.359,2.614]]
  ]);
  sheet(g,M.reflector,36,9,beam,[-.018,-.006,-.039],Z,M.signal);
  const lens=(u,v)=>add(beam(u,v),[.006+.006*u,.004,.009+.01*Math.sin(pi*v)]);
  grid(g,M.lens,race?12:41,7,lens).renderOrder=2;
  for(let v of [.155,.77])seam(g,M.led,t=>add(beam(.019+t*.958,v),[.003,0,.007]),.006,29);
  if(!race)for(let i=1;i<19;i++){
   const u=i/19;seam(g,M.gold,t=>add(beam(u,t),[.006,0,.006]),.0035,6);
   if(i<12)ball(g,M.led,add(beam(u,.46),[.004,0,.007]),.012,.015,.009,9)
  }
  grid(g,M.signal,17,5,(u,v)=>add(beam(.611+.385*u,v),[.013,0,.008]));
  const sill=surf([[[1.067,.219,3.222],[1.421,.303,3.061],[1.639,.337,2.951],[1.739,.347,2.768],[1.763,.343,2.606]],
    [[1.073,.255,3.159],[1.413,.376,2.982],[1.643,.4,2.876],[1.748,.424,2.694],[1.761,.431,2.612]]]);
  sheet(g,M.shell,25,6,sill,[-.014,-.022,-.039],Z);
  D(g,'cluster',(u,v)=>hood(.392+s*(u-.5)*.349,.071+.061*v),21,9,[0,.79,.63],.0063);
  D(g,'koe',(u,v)=>hood(.311+s*(u-.5)*.439,.655+v*.041),14,7);
  D(g,'bolt',(u,v)=>hood(.702*u,.257+.333*v),24,17,Y,.006);
  D(g,'strips',(u,v)=>hood(.694+v*.305,.388+.064*u+.077*v),8,24,[.79,.63,0],.0051);
  for(let u of [.052,.597])bore(g,M,hood(u,.068),.014,Y);
  rig.lamps.push({parent:g,pt:beam(.401,.453),size:.346,color:0xffcb3d})
 });
}
// Rear platform and faired rear slicks.
function rear(root,M,D,rig,race){
 skin(root,M.navy,38,[[-2.725,.484,.426,.204,0,.68],[-2.443,.445,.606,.293,0,.65],[-2.093,.473,.797,.331,0,.54],[-1.561,.502,.826,.303,0,.53],[-.796,.596,.631,.313,0,.51],[-.279,.752,.438,.257,0,.654]]);
 skin(root,M.flank,43,[[-2.541,.764,.588,.286,0,.689],[-2.116,.783,.841,.238,0,.677],[-1.476,.745,.762,.243,0,.57],[-.816,.744,.646,.233,0,.59],[-.277,.858,.514,.359,0,.629]]);
 spun(root,M.shell,[0,1.026,0],[[-.627,.373],[-.564,.471],[-.481,.528],[-.32,.546],[-.282,.539]],Z,68);
 cyl(root,M.dark,[0,1.026,-.611],.385,.074,Z,49);
 cyl(root,M.collar,[0,1.026,-.624],.328,.128,Z,56);
 box(root,M.gap,[0,.919,-1.387],[1.02,.26,1.686],.135);
 twin(root,'Flank',(g,s,tag)=>{
  const wing=surf([
   [[.46,1.016,-.262],[.73,1.048,-.538],[.874,1.045,-.609],[1.203,1.054,-.753],[1.595,1.077,-.902],[1.765,1.114,-.904]],
   [[.47,1.04,-.64],[.711,1.063,-.755],[.935,1.057,-.834],[1.252,1.062,-.984],[1.6,1.084,-1.096],[1.75,1.166,-1.063]],
   [[.463,1.073,-1.145],[.711,1.036,-1.151],[.935,1.022,-1.204],[1.252,1.051,-1.263],[1.561,1.116,-1.315],[1.717,1.242,-1.361]],
   [[.455,1.107,-1.684],[.688,1.05,-1.68],[.902,1.054,-1.69],[1.204,1.091,-1.732],[1.579,1.161,-1.789],[1.717,1.294,-1.797]],
   [[.437,1.106,-2.13],[.67,1.087,-2.13],[.927,1.124,-2.139],[1.241,1.135,-2.145],[1.555,1.195,-2.202],[1.731,1.316,-2.262]]
  ]);
  sheet(g,M.shell,38,38,wing,[0,-.064,0],Y,M.flank);
  seam(g,M.shell,t=>wing(t,0),.014,38);
  const skirt=surf([
   [[.524,.977,-.31],[.742,1.016,-.592],[1.129,1.016,-.769],[1.649,1.039,-.963]],
   [[.522,.851,-.427],[.822,.894,-.912],[1.234,.947,-1.126],[1.646,.969,-1.117]],
   [[.51,.705,-.521],[.89,.651,-1.27],[1.208,.696,-1.445],[1.563,.784,-1.293]]
  ]);
  sheet(g,M.navy,23,16,skirt,[0,0,-.104],Z);
  sheet(g,M.flank,25,17,(u,v)=>mix(wing(.319+.667*u,.115),[.755+.967*u,.56,-1.606-.372*u],v),[0,0,-.071],Z);
  D(g,'shinano',(u,v)=>wing(.229-s*(v-.5)*.196,.573+s*(u-.5)*.567),31,12);
  D(g,'sakura',(u,v)=>wing(.706+s*(u-.5)*.241,.086+.090*v),20,6);
  D(g,'bolt',(u,v)=>wing(.377+.604*u,.184+.477*v),31,24);
  D(g,'koe',(u,v)=>{
    const a=.539+(.5-u)*.619*s;return [.544*Math.cos(a),1.026+.546*Math.sin(a),-.404+(.5-v)*.088]
  },15,5,X);
  bore(g,M,wing(.096,.164),.015);
  const arch=(u,v)=>{
   const [z,x,y,w,h]=at([[-.902,1.752,1.131,1.917,.752],[-1.091,1.722,1.188,1.893,.659],[-1.303,1.71,1.22,1.875,.507],[-1.524,1.709,1.258,1.87,.629],[-1.711,1.719,1.293,1.87,.883],[-1.949,1.725,1.316,1.869,.941],[-2.169,1.701,1.284,1.87,.912],[-2.454,1.712,1.15,1.853,.709]],v);
   let zt=z-(1-smooth(v,0,.284))*.233*u;
   return at([[x-.038,y-.048,zt],[x+.008,y,zt],[x+.088,y-.047,zt],[w-.003,y-.184,zt],[w,h,zt]],u)
  };
  sheet(g,M.shell,20,43,arch,[-.044,-.027,0],X,M.flank);
  seam(g,M.shell,v=>arch(.251,v),.0061,33);
  const shroud=surf([
    [[1.411,.984,-1.015],[1.613,1.065,-.911],[1.734,1.109,-.897],[1.846,.973,-.986],[1.912,.773,-1.08]],
    [[1.425,.848,-1.23],[1.616,.884,-1.103],[1.744,.937,-1.017],[1.849,.866,-1.087],[1.912,.673,-1.166]],
    [[1.479,.598,-1.395],[1.589,.617,-1.211],[1.719,.668,-1.134],[1.84,.64,-1.154],[1.885,.515,-1.31]]]);
  sheet(g,M.flank,21,9,shroud,[0,-.043,-.064],Z);
  skin(g,M.navy,27,[[-2.241,.54,.269,.311,1.061,.48],[-1.724,.508,.354,.287,.981,.52],[-1.293,.598,.395,.232,.791,.64],[-.943,.663,.235,.201,.652,.69],[-.521,.701,.136,.123,.521,.84]]);
  // Side cheek rises into the inner corner of the wing.
  const sidewall=surf([
   [[.448,1.028,-.293],[.655,1.005,-.535],[.916,.998,-.707],[1.344,1.024,-.893],[1.647,1.068,-.995]],
   [[.506,.855,-.302],[.703,.856,-.569],[.965,.872,-.788],[1.357,.917,-.968],[1.626,.941,-1.101]],
   [[.461,.653,-.331],[.651,.642,-.631],[.946,.641,-.946],[1.218,.676,-1.197],[1.541,.73,-1.327]],
   [[.419,.527,-.33],[.612,.474,-.724],[.797,.397,-1.028],[1.142,.351,-1.316],[1.397,.342,-1.51]]
  ]);
  sheet(g,M.flank,29,21,sidewall,[-.146,0,-.083],Z);
  D(g,'wide',(u,v)=>sidewall(.149+(.5-u)*s*.21,.718-.143*v),17,4,[.81,0,.53]);
  
  D(g,'strips',(u,v)=>arch(.051+.942*v,.531+.092*u+.074*v),9,33,[.73,.62,0],.007);
  D(g,'bird',(u,v)=>arch(.976-.121*v,.326+(.5-u)*s*.099),13,9,X,.007);
  skin(g,M.navy,31,[[-1.578,.359,.138,.136,1.65,.47],[-1.428,.351,.218,.156,1.692,.47],[-1.111,.337,.255,.152,1.723,.572],[-.782,.31,.201,.116,1.729,.601],[-.461,.288,.079,.069,1.729,.684],[-.291,.281,.003,.013,1.735,.701]]);
  skin(g,M.flank,34,[[-1.471,.565,.16,.164,1.667,.794],[-1.246,.614,.191,.231,1.708,.827],[-.938,.604,.169,.188,1.743,.774],[-.733,.515,.124,.132,1.742,.804],[-.488,.405,.021,.031,1.731,.824]]);
  const P=[[-1.473,1.907,.504],[-1.326,1.948,.5],[-1.111,1.977,.482],[-.91,1.956,.45],[-.782,1.93,.421],[-.533,1.846,.382],[-.312,1.74,.294]];
  D(g,'dance',(u,v)=>{
   const [z,x,y]=profile(P,-1.061+(.5-u)*s*.706);return [x+.007,y-.144+v*.098,z]
  },26,5,X);
  // Transverse rear pods. Text is wrapped continuously around each tapered barrel.
  const beam=(u,v)=>{
   const a=-.321+3.14159*v,r=.236+.108*u;
   return [.638+1.316*u,1.106+u*.127+r*Math.sin(a),-2.193-u*.091+r*Math.cos(a)]
  };
  spun(g,M.flank,[0,1.106,-2.193],[[.525,.012],[.542,.201],[.586,.223],[.697,.225],[.719,.013]],X);
  weldTube(g,M.shell,(u,v)=>beam(v,2*u),race?24:66,12);
  for(let k of [0,1]){seam(g,M.flank,t=>beam(k,t*2),.011,53);cyl(g,M.shell,[.639+1.313*k,1.106+k*.127,-2.193-k*.091],.236+.108*k,.016,X,52)}
  D(g,'rotar',(u,v)=>beam(.505+s*(u-.5)*.788,.489+(v-.5)*.25),34,15,[0,.815,.601]);
  const fin=[[-1.953,.919],[-2.088,1.393],[-3.061,1.601],[-3.363,1.212],[-2.598,.569],[-1.914,.881]];
  side(g,M.shell,fin,1.925,.042,.019);
  // Flag in the outer corner of the endplate.
  const flag=(u,v)=>at([[-3.058+.029*v,1.592-.048*v],[-2.979+.106*v,1.458],[-2.915+.161*v,1.225-.114*v],[-3.118+.086*v,1.214-.128*v],[-3.348+.047*v,1.21-.045*v]],u);
  grid(g,M.line,34,4,(u,v)=>[1.992,...flag(u,v).reverse()]);
  side(g,M.stripe,[[-3.056,1.572],[-3.322,1.222],[-3.108,1.208],[-2.908,1.217],[-2.963,1.447]],1.991,.007,.001);
  D(g,'view',(u,v)=>[1.99,.908+v*.13-(.5-u)*s*.109,-2.426+(.5-u)*s*.684],20,6,X);
  D(g,'bird',(u,v)=>[1.99,1.134+v*.113,-2.347+(.5-u)*s*.143],10,5,X);
  for(const [z,y] of [[-2.121,1.357],[-2.593,.625],[-3.279,1.212]])bore(g,M,[1.988,y,z],.012,X);
  side(g,M.flank,[[-2.266,.893],[-2.462,.356],[-2.507,.289],[-2.821,.421],[-2.917,.713],[-2.89,.901]],1.434,.287,.024);
  D(g,'night',(u,v)=>[1.752,.466+v*.065-(u-.5)*s*.076,-2.723+(.5-u)*s*.243],11,4,X);
  // Swept tail lamp pods and the two vertical strakes under each side.
  const bumper=surf([
   [[.386,1.024,-2.199],[.777,1.051,-2.24],[1.215,1.068,-2.313],[1.804,1.031,-2.349]],
   [[.418,.947,-2.651],[.791,.988,-2.761],[1.226,.993,-2.832],[1.798,1.011,-2.928]],
   [[.423,.888,-2.723],[.781,.923,-2.834],[1.269,.967,-2.936],[1.794,.978,-3.014]],
   [[.487,.656,-2.731],[.791,.679,-2.856],[1.279,.725,-2.981],[1.757,.768,-3.092]],
   [[.456,.446,-2.641],[.771,.46,-2.744],[1.24,.472,-2.842],[1.726,.481,-2.907]],
   [[.46,.278,-2.447],[.766,.269,-2.556],[1.227,.279,-2.661],[1.691,.337,-2.706]]
  ]);
  sheet(g,M.shell,32,25,bumper,[0,-.063,.146],back,M.flank);
  D(g,'vintage',(u,v)=>bumper(.618-(u-.5)*s*.446,.366-.057*v),22,5,back);
  D(g,'wide',(u,v)=>bumper(.603-(u-.5)*s*.385,.704-.052*v),17,5,back);
  const F=(u,v)=>add(bumper(.195+u*.746,.432+v*.143),[0,.003,-.032]);
  sheet(g,M.ruby,32,6,F,[0,0,.046],back);
  for(let k of [0,1]){
   seam(g,M.flank,t=>F(t,k),.014);
   seam(g,M.flank,t=>F(k,t),.014);
   seam(g,M.ruby,t=>add(F(.02+.964*t,.285+.42*k),[0,0,-.008]),.026)
  }
  const amb=(u,v)=>add(F(.634+u*.173,.201+v*.612),[0,0,-.028]);
  sheet(g,M.gold,8,4,amb,[0,0,.028],back);
  grid(g,M.black,29,1,(u,v)=>add(bumper(.083+.849*u,.831+v*.028),[0,0,-.006]));
  for(let k=0;k<2;k++)side(g,M.flank,[[-2.486,.177],[-2.529,.617],[-2.949-.091*k,.647],[-2.759-.109*k,.233]],.809+.448*k,.028,.007);
 })
}
function exhaust(root,M,D,rig,race){
 const g=group(root,'Twin_exhaust');
 // The two apertures flatten towards the central horizontal bridge.
 for(const k of [1,-1]){
  const mouth=(u,v)=>{
   const [z,w,h,mid]=at([[-2.029,.627,.363,.347],[-2.31,.591,.345,.33],[-2.522,.562,.306,.28],[-2.748,.517,.261,.245],[-2.928,.445,.222,.218],[-2.947,.429,.213,.214],[-2.939,.412,.19,.215],[-2.732,.383,.152,.201],[-2.568,.341,.131,.191]],v);
   const p=signpow(Math.sin(tau*u),.812),x=signpow(Math.cos(tau*u),.846);
   return [x*w*(1-.131*p),.809+k*(mid+h*p*(p>0?1.135:.916)),z+.049*p]
  };
  weldTube(g,M.metal,(u,v)=>mouth(u,.747*v),race?24:64,race?13:31);
  weldTube(g,M.cavity,(u,v)=>mouth(u,.744+v*.256),race?19:49,9);
  grid(g,M.black,49,1,(u,v)=>mix(mouth(u,1),[0,.809+k*.194,-2.523],v));
  seam(g,M.dark,u=>mouth(u,.758),.007,51);
  if(!race)for(let n of [.019,.135,.239,.316,.382,.473,.557,.683,.847,.956])
   seam(g,M.dark,t=>mouth(n,.777+t*.195),.007,12);
 }
 const bridge=(u,v)=>{
  const a=pi*u;
  return [(.563-.042*v)*Math.cos(a),1.053+(.557-.005*v)*Math.sin(a),-2.17-.441*v-.016*Math.sin(pi*u)]
 };
 sheet(g,M.collar,40,11,bridge,[0,-.051,.005]);
 seam(g,M.navy,t=>bridge(t,0),.013,41);
 const cowling=(u,v)=>{const p=bridge(u,v);return [p[0]*.995,1.012+(p[1]-1.053)*.992,p[2]-.034]};
 sheet(g,M.shell,43,13,cowling,[0,-.113,0]);
 box(g,M.flank,[0,.801,-2.752],[.782,.062,.349],.028)
}
// Each leaf is painted on the outside. The three stepped inspection
// windows on its opposite face become visible only after unfolding.
function blades(root,M,D,rig,race){
 const upper=[[-.083,1.794],[-.363,1.861],[-.734,1.963],[-1.065,2.092],[-1.423,2.252],[-1.886,2.461],[-2.329,2.636],[-2.697,2.743],[-3.033,2.792],[-3.233,2.789]];
 const lower=[[-.083,1.575],[-.496,1.639],[-.938,1.71],[-1.47,1.796],[-1.962,1.861],[-2.256,1.863],[-2.433,1.843],[-2.622,1.959],[-2.79,2.113],[-2.98,2.375],[-3.233,2.789]];
 const mid=[[-.083,1.643],[-.496,1.699],[-.938,1.779],[-1.47,1.865],[-1.962,1.951],[-2.256,1.964],[-2.398,1.943],[-2.565,2.049],[-2.716,2.196],[-2.901,2.44],[-3.103,2.796]];
 const band=[[-.083,1.696],[-.496,1.769],[-.938,1.844],[-1.47,1.945],[-1.962,2.045],[-2.256,2.064],[-2.349,2.056],[-2.498,2.159],[-2.629,2.293],[-2.8,2.545],[-2.928,2.78]];
 const path=p=>Array.from({length:45},(_,i)=>at(p,i/44));
 const outer=(z,y)=>.068-.018*Math.sin((z+1)*1.4)-.034*Math.max(0,y-1.52+.16*z);
 const inner=.035;
 const limits=(a,b)=>(u,v)=>{
  const [z,y]=mix(at(a,u),at(b,u),v);
  return [outer(z,y)+.010,y,z]
 };
 twin(root,'Dorsal',(q,s,tag)=>{
  const g=hinge(rig,q,'Messer_leaf_'+tag,[.002,1.566,-.137],b=>{
   const a=smooth(b,0,.496);
   return [[a*.024,a*.028,0],[.006*a,-.274*a,-1.281*a]]
  });
  side(g,M.shell,[...path(upper),...path(lower).reverse().slice(1)],inner,.018,.006);
  // Rolled outer edge. Fill the compound lower edge with two continuous stripes.
  const pole=limits(lower,upper);
  sheet(g,M.shell,62,12,pole,(u,v)=>[.044-pole(u,v)[0],0,0],X);
  for(const [a,b,m] of [[lower,mid,M.stripe],[mid,band,M.line]]){
   const F=limits(a,b);grid(g,m,72,4,(u,v)=>add(F(u,v),[.007,0,0]));
  }
  seam(g,M.shell,t=>pole(t,1),.008,47);
  side(g,M.stripe,[[-.097,1.611],[-.634,1.676],[-1.973,1.904],[-2.354,1.898],[-2.322,1.779],[-2.066,1.752],[-.391,1.492],[-.12,1.53]],.008,.041,.006);
  sheet(g,M.shell,53,4,(u,v)=>{const [x,y,z]=pole(u,1);return [.001+(x-.001)*v,y-.009*(1-v)**2,z]},[0,-.012,0],Y);
  sheet(g,M.stripe,52,4,(u,v)=>{const [x,y,z]=pole(u,0);return [.001+(x-.001)*v,y+.004*(1-v),z]},[0,.009,0],down);
  side(g,M.shell,[[-.092,1.587],[-.086,1.788],[-.18,1.775],[-.17,1.603]],.001,.058,.003);
  D(g,'number',(u,v)=>{
   let z=-2.356+s*(.5-u)*.34-.073*v,y=2.164+v*.388;return [outer(z,y),y,z]
  },18,14,X,.017);
  D(g,'band',(u,v)=>{
   let z=-.291+s*(.5-u)*.314,y=1.726+v*.071-.151*(z+.083);return [outer(z,y),y,z]
  },20,7,X,.018);
  const windows=[
   [[-.393,1.701],[-.429,1.817],[-.984,1.983],[-1.07,1.939],[-1.057,1.815],[-.985,1.785],[-.471,1.694]],
   [[-1.15,1.814],[-1.146,2.046],[-1.75,2.316],[-1.862,2.285],[-1.925,1.997],[-1.854,1.924],[-1.242,1.813]],
   [[-2.018,1.951],[-1.956,2.29],[-2.037,2.427],[-2.537,2.625],[-2.815,2.672],[-2.967,2.547],[-2.752,2.216],[-2.455,1.986],[-2.339,1.924]]
  ];
  const median=(poly)=>poly.reduce((a,b)=>add(a,mul(b,1/poly.length)),[0,0]);
  for(const [index,w] of windows.entries()){
   const c=median(w),shrink=k=>w.map(p=>mix(p,c,k));
   side(g,M.nickel,w,.018,.012,.004);
   side(g,M.tracery,shrink(.084),.011,.009,.001);
   side(g,M.emerald,shrink(.135),.009,.005,.002);
   // Conformal etched traces and embedded hubs, with radial contact screws.
   const r=[.028,.074,.091][index],cy=[1.853,2.079,2.319][index],cz=[-.849,-1.619,-2.629][index];
   const v=[.008,cy,cz];
   cyl(g,M.tracery,v,r,.008,X,24);hoop(g,M.cell,v,r*.806,.006,X,24,5);cyl(g,M.emerald,[.004,cy,cz],r*.401,.008,X,14);
   if(!race){
    for(let j=0;j<6;j++){
     const a=j*pi/3;
     cyl(g,M.tracery,[.003,cy+r*.617*Math.cos(a),cz+r*.617*Math.sin(a)],.004,.005,X,6)
    }
    for(const [k,h] of [[.225,M.cell],[.344,M.tracery]]){
     const A=shrink(k).map(([z,y])=>[.006,y,z]);pipe(g,h,[...A,A[0]],.004,false,5)
    }
    for(let j=0;j<3;j++){
     const z=[-.543,-1.331,-2.194][index]-.066*j,y=[1.763,1.976,2.11][index]+.016*j;
     box(g,M.cell,[.006,y,z],[.007,r*1.36,.048],.003,[.139,0,0]);
     for(let i of [-1,1])cyl(g,M.tracery,[.002,y+i*.397*r,z],.006,.005,X,7);
    }
    for(let j=0;j<5;j++)box(g,M.tracery,[.005,cy+.016*j,cz+.085],[.006,.005,.083],0,[.197,0,0]);
    if(index===2){
     for(let j=0;j<4;j++){
      const z=-2.211-j*.096;
      box(g,M.cell,[.007,2.291+j*.029,z],[.008,.141,.081],.003,[.12,0,0]);
      for(let u of [.045,-.04])cyl(g,M.tracery,[.004,2.291+j*.029+u,z+.005],.013,.007,X,8)
     }
     for(const [z,y] of [[-2.143,2.183],[-2.768,2.446],[-2.343,2.126]]){
      cyl(g,M.tracery,[.005,y,z],.046,.008,X,16);
      hoop(g,M.cell,[.004,y,z],.032,.005,X,18,4);
      cyl(g,M.emerald,[.003,y,z],.019,.005,X,9)
     }
    }
   }
  }
  for(const [z,y,r] of [[-.257,1.697,.063],[-1.914,2.367,.042],[-3.009,2.705,.045]])
   side(g,M.emerald,[[z+r,y-r*.537],[z-r*.4,y+r*.7],[z-r,y-r*.359]],.011,.019,.005);
  box(g,M.nickel,[.037,1.666,-.292],[.057,.046,.298],.016,[.165,0,0]);
  cyl(q,M.dark,[.093,1.573,-.19],.054,.262,Z,16);
  cyl(q,M.chrome,[.093,1.573,-.049],.039,.025,Z,16);
 })
}
// Lift, inlet telescope and outlet telescope form one linked booster mechanism.
function engine(root,M,D,rig,race){
 const h=1.259,up=b=>smooth(b,.397,.861),extend=b=>smooth(b,.648,1);
 const g=hinge(rig,root,'Booster_lift',[0,h,-1.412],b=>[[0,.957*up(b),-.172*up(b)],[.132-.093*up(b),0,0]]);
 const p=z=>[0,h,z];
 const tube=(q,m,A)=>spun(q,m,p(0),A,Z,64);
 const vanes=(q,z,d,r1,r2,rev)=>{
  const n=race?16:24;
  tube(q,M.teal,[[z,r1],[z+d,r2]]);
  for(let i=0;i<n;i++){
   const F=(u,v)=>{
    const a=tau*((i+.513*u)/n+rev*v*.095);
    const r=r1+v*(r2-r1)+.004+.007*Math.sin(pi*u);
    return [r*Math.cos(a),h+r*Math.sin(a),z+v*d]
   };
   grid(q,M.yellow,race?2:5,race?4:9,F)
  }
 };
 tube(g,M.metal,[[-2.097,.302],[-2.101,.341],[-2.051,.362],[-1.989,.369],[-1.842,.378],[-1.022,.378],[-.789,.366],[-.701,.35],[-.668,.326],[-.667,.312],[-.696,.301]]);
 tube(g,M.dark,[[-2.094,.333],[-2.1,.306],[-2.053,.257],[-1.893,.239],[-.815,.227],[-.729,.284],[-.672,.303]]);
 for(const z of [-1.988,-.731])hoop(g,M.flank,p(z),z<-1?.369:.358,.004,Z,61);
 twin(g,'Booster_marks',(c,s)=>{
  D(c,'engine',(u,v)=>{
   const a=.274+v*.679;
   return [.379*Math.cos(a),h+.381*Math.sin(a),-1.379+(.5-u)*s*.933]
  },24,17,[.809,.671,0]);
  for(const a of [.241,.495,.762,1.24]){
   for(const z of [-1.928,-.829]){
    const mark=(u,v)=>[.375*Math.cos(a+v*.025),h+.379*Math.sin(a+v*.025),z+.059*u];
    grid(c,M.collar,2,3,mark)
   }
  }
 });
 // Collapsing three-step inlet stack.
 const nose=hinge(rig,g,'Inlet',[0,h,-.624],b=>[[0,.004,.842*extend(b)]]);
 const sleeve=hinge(rig,g,'Red_compression_seal',[0,h,-.683],b=>[[0,0,.341*extend(b)]]);
 vanes(sleeve,-1.009,.29,.277,.243,-1);
 tube(sleeve,M.red,[[-.736,.194],[-.731,.246],[-.721,.271],[-.704,.278],[-.624,.273],[-.611,.261],[-.603,.219],[-.612,.195]]);
 vanes(nose,-1.131,.227,.214,.18,1);vanes(nose,-.889,.181,.185,.151,-1);
 tube(nose,M.metal,[[-.956,.154],[-.946,.201],[-.924,.21],[-.869,.202],[-.861,.163]]);
 tube(nose,M.metal,[[-.752,.133],[-.74,.169],[-.707,.183],[-.659,.177],[-.547,.146],[-.518,.127],[-.519,.109],[-.544,.089]]);
 cyl(nose,M.black,p(-.573),.127,.069,Z,41);
 hoop(nose,M.yellow,p(-.527),.096,.008,Z,45);
 for(let j=0;j<13;j++){
  const a=tau*j/13,f=(r,a,z)=>[r*Math.cos(a),h+r*Math.sin(a),z];
  sheet(nose,M.brass,3,5,(u,v)=>f(.027+v*.061,a+.231*u+.426*v,-.515-u*.011),[0,0,-.012],Z)
 }
 cyl(nose,M.dark,p(-.526),.044,.043,Z,21);hoop(nose,M.yellow,p(-.503),.027,.006,Z,26);
 // A single turbine exhaust with dark ceramic liner and machined nozzle.
 const tail=hinge(rig,g,'Jet_nozzle',p(-2.14),b=>[[0,0,-.329*extend(b)]]);
 vanes(tail,-2.136,.455,.226,.282,1);
 tube(tail,M.metal,[[-2.324,.204],[-2.327,.221],[-2.301,.231],[-2.116,.266],[-2.071,.265],[-2.054,.25],[-2.054,.208]]);
 tube(tail,M.cavity,[[-2.306,.212],[-2.269,.212],[-2.196,.21]]);
 tube(tail,M.chrome,[[-2.426,.094],[-2.406,.112],[-2.353,.124],[-2.271,.158],[-2.228,.161]]);
 tube(tail,M.brass,[[-2.409,.111],[-2.36,.123],[-2.33,.134]]);
 tube(tail,M.teal,[[-2.352,.067],[-2.43,.071],[-2.441,.091],[-2.433,.106],[-2.412,.113]]);
 cyl(tail,M.black,p(-2.215),.214,.031,Z,38);
 cyl(tail,M.core,p(-2.37),.074,.042,Z,34);
 for(let i=0;i<15;i++){
  const a=tau*i/15;
  const part=(r,ang,z)=>[r*Math.cos(ang),h+r*Math.sin(ang),z];
  rod(tail,M.yellow,part(.136,a,-2.267),part(.201,a+.07,-2.258),.011,7);
  sheet(tail,M.yellow,3,5,(u,v)=>part(.024+v*.05,a+.145*u-.56*v,-2.407+.016*u),[0,0,.012],back)
 }
 hoop(tail,M.yellow,p(-2.388),.072,.009,Z,37);ball(tail,M.yellow,p(-2.401),.026,.026,.021,16);
 rig.nozzles.push({parent:tail,pt:p(-2.464),size:.479,color:0x48cfff});
 // Fixed bed plate and elevating piston bank. Vertical travel is synchronised
 // with the main barrel while its intake and exhaust extend independently.
 box(root,M.black,[0,.999,-1.438],[.75,.213,1.536],.085);
 box(root,M.nickel,[0,1.109,-1.437],[.614,.061,1.43],.02);
 box(g,M.dark,[0,h-.341,-1.427],[.458,.167,.958],.038);
 const mount=hinge(rig,root,'Piston_bank',[0,1.061,-1.49],b=>[[0,0,-.152*up(b)],[-.036*up(b),0,0],[1,.056+.91*up(b),1]]);
 box(mount,M.carbon,[0,1.449,-1.49],[.301,.841,1.009],.037);
 box(mount,M.dark,[0,1.844,-1.499],[.456,.18,.984],.035);
 box(mount,M.gap,[0,1.167,-1.499],[.556,.104,1.054],.02);
 twin(mount,'Cylinder_rows',(q,s)=>{
  for(let j=0;j<6;j++){
   const z=-1.894+j*.147;
   cyl(q,M.red,[.245,1.498,z],.059,.565,Y,18);
   cyl(q,M.piston,[.245,1.414,z],.043,.714,Y,14);
   for(let y of [1.238,1.652])cyl(q,M.yellow,[.245,y,z],.061,.026,Y,19);
   pipe(q,M.nickel,[[.245,1.757,z],[.245,1.831,z],[.214,1.91,z],[.115,1.974,z]],.046,true,10);
   if(!race)cyl(q,M.brass,[.142,1.198,z],.049,.042,X,17)
  }
  cyl(q,M.dark,[.135,1.475,-.983],.083,.759,Y,17);
  for(let j=0;j<4;j++){
   cyl(q,M.nickel,[.135,1.238+j*.124,-.983],.091,.052,Y,16);
   rod(q,M.brass,[.233,1.113+.063*j,-.923],[.233,1.113+.063*j,-2.054],.016)
  }
 })
}
