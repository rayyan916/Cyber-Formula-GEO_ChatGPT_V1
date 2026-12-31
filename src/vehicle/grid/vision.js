import * as T from 'three';
import {sampleCarBody,pi,Z,add,material,paint,group,mesh,box,ball,cyl,hoop,rod,pipe,slab,side,face,reverse,grid,loft,weldSeam,spun,bore,twin,compact,mix,at,surf,sheet,V3,seam,stamp,hinge,smooth,skin,tau,V,X,Y,UP,mul,lim,both} from './geometry.js';
// VISION ASURADA   +Z is the nose. See README.md for controls and build notes.
const E=[0,0,0],down=[0,-1,0],back=[0,0,-1],negX=[-1,0,0];
const profile=(a,z)=>{let l=0,h=1;for(let i=0;i<15;i++){let t=(l+h)/2;if(at(a,t)[0]<z)l=t;else h=t}return at(a,(l+h)/2)};
// Hand-drawn markings  share one removable print layer.
function graphics(race){
 const c=document.createElement('canvas');c.width=c.height=2048;
 const ctx=c.getContext('2d'),map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
 const ink=material('Screen printed graphics',0xfffaff,.115,.56,{map,alphaTest:.28,alphaToCoverage:false,polygonOffset:true,polygonOffsetFactor:-.9,polygonOffsetUnits:-1});
 const fields={},grey='#a39baa',cold='#a3a5b2',ice='#687886',silver='#bebeba';
 const patch=(name,x,y,w,h,draw)=>{fields[name]=[x,y,w,h];ctx.save();ctx.translate(x,y);ctx.scale(w/100,h/100);draw();ctx.restore()};
 const path=(P,color=grey,sz=0)=>{ctx.beginPath();for(let [x,y] of P)ctx.lineTo(x,y);if(sz){ctx.strokeStyle=color;ctx.lineWidth=sz;ctx.stroke()}else{ctx.fillStyle=color;ctx.closePath();ctx.fill()}};
 const txt=(s,x,y,w,h,col=grey,weight=740,font='Detail',slant=0)=>{
  ctx.save();ctx.fillStyle=col;ctx.font=weight+' 100px '+font+', sans-serif';let m=ctx.measureText(s);
  ctx.translate(x,y+h);ctx.scale(w/m.width,h/(m.actualBoundingBoxAscent||74));ctx.transform(1,0,-slant,1,0,0);ctx.fillText(s,0,0);ctx.restore()
 };
 const red='#d61230',blue='#0b2e67';
 patch('race',15,15,700,404,()=>txt('30',3,6,89,89,red,830,'Detail',.055));
 for(const [i,w] of ['VISION','ASURADA'].entries())patch(w,15,450+290*i,2016,254,()=>txt(w,3,6,94,89,blue,930,'Race',.054));
 patch('S',790,12,851,419,()=>{
  ctx.fillStyle=red;
  ctx.beginPath();ctx.moveTo(97,58);
  ctx.bezierCurveTo(85,98,58,114,48,71);
  ctx.bezierCurveTo(45,59,45,37,42,26);
  ctx.bezierCurveTo(35,2,16,21,14,43);
  ctx.bezierCurveTo(11,69,29,82,43,63);
  ctx.bezierCurveTo(25,100,2,95,2,56);
  ctx.bezierCurveTo(2,11,34,-18,48,17);
  ctx.bezierCurveTo(53,29,53,48,57,62);
  ctx.bezierCurveTo(64,91,85,78,87,52);
  ctx.bezierCurveTo(89,21,71,15,55,35);
  ctx.bezierCurveTo(78,-7,110,7,97,58);
  ctx.closePath();ctx.fill();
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
const FX=1.166,RX=1.367,FR=.271,RR=.45,RZ=-1.738;
function lacquer(race){
 const M={
  shell:paint('Pearl white',0xeff3fc,.449,.281),
  metal:paint('Platinum gurneys',0xd7e0ed,.61,.273),
  blue:paint('Sugo cobalt',0x0f29a6,.49,.239),
  lower:paint('Night blue',0x0b1656,.519,.247),
  cyan:paint('Turquoise chine',0x03c0e2,.52,.203),
  tyre:material('Slick rubber',0x101116,.069,.499),
  edge:material('Sidewall',0x191a21,.17,.461),
  carbon:material('Graphite',0x242533,.334,.417),
  dark:material('Machined gunmetal',0x41414e,.684,.324),
  gap:material('Joint',0x0e1018,.274,.46),
  black:material('Aperture',0x03040a,.058,.522),
  nickel:material('Nickel',0xb1c1d3,.864,.246),
  chrome:material('Polished lip',0xe8f6ff,.893,.173),
  bronze:material('Bronze titanium',0x917161,.781,.242),
  violet:material('Tempered nozzle',0x9475bb,.713,.247),
  rim:paint('Ion blue rims',0x35bef7,.622,.231),
  red:paint('Exhaust fairing',0xad1023,.464,.274),
  amber:paint('Amber rim',0xd9790b,.498,.218),
  led:material('Head lamp',0xf39710,.514,.156,{emissive:0xff9b02}),
  ruby:paint('Tail light',0x9c091e,.39,.194),
  lens:material('Curved amber glass',0xff9116,.184,.098,{transparent:true,opacity:.53,depthWrite:false,side:T.FrontSide}),
  glass:material('Blue cockpit glazing',0x004775,.288,.087,{transparent:true,opacity:.651,depthWrite:false,side:T.FrontSide}),
  seat:material('Blue bucket seat',0x092047,.227,.487),
  trim:material('Instrument display',0x0ebfe6,.256,.39,{emissive:0x0fbfe4,emissiveIntensity:.52}),
  core:material('Turbine annulus',0x192640,.467,.27,{emissive:0x29ccff}),
  arc:material('Helix light',0x0085e6,.12,.34,{emissive:0x2fcaff,emissiveIntensity:2.5,transparent:true,opacity:.619,depthWrite:false}),
  mist:material('Exhaust envelope',0x1246ff,.13,.31,{emissive:0x0c5bfc,emissiveIntensity:1.9,transparent:true,opacity:.079,depthWrite:false}),
  hot:material('Plasma filament',0x87ffff,.06,.26,{emissive:0x7ff6ff,emissiveIntensity:3.9,transparent:true,opacity:.91,depthWrite:false})
 };
 M.cyan.emissive.setHex(0x006889); M.cyan.emissiveIntensity=.23;
 M.ruby.emissive.setHex(0xe00b22);
 if(race){
  M.edge=M.tyre;M.gap=M.black;M.chrome=M.nickel;M.lower=M.blue;M.metal=M.shell;
  for(const m of Object.values(M))if(m.isMeshPhysicalMaterial)m.clearcoat=0;
 }
 return M;
}
export function createVision({merge=true,race=false}={}){
 return sampleCarBody(race,()=>{
  const model=group(null,'Vision_Asurada'),M=lacquer(race),D=graphics(race);
  const rig={wheels:[],steering:[],nozzles:[],motion:[],lamps:[]};
  for(const part of [driveline,cockpit,bridge,sponsons,foreplane,engines])part(model,M,D,rig,race);
  if(merge){
   const keep=new Set([...rig.wheels.map(w=>w.group),...rig.steering.map(w=>w.group),...rig.motion.map(o=>o.h)]);
   model.updateMatrixWorld(true);
   for(const p of [...rig.lamps,...rig.nozzles]){
    const v=p.parent.localToWorld(V(...p.pt));
    while(!keep.has(p.parent)&&p.parent!==model)p.parent=p.parent.parent;
    p.pt=p.parent.worldToLocal(v).toArray();
   }
   compact(model,keep);
  }
  function animate({distance=0,steer=0,extension=0,aero=0,headlights=false,spiral=0,phase=0}={}){
   const b=lim(extension),a=smooth(aero),c=smooth(spiral)*smooth(b,.76,1);
   rig.progress=b;rig.boost=smooth(b,.3,1);rig.spiral=c;
   rig.turn=T.MathUtils.clamp(steer,-.26,.26)*(1-.77*smooth(b,.07,.71));
   for(const p of rig.wheels)p.group.rotation.x=distance/p.radius;
   for(const p of rig.steering)p.group.rotation.y=p.sign*p.ratio*rig.turn;
   for(const {h,fn,origin} of rig.motion){
    const [delta,rot,sc]=fn(b,a,c,phase);
    h.position.set(...add(origin,delta));if(rot)h.rotation.set(...rot);if(sc)h.scale.set(...sc)
   }
   M.led.emissiveIntensity=headlights?4.8:.14;M.ruby.emissiveIntensity=.167+rig.boost*.12;
   M.core.emissiveIntensity=.003+.368*smooth(b,.82,1)+c*2.85;
  }
  animate();return {model,animate,rig,materials:M}
 })
}
// Each upright translates its own axle to the origin before yaw and roll.
function wheel(g,M,rig,race,tag,i){
 const front=i<2,r=front?FR:RR,w=front?.171:.269;
 const p=[front?FX:RX,r,[1.61,1.035,RZ][i]],key=['Fore_','Tandem_','Rear_'][i]+tag;
 const kn=group(g,'Upright_'+key,p);
 if(front)rig.steering.push({group:kn,sign:tag==='L'?1:-1,ratio:i?.702:1});
 const t=group(kn,'Wheel_'+key);
 rig.wheels.push({group:t,radius:r});
 const profile=(mat,pts,n=64)=>spun(t,mat,E,pts.map(([x,y])=>[x,y*r]),X,n);
 const tire=[[-w,.691],[-w-.009,.819],[-w-.008,.901],[-w+.004,.949],[-w+.02,.985],[-w+.045,.997],[0,1],[w-.045,.997],[w-.02,.985],[w-.004,.957],[w+.008,.929],[w+.011,.838],[w+.007,.779],[w,.693],[-w,.691]];
 const d=front?.012:.018;
 profile(M.tyre,[...tire.slice(0,6),[-d,1]]);
 profile(M.tyre,[[d,1],...tire.slice(7)]);
 profile(M.cyan,[[-d,1],[d,1]]);
 if(!race)for(const a of [.79,.86,.91])hoop(t,M.edge,[w+.009,0,0],r*a,.0021,X,64,4);
 profile(M.chrome,[[w-.042,.751],[w,.762],[w+.012,.741],[w+.01,.715],[w-.002,.665],[w-.102,.657],[-w,.643],[-w+.002,.723],[w-.042,.751]]);
 profile(M.rim,[[w,.69],[w+.012,.716],[w+.014,.732],[w+.01,.75]]);
 cyl(t,M.gap,[w-.1,0,0],r*.676,.084,X,48);
 cyl(t,M.dark,[w-.067,0,0],r*.55,.027,X,40);
 hoop(t,M.nickel,[w-.051,0,0],r*.426,r*.026,X,46);
 if(!race)for(let i=0;i<28;i++)cyl(t,M.black,[w-.052,r*.486*Math.cos(i*pi/14),r*.486*Math.sin(i*pi/14)],r*.021,.003,X,6);
 box(t,M.bronze,[w-.051,0,r*.505],[.042,r*.37,r*.155],.015);
 const K=front?10:12;
 for(let j=0;j<K;j++){
  const a=j*tau/K;
  const F=(u,v)=>{
   const theta=a+u*.334+.097*Math.sin(u*3.81)+(v-.5)*(.16+.153*(1-u)+.121*u**7);
   const rr=r*(.17+.525*u);
   return [w+r*(.019-.034*Math.sin(u*pi)+.038*Math.sin(v*pi)),rr*Math.cos(theta),rr*Math.sin(theta)]
  };
  sheet(t,M.rim,8,4,F,[-r*.089,0,0],X,M.dark);
  if(!race)seam(t,M.chrome,u=>F(u,.27),r*.012,8);
 }
 cyl(t,M.chrome,[w-.016,0,0],r*.218,r*.17,X,36);
 cyl(t,M.blue,[w+.011,0,0],r*.166,.023,X,28);
 cyl(t,M.nickel,[w+.024,0,0],r*.101,.014,X,6);
 cyl(t,M.carbon,[w+.032,0,0],r*.057,.004,X,10);
 if(!race)for(let j=0;j<5;j++)cyl(t,M.chrome,[w+.024,Math.cos(j*tau/5)*r*.137,Math.sin(j*tau/5)*r*.137],r*.024,.007,X,7);
}
function controlArm(g,M,p,q,r=.025,metal=M.carbon){
 rod(g,metal,p,q,r,12,r*.8);
 rod(g,M.dark,p,mix(p,q,.14),r*1.15);
 rod(g,M.dark,mix(p,q,.91),q,r);
}
function driveline(root,M,D,rig,race){
 twin(root,'Wishbones',(g,s,tag)=>{
  for(let i=0;i<3;i++)wheel(g,M,rig,race,tag,i);
  for(const z of [1.61,1.035]){
   const y=.272;
   cyl(g,M.dark,[.982,y,z],.091,.114,X);
   for(const dy of [-.064,.062]){
    for(const dz of [-1,1])controlArm(g,M,[.109,.272+dy*1.23,z+dz*(dy>0?.321:.373)],[.988,y+dy,z],dy>0?.022:.02);
   }
   controlArm(g,M,[.171,.329,z+.035],[.963,.238,z-.117],.013,M.dark);
  }
  cyl(g,M.dark,[1.098,.45,RZ],.156,.144,X);
  for(let dy of [-1,1]){
   for(let dz of [-1,1])controlArm(g,M,[.201,.32+dy*.114,RZ+.567*dz],[1.135,.425+dy*.11,RZ+.065*dz],.035,dy>0?M.bronze:M.carbon)
  }
  rod(g,M.dark,[.12,.343,RZ],[1.201,.45,RZ],.052);
  for(let j=0;j<4;j++)rod(g,M.nickel,[.89+j*.022,.43,RZ],[.902+j*.022,.431,RZ],.067);
 });
}
// Hull stations are [longitudinal position, half beam, sheer, crown].
// The upper arc is analytic so the graphic, trims and seals follow the paint exactly.
function arch(rows){
 return (u,v)=>{
  const [z,w,y,h]=at(rows,v),a=u*1.518;
  return [Math.sin(a)*w,y+(h-y)*Math.cos(a),z];
 };
}
function shell(g,m,rows,n=34,k=42){
 const F=arch(rows);
 grid(g,m,n,k,(u,v)=>F(u*2-1,v),true);
 return F;
}
function cockpit(root,M,D,rig,race){
 const g=group(root,'Monocoque');
 skin(g,M.carbon,34,[[-2.448,.54,.06,.06,0,.7],[-2.308,.421,.193,.151,0,.6],[-2.04,.29,.233,.201,0,.63],[-1.53,.298,.254,.227,0,.61],[-.69,.322,.31,.249,0,.65],[.118,.309,.313,.235,0,.72],[.99,.266,.215,.177,0,.75],[1.811,.234,.142,.118,0,.71],[2.457,.298,.082,.045,0,.9]]);
 const hip=[[-2.468,.129,.555,.616],[-2.405,.159,.566,.646],[-2.232,.203,.586,.706],[-1.762,.267,.61,.814],[-1.27,.32,.618,.884],[-.875,.404,.613,.978],[-.534,.429,.611,1.023],[-.311,.422,.603,1.039],[-.122,.386,.578,.973],[.07,.356,.572,.764],[.42,.351,.551,.633],[.84,.328,.518,.568],[1.28,.281,.457,.51],[1.65,.213,.417,.465],[1.986,.159,.396,.437],[2.331,.087,.388,.409],[2.648,.014,.395,.403]];
 skin(g,M.blue,42,hip.map(([z,w,y],j)=>[z,y-((j===0||j>14)?.026:.089),w*1.005,j<2?.061:j>14?.056:.119,0,.644]));
 const panel=shell(g,M.shell,hip,44,89);
 // Sill under the glazing, dark enough to make the instruments legible.
 const liner=arch(hip.slice(8).map(([z,w,y,h])=>[z,.88*w,y+.012,h+.017]));
 grid(g,M.seat,23,34,(u,v)=>liner(u*2-1,v),true);
 for(let k=0;k<4;k++){
  const t=.27+.058*k;
  seam(g,M.rim,u=>liner(.957*u,t),.008,12);
  seam(g,M.rim,u=>liner(-.957*u,t),.008,12);
 }
 const ridge=arch(hip.slice(3,10));
 twin(g,'Shoulder',(p,s)=>{
  seam(p,M.cyan,t=>panel(1,t),.012,57);
  seam(p,M.lower,t=>add(panel(1,t),[0,-.029,0]),.015,57);
  const top=(u,v)=>{let a=.406*Math.pow(Math.sin(Math.min(1,v*1.28)*pi*.5),.98);
    return add(ridge(a*u,v),[0,.014+.018*(1-u*u),0])};
  sheet(p,M.blue,12,29,top,[0,-.046,0]);
  D(p,'S',(u,v)=>{
    const k=s>0?u:1-u;
    const pos=ridge(.242+.678*(1-v),.317+.49*k+.041*(1-v));
    return add(pos,[.004,.011+.034*smooth(v,.46,.78),0]);
  },30,16);
 });
 // Triangular tinted engine window behind the sensor. Cooling tubes below the glazing.
 let rear=[[-2.511,.012,.578,.59],[-2.384,.091,.628,.682],[-2.092,.145,.712,.782],[-1.69,.154,.781,.88],[-1.387,.145,.813,.918],[-1.202,.098,.878,.941],[-1.154,.02,.922,.929]];
 const tail=shell(g,M.glass,rear,24,27);
 const under=arch(rear.map(([z,w,y,h])=>[z,w*.924,y+.001,y+(h-y)*.59]));
 sheet(g,M.lower,12,22,(u,v)=>under(u*2-1,v),[0,-.044,0]);
 for(let s of [-1,1]){
  seam(g,M.cyan,t=>tail(s,t),.008,22);
  seam(g,M.nickel,t=>add(tail(s*.51,.18+.64*t),[0,-.045,0]),.016,16);
 }
 for(let j=0;j<7;j++){
  const t=.26+j*.084,p=tail(0,t);
  box(g,j%3?M.dark:M.trim,add(p,[0,-.066,0]),[.133,.048,.052],.009,[-.207,0,0]);
 }
 box(g,M.ruby,[0,.538,-2.472],[.226,.096,.057],.018,[.065,0,0]);
 for(let i=0;i<8;i++)box(g,M.red,[(i-3.5)*.025,.538,-2.502],[.007,.089,.004],.001);
 for(let i of [-2,-1,0,1,2])side(g,M.gap,[[-2.427,.484],[-2.273,.171],[-2.163,.085],[-1.734,.086],[-1.737,.21],[-2.148,.378]],i*.079-.01,.02,.007);
 // Seat, instrument binnacle and wheel under a single continuous windscreen.
 const glass=[[-.401,.176,.859,.966],[-.193,.265,.751,1.012],[.065,.324,.649,1.011],[.34,.337,.59,.985],[.647,.325,.546,.933],[.927,.296,.524,.866],[1.286,.242,.472,.779],[1.629,.188,.449,.689],[1.971,.142,.43,.599],[2.251,.09,.418,.511],[2.461,.047,.412,.453],[2.596,.007,.406,.415]];
 const wind=shell(g,M.glass,glass,42,60);
 for(const s of [-1,1]){
  seam(g,M.lower,t=>wind(s,t),.018,38);
  seam(g,M.metal,t=>add(wind(s,t),[s*.008,-.016,0]),.018,38);
  seam(g,M.cyan,t=>add(wind(s,t),[s*.007,-.028,0]),.01,40);
  for(let j=0;j<6;j++){
   const z=-.205+.042*j;
   rod(g,M.carbon,[s*(.281+j*.009),.702,z],[s*(.218+j*.01),.936-.009*j,z-.074],.021);
  }
  ball(g,M.seat,[s*.175,.762,.215],.067,.139,.244).rotation.x=.37;
  rod(g,M.rim,[s*.1,.865,.065],[s*.103,.675,.413],.026);
  box(g,M.seat,[s*.213,.677,.563],[.054,.071,.477],.018,[.152,0,0]);
  box(g,M.rim,[s*.138,.772,.681],[.051,.135,.068],.019);
  for(let j=0;j<4;j++)cyl(g,j===0?M.ruby:M.trim,[s*(.086+j*.018),.797,.721],.0065,.015);
 }
 box(g,M.seat,[0,.753,.129],[.325,.341,.16],.068,[-.291,0,0]);
 box(g,M.dark,[0,.899,.066],[.226,.124,.113],.045);
 box(g,M.gap,[0,.682,.465],[.336,.071,.367],.024);
 box(g,M.seat,[0,.662,.922],[.379,.193,.228],.057,[.17,0,0]);
 box(g,M.dark,[0,.713,.682],[.257,.065,.076],.017);
 box(g,M.trim,[0,.755,.688],[.119,.035,.056],.008);
 box(g,M.nickel,[0,.796,.678],[.148,.017,.042],.006);
 rod(g,M.nickel,[0,.717,.705],[0,.676,.89],.034);
 for(let j=0;j<8;j++)box(g,j%3?M.carbon:M.rim,[0,.637-.014*j,1.002+j*.066],[.236-j*.014,.064,.042],.008);
 // Split windscreen brow, visor and the four jewel-like optical sensors.
 const hood=surf([
 [[0,1.002,-.762],[.133,.978,-.776],[.212,.92,-.768]],
 [[0,1.058,-.264],[.153,1.038,-.299],[.235,.953,-.234]],
 [[0,1.064,.056],[.138,1.039,.022],[.221,.942,.051]],
 [[0,1.038,.27],[.119,1.011,.204],[.203,.934,.129]]]);
 twin(g,'Visor',p=>sheet(p,M.blue,12,15,hood,[0,-.058,0]));
 rod(g,M.blue,[0,1.036,.146],[0,1.166,.146],.033);
 ball(g,M.metal,[0,1.166,.146],.102,.063,.171,32);
 for(let j=0;j<4;j++){
  let a=j*pi/2;
  ball(g,M.bronze,[.079*Math.sin(a),1.193,.146+.124*Math.cos(a)],.024,.017,.024);
  ball(g,M.ruby,[.084*Math.sin(a),1.198,.146+.134*Math.cos(a)],.019,.016,.02);
 }
}
// Open rear bridge and triangular ducts on the centre canards.
function bridge(root,M,D,rig,race){
 twin(root,'Duct',(g,s)=>{
  const bridge=surf([
    [[.18,.592,-1.023],[.268,.584,-1.195],[.445,.492,-1.495],[.685,.569,-1.634],[1.15,.811,-1.685]],
    [[.19,.624,-1.245],[.37,.61,-1.442],[.582,.496,-1.596],[.755,.568,-1.7],[1.155,.81,-1.813]]]);
  sheet(g,M.metal,19,7,bridge,[0,-.082,0]);
  const aft=surf([
    [[.111,.596,-1.846],[.479,.549,-1.891],[.696,.562,-1.838],[.903,.642,-1.789],[1.141,.768,-1.861]],
    [[.149,.579,-2.024],[.44,.558,-2.037],[.665,.577,-2.119],[.872,.673,-2.243],[1.173,.745,-2.251]]
  ]);
  sheet(g,M.shell,27,8,aft,[0,-.083,0]);
  sheet(g,M.metal,16,8,surf([
   [[.486,.504,-1.567],[.835,.58,-1.675],[1.124,.795,-1.704]],
   [[.506,.527,-1.718],[.825,.611,-1.792],[1.134,.789,-1.823]],
   [[.513,.55,-1.964],[.832,.646,-1.976],[1.14,.755,-1.975]]
  ]),[0,-.075,0]);
  seam(g,M.dark,t=>bridge(.26+t*.712,.35),.011);
  const deck=[[.199,.398],[.641,.385],[.803,.286],[1.092,-.73],[1.172,-1.343],[.854,-1.295],[.645,-.93],[.496,-.825],[.258,-.321]];
  const H=(x,z)=>.186+.108*x-.021*z;
  slab(g,M.carbon,deck,H,.038,.008);
  slab(g,M.blue,[[.582,.146],[.791,.033],[.884,-.203],[1.219,-.813],[1.231,-1.103],[.799,-.645],[.744,-.391]],(x,z)=>H(x,z)+.05,.044,.012);
  pipe(g,M.cyan,deck.slice(4).map(([x,z])=>[x,H(x,z)+.045,z]),.009);
  // The duct profile is asymmetric. Use the same closed contour at the lip, throat and outlet.
  const P=[[.561,.493],[.598,.548],[.806,.565],[.869,.53],[.881,.399],[.85,.255],[.805,.242],[.763,.347],[.728,.412],[.591,.448],[.561,.493]];
  const p=(u,k,z)=>{const [x,y]=at(P,u);return [.738+(x-.738)*k,.434+(y-.434)*k,z]};
  const R=[[-.62,.058,0],[-.521,.364,.012],[-.257,.617,.021],[.022,.826,.013],[.285,.984,.007],[.428,1,0],[.46,.94,0]];
  const span=r=>(u,v)=>{
   const [z,k,d]=at(r,v);return add(p(u,k,z),[d,-.021*Math.max(0,-z),0])
  };
  const shell=span(R);
  sheet(g,M.shell,48,19,shell,(u,v)=>mul([.733-shell(u,v)[0],.437-shell(u,v)[1],0],.138),X);
  for(let z of [.26,.304])seam(g,M.gap,t=>p(t,1.004,z),.012,38);
  seam(g,M.metal,t=>p(t,.915,.461),.014,41);
  const q=(u,v)=>p(u,.816*(1-.257*v),.456-.135*v);
  grid(g,M.dark,36,5,q);grid(g,M.black,40,1,(u,v)=>p(u,.62*v,.314));
  if(!race)for(let k=0;k<10;k++)rod(g,M.carbon,[.64+.02*k,.381,.335],[.64+.02*k,.531,.335],.005,5);
  box(g,M.blue,[.776,.343,-.122],[.088,.116,.225],.022);
 });
}
// Fixed keel and swept blue ground-effect planes. The upper three foils separate
// into a staggered cascade as the split nose clears the centreline.
function foreplane(root,M,D,rig,race){
 const k=group(root,'Keel');
 skin(k,M.blue,22,[[1.553,.221,.113,.087,0,.68],[2.069,.219,.155,.156,0,.71],[2.479,.217,.139,.192,0,.7],[2.721,.219,.116,.184,0,.697],[2.965,.187,.068,.145,0,.71],[3.1,.105,.008,.041,0,.68]]);
 const nose=[ [1.746,.179,.395,.603],[2.02,.162,.393,.559],[2.354,.115,.391,.488],[2.55,.063,.392,.451],[2.702,.01,.39,.406]];
 const brow=shell(k,M.metal,nose,30,22);
 const tint=arch(nose.slice(0,-1));
 grid(k,M.seat,18,16,(u,v)=>add(tint((u*2-1)*(.78-.53*v*v),v*.891),[0,.007,0]),true);
 twin(k,'Foreplane',(g,s,tag)=>{
  seam(g,M.cyan,t=>brow(1,t),.014,18);
  const bottom=surf([
   [[.021,.103,2.825],[.433,.152,2.654],[.803,.204,2.528],[.938,.207,2.49],[.966,.172,2.531],[1.17,.163,2.553]],
   [[.028,.15,2.632],[.422,.191,2.442],[.779,.239,2.276],[.926,.236,2.274],[.955,.221,2.299],[1.165,.228,2.31]],
   [[.047,.178,2.473],[.44,.227,2.239],[.755,.257,2.036],[.907,.233,2.031],[.961,.202,2.027],[1.191,.186,2.098]]
  ]);
  sheet(g,M.blue,32,12,bottom,[0,-.069,0]);
  const carbon=hinge(rig,g,"Vane_"+tag,E,b=>{const t=smooth(b,.092,.84);return [[0,-.124*(1-t),-.328*(1-t)]]});
  const edge=[[.108,2.623],[.571,2.481],[.847,2.387],[1.094,2.402],[1.128,2.153],[.768,2.175],[.77,2.223],[.354,2.411],[.103,2.286]];
  const H=(x,z)=>.161+.102*x+.031*(2.64-z);
  slab(carbon,M.carbon,edge,H,.042,.006);
  pipe(carbon,M.cyan,[[.112,2.311],[.352,2.423],[.773,2.234],[.911,2.108],[1.077,2.041]].map(([x,z])=>[x,H(x,z)+.047,z]),.012);
  const shoe=surf([
   [[1.067,.103,1.777],[1.188,.126,1.787],[1.364,.096,1.813]],
   [[1.031,.182,2.112],[1.171,.244,2.126],[1.386,.105,2.03]],
   [[1.078,.181,2.476],[1.198,.221,2.449],[1.344,.11,2.458]],
   [[1.099,.139,2.737],[1.184,.162,2.746],[1.261,.105,2.732]],
   [[1.151,.093,2.889],[1.174,.104,2.937],[1.194,.089,2.89]]]);
  sheet(g,M.carbon,14,25,shoe,[0,-.056,0],Y,M.blue);
  seam(g,M.cyan,t=>shoe(.48,t),.015,25);
  seam(g,M.blue,t=>add(shoe(1,t),[0,-.009,0]),.021,23);
  slab(g,M.blue,[[1.269,1.941],[1.357,1.861],[1.407,2.283],[1.292,2.633],[1.221,2.345]],.097,.048,.011);
  slab(g,M.blue,[[.914,2.594],[.935,2.524],[1.155,2.547],[1.14,2.689]],x=>.201-(x-.921)*.319,.022,.007);
  const fin=hinge(rig,g,'Shoulder_slide_'+tag,[1.133,.225,2.227],b=>{
   const e=smooth(b,.095,.753);return [[.054*e,-.077*e,.102*e],E,[1-.347*e,1-.267*e,1+.156*e]];
  });
  skin(fin,M.shell,26,[[1.773,.445,.025,.036,1.045,.639],[1.871,.423,.088,.104,1.062,.68],[2.102,.401,.11,.134,1.105,.77],[2.376,.348,.093,.092,1.141,.75],[2.572,.294,.021,.041,1.167,.841]]);
  seam(fin,M.cyan,t=>at([[1.044,.481,1.773],[1.065,.528,1.87],[1.102,.537,2.1],[1.143,.439,2.381],[1.168,.331,2.572]],t),.014,25);
  for(let j=2;j>=0;j--){
   const flap=hinge(rig,g,'Blade_'+j+'_'+tag,[.215,.334,2.191],(b,a)=>{
    const e=smooth(b,.115+j*.053,.876);
    return [[.004*e,((.104+.066*j))*e+-.031*(1-e)+.085*a*(1-.2*j),(.103-.011*j)*(1-e)-(.053+.343*j)*e],[.052*e+.131*a,0,.064*e],[1+.046*e,1,1-.109*e]];
   });
   const blade=surf([
    [[.053,.354,2.481],[.39,.376,2.351],[.663,.408,2.259],[.799,.432,2.211],[.863,.418,2.239],[1.116,.422,2.22]],
    [[.057,.371,2.351],[.39,.402,2.251],[.644,.437,2.149],[.795,.451,2.082],[.859,.449,2.084],[1.108,.447,2.059]],
    [[.064,.361,2.14],[.382,.385,2.005],[.659,.426,1.939],[.792,.432,1.843],[.827,.44,1.791],[1.079,.415,1.858]]
   ]);
   const F=(u,v)=>add(blade(u,v),[0,-.034*j,.066-.018*j]);
   sheet(flap,j===1?M.metal:M.shell,26,10,F,[0,-.032,0],Y,j===0?M.metal:M.gap);
   if(j===0&&s===1)D(flap,'race',(u,v)=>F(.351+.266*u,.088+.573*v),16,8);
   if(j===0)seam(flap,M.nickel,t=>F(.141+.812*t,.642),.0027,21);
  }
 });
}
// Long paired headlamp fairings. Geometry stays with its projector, seal
// and turquoise rail throughout the swing to the two front axles.
function sponsons(root,M,D,rig,race){
 const stations=[
  [.817,.354,.38,.613,.581],[.948,.312,.391,.696,.56],[1.229,.247,.382,.711,.534],
  [1.644,.189,.352,.661,.474],[1.953,.131,.332,.614,.427],[2.162,.061,.311,.581,.399],
  [2.242,.002,.293,.57,.381],[2.429,.001,.246,.536,.354],[2.684,.001,.171,.493,.334],
  [2.916,.001,.091,.44,.317],[3.008,.001,.044,.39,.312],[3.041,.002,.006,.344,.311]
 ];
 twin(root,'Headlamps',(o,s,tag)=>{
  const railPose=b=>{
   const k=smooth(b,0,.92);
   return [[.922*k,.196*k+.174*Math.sin(k*pi),-.363*k],[.019*k,.091*k,.388*k],[1-.155*k,1-.169*k,1+.144*k]];
  };
  const g=hinge(rig,o,'Outrigger_'+tag,E,railPose);
  // Hinged telescopic strut under the moving panel. Both ends are evaluated
  // in chassis coordinates so that it stays pinned at every slider position.
  const pivot=[.136,.327,2.163],pin=[.187,.369,2.282];
  const arm=hinge(rig,o,'Guide_'+tag,pivot,b=>{
   const [p,angles,scale]=railPose(b);
   const d=V(...pin).multiply(V(...scale)).applyEuler(new T.Euler(...angles)).add(V(...p)).sub(V(...pivot));
   const rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(1,0,0),d.clone().normalize()));
   return [E,[rot.x,rot.y,rot.z],[d.length(),1,1]];
  });
  rod(arm,M.dark,pivot,add(pivot,X),.016,9);
  rod(arm,M.nickel,pivot,add(pivot,[.38,0,0]),.021,8);
  ball(g,M.lower,pin,.026,.028,.028,12);
  const point=([z,x,w,h,y],u)=>[x+(w-x)*Math.sin(u*1.507),y+(h-y)*Math.cos(u*1.507),z];
  const F=(u,t)=>point(at(stations,t),u);
  sheet(g,M.shell,19,55,F,(u,t)=>[0,-.02-.029*Math.sin(t*pi),0],Y,M.metal);
  const bottom=(u,t)=>{
   const [z,x,w,h,y]=at(stations,t);
   return [x+(w-x)*u,y-.047+.027*Math.cos(2*pi*u),z]
  };
  const roll=(u,t)=>mix(F(1,t),bottom(1,t),u);
  grid(g,M.cyan,5,48,roll);
  sheet(g,M.lower,13,39,bottom,[0,-.035,0]);
  for(let u of [0,1]){
   grid(g,u?M.cyan:M.metal,4,52,(v,t)=>mix(F(u,t),bottom(u,t),v),!!u);
   seam(g,u?M.cyan:M.gap,t=>F(u,t),u?.011:.0023,41);
  }
  for(let t of [0,1])grid(g,M.metal,16,4,(u,v)=>mix(F(u,t),bottom(u,t),v));
  // Amber wrap-around reflector, secondary strip, recessed refractors and clear cap.
  const lamp=(u,v,offset=.007)=>{
   const t=.523+v*.265;
   const span=Math.pow(Math.max(.0001,Math.sin(pi*v)),.349);
   const ang=.776+.018*v+(u-.5)*(.421*span+.035);
   const [x,y,z]=F(ang,t);
   return [x+offset*.875,y+offset*.706,z+offset*.334]
  };
  sheet(g,M.amber,12,26,(u,v)=>lamp(u,v),[-.011,-.012,0],[1,1,1]);
  grid(g,M.led,12,25,(u,v)=>lamp(.11+.78*u,.035+.931*v,.012),true);
  for(let j=0;j<8;j++)seam(g,j===3?M.chrome:M.amber,u=>lamp(.082+.828*u,.088+.112*j,.0148),.0032,6);
  if(!race)for(let j of [0,1])seam(g,M.bronze,v=>lamp(j,v,.013),.0041,26);
  grid(g,M.lens,14,27,(u,v)=>lamp(u,v,.014+.021*Math.sin(u*pi)*Math.sin(v*pi)),true);
  rig.lamps.push({parent:g,pt:lamp(.544,.536,.069),color:0xffa019,size:.42});
 });
}
// Side jet nacelles: wheel arch and triangular wire grille stay with the
// suspension. The intake lip, segmented fairings, rotor and fins have their own axes.
function engines(root,M,D,rig,race){
 twin(root,'Propulsion',(g,s,tag)=>{
  const x=RX;
  const body=[[-2.483,.244,.867,1.089],[-2.186,.294,.835,1.14],[-1.84,.314,.824,1.141],[-1.451,.325,.783,1.081],[-1.101,.276,.695,.963],[-.899,.21,.65,.857],[-.749,.127,.625,.757],[-.658,.014,.631,.652]];
  const form=arch(body),F=(u,v)=>add(form(u*2-1,v),[x,0,0]);
  sheet(g,M.blue,35,42,F,[0,-.061,0]);
  // Wheel opening has a swept leading strake and open suspension side.
  for(const sideSign of [-1,1]){
   let wheelArch=surf([
    [[x+.267*sideSign,.888,-2.222],[x+.312*sideSign,.863,-1.886],[x+.325*sideSign,.82,-1.51],[x+.283*sideSign,.735,-1.15],[x+.16*sideSign,.662,-.817],[x+.011*sideSign,.648,-.672]],
    [[x+.281*sideSign,.762,-2.19],[x+.316*sideSign,.795,-1.872],[x+.317*sideSign,.714,-1.538],[x+.292*sideSign,.557,-1.123],[x+.125*sideSign,.596,-.827],[x+.006*sideSign,.641,-.666]],
    [[x+.273*sideSign,.675,-2.18],[x+.307*sideSign,.745,-1.854],[x+.308*sideSign,.655,-1.551],[x+.301*sideSign,.289,-1.211],[x+.109*sideSign,.563,-.824],[x+.006*sideSign,.646,-.687]]
   ]);
   sheet(g,M.blue,31,9,wheelArch,[-.023*sideSign,0,0],[sideSign,0,0]);
   seam(g,M.lower,t=>wheelArch(t,1),.009,22);
  }
  const crown=(u,v)=>{
   const [z,w,y,h]=at(body,v),a=(u*2-1)*(.907+.176*Math.cos(pi*2*v)+.198*smooth(v,.42,.7));
   return [x+(w+.004)*Math.sin(a),y+(h-y+.016)*Math.cos(a),z]
  };
  const cowling=hinge(rig,g,'Dorsal_intake_'+tag,[x,1.103,-2.373],b=>{
   const k=smooth(b,.18,.85);return [[0,.024*k,-.107*k],[-.069*k,0,0]]
  });
  const G=(u,v)=>crown(u,.052+.472*v);
  sheet(cowling,M.shell,28,24,G,[0,-.055,0]);
  const nose=(u,v)=>crown(u,.535+.461*v);
  sheet(g,M.shell,26,24,nose,[0,-.048,0]);
  for(let h of [0,1]){
   seam(cowling,M.cyan,t=>G(h,t),.0078,22);
   seam(g,M.cyan,t=>nose(h,t),.012,25);
   seam(g,M.metal,t=>nose(h,.037*t),.007,6);
  }
  const throat=(u,v)=>add(crown(.063+.874*u,.352+.182*v),[0,-.011,0]);
  sheet(g,M.black,21,11,throat,[0,-.022,0]);
  seam(cowling,M.dark,t=>add(G(t,1),[0,-.017,0]),.012,23);
  D(cowling,'race',(u,v)=>G(.412+.439*(s>0?u:1-u),.775-.161*v),17,12);
  // Broad rear of the black chevron is slightly concave. A raised fine grille follows it.
  const grate=(u,v)=>{
   const edge=.382*(1-.29*v-.392*smooth(v,.168,.344)-.296*v*v);
   return add(nose(.5+(u-.5)*edge*1.59,.139+.536*v+.219*Math.abs(u-.5)**1.75),[0,.008,0]);
  };
  grid(g,M.black,21,21,grate,true);
  for(let h of [0,1])seam(g,M.dark,t=>grate(h,t),.0036,17);
  if(!race){
   for(let j=1;j<19;j++)seam(g,M.carbon,t=>add(grate(t,j/19),[0,.002,0]),.0023,8);
   for(let j=1;j<15;j++)seam(g,M.carbon,t=>add(grate(j/15,t),[0,.002,0]),.0023,11);
  }
  const joint=hinge(rig,g,'Outboard_fin_'+tag,[x+.09,1.349,-2.416],b=>{
   const e=smooth(b,.094,.903);return [[e*.329+.062*Math.sin(e*pi),-.28*e,-.045*e],[0,.042*e,.17-e*1.496]];
  });
  const airfoil=(x,z)=>1.345-.048*(x-1.1)-.033*(z+2.437);
  const facePlan=[
   [[.867,-2.145],[1.136,-2.139],[1.45,-2.135],[1.754,-2.296],[2.051,-2.578]],
   [[.868,-2.329],[1.166,-2.344],[1.47,-2.352],[1.764,-2.498],[2.076,-2.657]],
   [[.868,-2.471],[1.166,-2.535],[1.48,-2.537],[1.773,-2.656],[2.063,-2.731]],
   [[.89,-2.54],[1.169,-2.711],[1.493,-2.865],[1.773,-2.976],[2.033,-2.992]]
  ];
  const P=surf(facePlan.map(row=>row.map(([x,z])=>[x,airfoil(x,z),z])));
  for(let j=0;j<3;j++)sheet(joint,[M.blue,M.carbon,M.shell][j],23,5,(u,v)=>P(u,(j+v)/3),[0,j===2?-.038:-.055,0]);
  const title=s>0?'ASURADA':'VISION';
  D(joint,title,(u,v)=>P(.14+.779*(s>0?1-u:u),.933-v*.202),27,6,Y,.005);
  const leg=hinge(rig,g,'Wing_pylon_'+tag,[x,1.128,-2.437],b=>{
   const e=smooth(b,.094,.903);return [[e*.045,0,0],[0,0,-1.632*e],[1,1+.466*e+.35*Math.sin(pi*e),1]]
  });
  box(leg,M.blue,[x,1.198,-2.447],[.07,.244,.127],.016);
  box(leg,M.blue,[x,1.277,-2.386],[.072,.043,.341],.017);
  nozzle(g,M,rig,race,tag);
 });
}
function nozzle(g,M,rig,race,tag){
 const x=RX,y=.814;
 const n=group(g,'Combustor_'+tag,[x,y,0]);
 const shroud=hinge(rig,n,'Sleeve_'+tag,E,b=>{
  const e=smooth(b,.123,.81);return [E,E,[1-.229*e,1-.229*e,1]];
 });
 const cylpart=(m,points)=>spun(shroud,m,E,points,Z,62);
 cylpart(M.red,[[-2.226,.213],[-2.488,.257],[-2.61,.251],[-2.733,.208],[-2.779,.178],[-2.779,.122]]);
 cylpart(M.nickel,[[-2.479,.26],[-2.505,.262],[-2.519,.246]]);
 cylpart(M.bronze,[[-2.628,.248],[-2.649,.244]]);
 const jet=hinge(rig,n,'Exhaust_'+tag,[0,0,-2.772],b=>{
   const k=smooth(b,.31,.94);
   return [[0,0,-.033*k],E,[1+.056*k,1+.056*k,1]];
 });
 spun(jet,M.chrome,E,[[-2.704,.124],[-2.731,.175],[-2.776,.179],[-2.85,.169],[-2.916,.162],[-2.924,.153],[-2.923,.142]]);
 spun(jet,M.violet,E,[[-2.831,.173],[-2.909,.164],[-2.927,.156],[-2.922,.142],[-2.889,.142]]);
 spun(jet,M.gap,E,[[-2.923,.143],[-2.899,.145],[-2.841,.144],[-2.804,.136],[-2.751,.124],[-2.743,0]]);
 hoop(jet,M.nickel,[0,0,-2.92],.152,.0049,Z,54);
 hoop(jet,M.core,[0,0,-2.862],.139,.0063,Z,50);
 cyl(jet,M.black,[0,0,-2.795],.137,.025,Z,38);
 const rotor=hinge(rig,jet,'Turbine_'+tag,[0,0,-2.823],(b,a,c,t)=>[E,[0,0,-1.12*b-t]]);
 for(let j=0;j<16;j++){
  const angle=j*pi/8;
  const blade=(u,v)=>{
   const phi=angle+.561*u+.387*v, r=.021+.116*u;
   return [r*Math.cos(phi),r*Math.sin(phi),-2.812-.037*v-.01*Math.sin(u*pi)]
  };
  sheet(rotor,j%2?M.dark:M.nickel,7,4,blade,[0,0,.006],back);
  if(!race)seam(rotor,M.bronze,u=>blade(u,.97),.0022,7);
  rod(jet,M.carbon,[.14*Math.cos(angle),.14*Math.sin(angle),-2.902],[.135*Math.cos(angle),.135*Math.sin(angle),-2.842],.005);
 }
 cyl(rotor,M.bronze,[0,0,-2.842],.039,.061,Z,24);
 ball(rotor,M.dark,[0,0,-2.867],.038,.038,.022,16);
 cyl(rotor,M.core,[0,0,-2.889],.017,.004,Z,20);
 // The pair of slotted rolled shells are open at the rear. Each quadrant also
 // has a folded black return, rim, outer highlight and a separate lower vane.
 for(let s of [-1,1]){
  const key=(s<0?'Inner_':'Outer_')+tag;
  const shell=hinge(rig,n,'Petal_'+key,[0,0,-2.354],b=>{
   const k=smooth(b,.115,.872);
   return [[s*.001*k,-.066*k,-.059*k],[0,-.033*k*s,-.031*s*k],[1-.336*k,1-.074*k,1+.27*k]];
  });
  const Q=(u,v,d=0)=>{
   let theta=.044+(1.502-.095*v)*u;
   const r=.352+.052*v+.018*Math.sin(v*pi);
   return [s*(r+d)*Math.sin(theta),(.355+d-.035*v)*Math.cos(theta)+.038*v,-2.211-v*(.69-.072*u)]
  };
  sheet(shell,M.metal,19,16,Q,(u,v)=>add(Q(u,v,-.027),mul(Q(u,v),-1)),Y);
  const inner=(u,v)=>Q(u,v,-.049);
  sheet(shell,M.black,19,16,inner,(u,v)=>add(Q(u,v,-.073),mul(inner(u,v),-1)),down);
  for(let q of [0,1])grid(shell,M.dark,13,3,(u,v)=>Q(q,u,-.024-.049*v));
  for(let q of [0,1])seam(shell,M.shell,t=>Q(q,t),.011,16);
  const lip=(u,v)=>{
   let p=Q(u,1,-.068*v);p[2]-=.007*Math.sin(v*pi);return p
  };
  grid(shell,M.gap,20,7,lip);
  seam(shell,M.shell,t=>lip(t,0),.009,19);
  seam(shell,M.metal,t=>lip(t,1),.008,19);
  for(let l of [0,1])seam(shell,M.shell,t=>lip(l,t),.01,6);
  const lower=hinge(rig,n,'Ramp_'+key,[0,0,-2.428],b=>{
   let e=smooth(b,.13,.867);
   return [[-.046*e*s,-.038*e,-.047*e],[.043*e,.014*e*s,-.289*e*s],[1-.139*e,1+.588*e,1+.487*e]];
  });
  const L=surf([
   [[.333,.063,-2.243],[.256,-.014,-2.255],[.103,-.071,-2.291]],
   [[.369,.096,-2.497],[.295,.007,-2.534],[.18,-.091,-2.526]],
   [[.347,.107,-2.787],[.318,-.017,-2.803],[.254,-.091,-2.798]]
  ].map(row=>row.map(([x,y,z])=>[x*s,y,z])));
  sheet(lower,M.metal,12,12,L,[-s*.015,-.071,0],[s,-1,0]);
  seam(lower,M.gap,t=>add(L(t,1),[-.008*s,-.031,-.002]),.019,12);
  seam(lower,M.shell,t=>L(t,1),.008,13);
 }
 rig.nozzles.push({parent:jet,pt:[0,0,-2.984],color:0x43d4ff,size:.877});
 // A visual interpretation of spiral boost. Collapse within the hub when idle.
 const arc=hinge(rig,jet,'Spiral_'+tag,[0,0,-2.872],(b,a,c,t)=>{
   const k=.0001+.9999*c;return [E,[0,0,-t],[k,k,k]];
 });
 for(let j=0;j<3;j++){
  const F=(v,w)=>{
   const r=(.117+.064*Math.sin(v*pi)-.107*v*v)+w*.009;
   const f=j*tau/3+v*9.32+w*.416*(1-v**3);
   return [r*Math.cos(f),r*Math.sin(f),-2.878-.982*v];
  };
  grid(arc,M.arc,64,4,F);
  grid(arc,M.hot,64,3,(u,v)=>F(u,.48+v*.236));
 }
 spun(arc,M.mist,E,[[-2.872,.126],[-2.963,.145],[-3.24,.17],[-3.534,.126],[-3.836,.027]],Z,37);
 spun(arc,M.arc,E,[[-2.892,.116],[-2.992,.097],[-3.249,.053],[-3.652,.002]],Z,32);
 spun(arc,M.hot,E,[[-2.901,.094],[-2.977,.095],[-3.137,.046],[-3.36,.002]],Z,22);
}
