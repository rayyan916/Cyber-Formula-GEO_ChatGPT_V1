import * as T from 'three';
import {sampleCarBody,pi,Z,add,material,paint,group,mesh,box,ball,cyl,hoop,rod,pipe,slab,side,face,reverse,grid,loft,weldSeam,spun,bore,twin,compact,mix,at,surf,sheet,V3,seam,stamp,hinge,smooth,skin,tau,V,X,Y,UP,mul,lim,both} from './geometry.js';
// Garland SF-03G. +Z is the nose. Body stations are in model space.
const E=[0,0,0],down=[0,-1,0],back=[0,0,-1],negX=[-1,0,0];
const profile=(a,z)=>{let l=0,h=1;for(let i=0;i<15;i++){let t=(l+h)/2;if(at(a,t)[0]<z)l=t;else h=t}return at(a,(l+h)/2)};
// spoke covers, wing tops and the two tyre diameters.
function graphics(race){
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
 const black='#0d0e17',white='#fafaff',red='#bc172a',rub='#b91831';
 patch('9',16,16,420,584,()=>{
  ctx.beginPath();ctx.ellipse(50,34,45,32,0,0,tau);ctx.ellipse(50,34,18,13,0,0,tau);ctx.fillStyle=red;ctx.fill('evenodd');
  path([[58,43],[85,54],[52,98],[19,98]],red)
 });
 patch('S',455,12,415,456,()=>{
  ctx.beginPath();ctx.moveTo(94,12);ctx.bezierCurveTo(78,-3,35,1,22,20);ctx.bezierCurveTo(5,42,72,48,53,73);
  ctx.bezierCurveTo(37,95,7,77,11,59);ctx.bezierCurveTo(-17,98,48,113,77,78);
  ctx.bezierCurveTo(99,49,24,37,43,19);ctx.bezierCurveTo(60,5,75,18,75,30);ctx.closePath();ctx.fillStyle=red;ctx.fill()
 });
 const label=(k,s,x,y,w,h,col=black,face='Detail',slant=.12,wt=900)=>patch(k,x,y,w,h,()=>txt(s,2,7,96-slant*33,84,col,wt,face,slant));
 label('GREUS','GREUS',898,18,1116,163,black,'Race',.008);
 label('gp','Sugo Grand Prix',895,214,1120,199,white,'BodyMark',.16);
 label('sun','Sundans',893,456,1077,181,black,'BodyMark',.175);
 label('garland','GARLAND SF-03G',15,659,1051,121,white,'Race',.19);
 label('letter','TRACTUS',14,822,1077,133,rub,'Race',.28);
 label('slick','TRACTUS',1150,854,853,142,black,'Race',.17);
 label('com','CYBER  COMPOSITE  MATERIAL',12,1017,1402,112,black,'Detail',0);
 fields.com=[12,988,1402,170];ctx.beginPath();ctx.ellipse(707,1073,339,72,-.028,0,tau);ctx.lineWidth=11;ctx.strokeStyle=black;ctx.stroke();
 patch('sugo',12,1187,1217,225,()=>{
  txt('SUGO',1,5,54,85,white,900,'Race',.06);txt('ASURADA',56,10,42,39,white,860,'Detail',.09);
  txt('RACING TEAM',56,56,41,33,white,740,'Detail',.06)
 });
 patch('sva',1482,1004,515,279,()=>{
  path([[2,3],[98,3],[98,97],[2,97]],black);
  txt('SVA',5,9,83,60,white,790,'Race',.17);
  txt('CYBER  SYSTEMS',9,79,79,11,white,540)
 });
 patch('light',1110,662,862,163,()=>{
  txt('LIGHT',27,10,65,75,black,900,'Race',.125);
  ctx.fillStyle=black;ctx.beginPath();ctx.arc(13,50,10,0,tau);ctx.fill();
  path([[7,28],[12,32],[17,17],[16,52],[11,82],[12,53]],white)
 });
 patch('wings',12,1441,426,474,()=>{
  for(let s of [-1,1])path([[50,98],[43,67],[31,85],[34,65],[3,15],[36,25],[50,41],[50,50]].map(([x,y])=>[50+s*(x-50),y]),black);
  path([[50,58],[27,8],[50,24],[73,8]],black)
 });
 patch('xx',455,1460,579,203,()=>{
  txt('XXES',7,8,83,60,white,870,'Race',.2);
  txt('FORMULA PRO',9,76,76,15,white)
 });
 patch('driver',457,1711,892,153,()=>{
  path([[1,10],[14,10],[14,90],[1,90]],white);ctx.fillStyle=red;ctx.beginPath();ctx.arc(7.5,50,4,0,tau);ctx.fill();
  txt('H. KAZAMI',17,12,80,74,white,740,'Race',.055)
 });
 patch('badge',1482,1368,438,491,()=>{
  for(let i=0;i<5;i++)path([[3,8+i*14],[49,8+i*14],[49,27+i*14],[3+i*6,27+i*14]],i%2?'#da9f12':'#391808');
  path([[52,7],[98,7],[98,53],[51,98]],'#ac0c25');path([[4,5],[97,5],[97,54],[50,98],[5,56],[4,5]],'#ffc954',4)
 });

 return (g,id,F,n=14,k=9,offset=Y,lift=.0038)=>{
  if(race){n=Math.ceil(n*.6);k=Math.ceil(k*.53)}
  const [x,y,w,h]=fields[id];
  const o=grid(g,ink,n,k,(u,v)=>add(F(u,v),mul(offset,lift)));
  const uv=o.geometry.getAttribute('uv');
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+w*uv.getX(i))/2048,1-(y+h*(1-uv.getY(i)))/2048);
  return o;
 };
}
const signpow=(a,b)=>Math.sign(a)*Math.pow(Math.abs(a),b);
function weldTube(g,m,F,n=36,k=7){
 const o=grid(g,m,n,k,F);weldSeam(o,n,k);return o
}
function outline(g,m,F,r=.004){
 for(const h of [0,1]){
  seam(g,m,t=>F(h,t),r,16);seam(g,m,t=>F(t,h),r,19)
 }
}
// Front and rear uprights use different tyre profiles and share the five-bladed wheel.
const AXLES=[[1.344,.259,1.976,.358],[1.344,.259,1.422,.358],[1.602,.45,-2.283,.548]];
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
   D(t,'letter',(u,v)=>arc(s*(.5-u)*1.958,.768+.156*v,.012),32,3,X,.0008);
   for(let k of [-1,1]){
    const F=(u,v)=>arc(k*(1.013+2.128*u),.843+.019*v,.015);
    grid(t,M.print,race?11:31,1,F);
   }
   const spin=(m,A)=>spun(t,m,E,A.map(([a,b])=>[w+a*r,b*r]),X,steps-6);
   spin(M.black,[[-1.15,.15],[-.34,.646],[-.041,.718],[.004,.702],[.008,.65]]);
   spin(M.wheel,[[-.453,.651],[-.096,.684],[-.017,.694],[.005,.684],[.014,.667],[.004,.644],[-.021,.634],[-.255,.616],[-.291,.481]]);
   hoop(t,M.wheel,j(.004),r*.677,.011*r,X,steps,6);
   cyl(t,M.dark,j(-.345),.611*r,.107*r,X,46);cyl(t,M.black,j(-.277),r*.53,r*.036,X,32);
   if(!race){
    hoop(t,M.nickel,j(-.243),.506*r,.011*r,X,49);
    box(kn,M.red,j(-.218,.076,-.52),[.082*r,.292*r,.12*r],.01);
   }
   for(let n=0;n<5;n++){
    const p=group(t,'Rotor_blade');p.rotation.x=n*tau/5;
    const B=(u,v)=>{
     const [b,a,d,x]=at([[.133,-.478,.571,-.04],[.264,-.547,.231,-.082],[.513,-.198,.195,-.114],[.608,-.207,.236,-.109],[.65,-.269,.261,-.035]],v);
     const ang=(a+(d-a)*u)*s;
     return j(x+.043*Math.sin(pi*u)-.052*u,b*Math.cos(ang),b*Math.sin(ang))
    };
    sheet(p,M.wheel,7,11,B,[-.075*r,0,0],X,M.dark);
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
   // Front double wishbones and steering links; behind the sculpted side sill
   // the rear has a broader upright and two long diagonal links.
   if(f){
    for(const dir of [-1,1]){
     const a=[.196,.294,z-.36+dir*.324],end=[J-.087,.255,z-.008];
     rod(g,M.carbon,a,end,.036,10,.026);
     rod(g,M.dark,[.21,.161,a[2]],[J-.08,.127,z-.009],.024,10,.017);
     cyl(g,M.gap,a,.05,.077,Y,12)
    }
    rod(g,M.dark,[.24,.249,z+.096],[J-.121,.254,z+.04],.014);
    cyl(g,M.black,[J-.092,.185,z],.05,.249,Y,16);
    bore(g,M,[J-.092,.314,z],.037,Y)
   }else{
    for(let d of [-1,1]){
     rod(g,M.dark,[.178,.31,-2.28+.58*d],[J-.117,.406,z],.041,12,.031);
     rod(g,M.carbon,[.136,.222,-2.28+.507*d],[J-.097,.267,z],.034,12,.018);
     rod(g,M.wheel,[.352,.428,-2.25+.414*d],[J-.117,.448,z],.021,12)
    }
    cyl(g,M.carbon,[.728,.39,z],.071,1.11,X,16);cyl(g,M.dark,[1.011,.39,z],.089,.115,X,18)
   }
  }
 })
}
function lacquer(race){
 const m={
  blue:paint('Cobalt blue mica',0x0c2e81,.619,.228),
  navy:paint('Indigo pearl',0x091e51,.511,.263),
  white:paint('Arctic white pearl',0xf3f6fd,.267,.301),
  cool:paint('Ivory trim',0xe8ecf1,.44,.278),
  red:paint('Candy racing red',0xb10b24,.566,.241),
  ruby:paint('Tail lamps',0x96051a,.393,.211),
  print:material('Red ink',0x901124,.061,.461),
  shade:material('Dark red return',0x560414,.467,.36),
  glass:paint('Petrol glass',0x004d5e,.513,.114),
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
  pilot:material('Instrument cluster',0x33b8bf,.17,.239,{emissive:0x00c5e1,emissiveIntensity:.3})
 };
 Object.assign(m.glass,{opacity:.725,transparent:true,depthWrite:false,clearcoat:1,clearcoatRoughness:.068,side:T.FrontSide});
 Object.assign(m.lens,{opacity:.528,transparent:true,depthWrite:false,side:T.FrontSide});
 m.lens.emissive.setHex(0xff9a0b);m.ruby.emissive.setHex(0xc1071a);
 m.white.clearcoat=.393;m.red.clearcoat=.84;
 if(race){
  m.edge=m.tyre;m.brass=m.gold;m.gap=m.black;m.cool=m.white;m.chrome=m.nickel;
  for(const a of Object.values(m))if(a.isMeshPhysicalMaterial)a.clearcoat=0
 }
 return m;
}
export function createGarland({merge=true,race=false}={}){
 return sampleCarBody(race,()=>{
  const model=group(null,'Garland_SF_03G'),M=lacquer(race),D=graphics(race);
  const rig={wheels:[],steering:[],nozzles:[],motion:[],lamps:[]};
  for(let build of [wheels,fuselage,front,haunches,deck,boosters])build(model,M,D,rig,race);
  if(merge){
   const keep=new Set([...rig.wheels.map(w=>w.group),...rig.steering.map(w=>w.group),...rig.motion.map(o=>o.h)]);
   for(let p of [...rig.lamps,...rig.nozzles]){
    p.pt=p.parent.localToWorld(V(...p.pt)).toArray();p.parent=model;
   }
   compact(model,keep);
  }
  function animate({distance=0,steer=0,extension=0,aero=0,headlights=false}={}){
   const b=smooth(extension),a=smooth(aero);rig.boost=b;
   for(let p of rig.wheels)p.group.rotation.x=distance/p.radius-.31;
   for(let p of rig.steering)p.group.rotation.y=p.sign*p.ratio*T.MathUtils.clamp(steer,-.26,.26);
   for(let {h,fn,origin} of rig.motion){
    const [delta,rot,sc]=fn(b,a);
    h.position.set(...add(origin,delta));if(rot)h.rotation.set(...rot);if(sc)h.scale.set(...sc)
   }
   M.led.emissiveIntensity=headlights?3.4:.126;M.lens.emissiveIntensity=headlights?1.49:.086;
   M.core.emissiveIntensity= .015+.165*b;M.ruby.emissiveIntensity= .067+.161*b;
  }
  animate();return {model,animate,rig,materials:M}
 })
}

// Individual canopy sections share a lower glass rail with the painted shell.
// Each station contains z, rim width, belt height, crown and side return depth.
const rail=[
 [-.651,.131,.972,1.087,.317],[-.504,.239,.927,1.174,.343],[-.297,.333,.791,1.175,.292],[-.076,.36,.688,1.152,.254],
 [.241,.339,.601,1.068,.193],[.639,.301,.556,.986,.151],[1.002,.263,.501,.855,.149],[1.345,.216,.44,.751,.14],
 [1.667,.161,.392,.621,.14],[1.898,.087,.367,.512,.125],[2.015,.009,.357,.399,.11]
];
function fuselage(root,M,D,rig,race){
 const g=group(root,'Monocoque');
 skin(g,M.carbon,32,[[-3.059,.589,.053,.069,0,.7],[-2.85,.417,.218,.153,0,.61],[-2.242,.306,.408,.211,0,.562],[-1.42,.321,.482,.233,0,.464],[-.412,.318,.43,.222,0,.59],[.428,.275,.342,.148,0,.57],[1.337,.241,.205,.078,0,.666],[1.943,.232,.088,.044,0,.642]]);
 skin(g,M.navy,42,[[-3.125,.847,.051,.056,0,.7],[-2.87,.699,.271,.233,0,.65],[-2.41,.626,.552,.427,0,.652],[-1.84,.555,.537,.432,0,.666],[-1.329,.53,.453,.428,0,.73],[-.673,.496,.515,.363,0,.68],[-.155,.374,.47,.266,0,.622],[.363,.304,.375,.182,0,.69],[1.062,.276,.286,.125,0,.55],[1.6,.256,.205,.097,0,.683],[2.082,.226,.103,.071,0,.728],[2.387,.202,.032,.026,0,.72]]);
 skin(g,M.blue,34,[[1.853,.282,.126,.118],[2.01,.26,.131,.113],[2.126,.238,.116,.094],[2.382,.201,.06,.062],[2.537,.174,.011,.015]]);
 const glass=(u,v)=>{
  const [z,w,y,top]=at(rail,v),a=pi*(u-.5);
  return [w*Math.sin(a),y+(top-y)*Math.max(0,Math.cos(a))**.772,z]
 };
 const canopy=grid(g,M.glass,race?32:72,race?46:96,glass,true);
 canopy.renderOrder=3;canopy.castShadow=false;
 const lower=(u,v)=>{
  let [z,w,y,top,h]=at(rail,v);
  return at([[w*.984,y+.002,z],[w+.036,y-.024,z],[w+.073,y-.42*h,z],[w+.059,y-h,z],[w*.67,y-h-.063,z]],u)
 };
 twin(g,'Coaming',(q,s)=>{
  sheet(q,M.blue,20,73,lower,[-.021,-.021,0],X,M.navy);
  seam(q,M.black,t=>glass(1,t),.013,52);
  seam(q,M.navy,t=>add(glass(.997,t),[.012,.003,0]),.009,46);
  seam(q,M.cool,t=>add(lower(.324,t*.557+.271),[.002,0,0]),.0034,26);
  D(q,'garland',(u,v)=>lower(.705-.28*v,.611+(.5-u)*s*.211),24,6,X,.005);
  D(q,'wings',(u,v)=>lower(.702-.379*v,.491+(.5-u)*s*.029),10,6,X);
  D(q,'driver',(u,v)=>lower(.711-.212*v,.372+(.5-u)*s*.091),16,6,X);
  for(let k of [.212,.318,.444,.774]){
   seam(q,M.navy,t=>lower(.07+.83*t,k),.005,14)
  }
  for(const [x,y,z] of [[.404,.739,-.319],[.451,.501,-.054],[.361,.408,.827]]){
   bore(q,M,[x,y,z],.024,X);hoop(q,M.cool,[x+.004,y,z],.026,.004,X,22)
  }
  // Crimson wedge beneath the lower canopy lock.
  const strike=surf([
    [[0,.398,2.002],[.042,.413,1.983],[.091,.461,1.931],[.137,.486,1.849]],
    [[0,.349,2.112],[.046,.367,2.064],[.097,.403,1.99],[.141,.435,1.879]]]);
  sheet(q,M.red,20,7,strike,[0,-.037,0],Y,M.shade);
  seam(q,M.gap,t=>strike(t,1),.006)
 });
 seam(g,M.blue,t=>glass(t,.154),.016,42);
 const frame=(u,v)=>add(mix(glass(u,.154),glass(u,.023),v),[0,.007-.025*v,.001]);
 sheet(g,M.blue,31,6,frame,[0,-.021,0],Y,M.navy);
 // Tub, side restraints, padded head rest, yoke and digital dash.
 skin(g,M.carbon,32,[[-.622,.708,.128,.148,0,.575],[-.303,.479,.302,.109,0,.61],[.289,.415,.314,.058,0,.65],[.947,.353,.267,.059,0,.595],[1.556,.303,.179,.048,0,.47],[1.957,.27,.059,.067,0,.645]]);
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
 // The ram intake, spine and the dorsal blades stay on the chassis in both modes.
 skin(g,M.blue,48,[[-3.07,.938,.026,.052,0,.78],[-2.821,.948,.085,.099,0,.73],[-2.312,.969,.104,.133,0,.73],[-1.887,1.012,.149,.143,0,.81],[-1.512,1.013,.191,.184,0,.847],[-1.148,1.018,.23,.198,0,.77],[-.763,.989,.332,.188,0,.83],[-.549,.981,.332,.2,0,.98],[-.386,.937,.272,.201,0,.98]]);
 ball(g,M.chrome,[0,.939,-3.054],.075,.068,.065);
 const scoop=([z,y,w,h],t)=>{
  let a=t*tau,sy=Math.sin(a);
  return [w*signpow(Math.cos(a),.878)*(1-.13*sy),y+h*(sy<0?signpow(sy,.446):sy),z];
 };
 const cowl=(m,P)=>weldTube(g,m,(u,v)=>scoop(at(P,v),u),race?21:50,(P.length-1)*3);
 cowl(M.blue,[[-2.177,1.06,.046,.026],[-1.94,1.109,.117,.069],[-1.68,1.171,.153,.102],[-1.308,1.24,.163,.145],[-.984,1.29,.156,.162],[-.82,1.306,.145,.151]]);
 cowl(M.red,[[-.834,1.306,.146,.152],[-.77,1.307,.151,.156],[-.726,1.308,.143,.151],[-.717,1.308,.13,.14],[-.732,1.308,.122,.129],[-.806,1.307,.121,.126]]);
 cowl(M.black,[[-.765,1.307,.122,.128],[-.832,1.306,.098,.101],[-.878,1.306,0,0]]);
 seam(g,M.navy,t=>scoop([-.843,1.306,.148,.154],t),.004,40);
 twin(g,'V_fins',(q,s)=>{
  const fork=surf([
   [[.216,.948,-.323],[.317,.872,-.322],[.391,.726,-.259]],
   [[.208,1.089,-.514],[.326,.975,-.504],[.422,.794,-.431]],
   [[.168,1.119,-.799],[.316,1.019,-.803],[.396,.874,-.819]],
   [[.179,1.104,-1.181],[.263,1.001,-1.169],[.386,.909,-1.204]]]);
  sheet(q,M.blue,15,20,fork,[-.04,-.04,0],X,M.navy);
  const circle=t=>add(fork(.834+.081*Math.sin(t*tau),.442+.055*Math.cos(t*tau)),[.006,.002,.001]);
  seam(q,M.red,circle,.0046,26);
  const button=add(fork(.834,.442),[.005,.004,0]);
  bore(q,M,button,.026,[.92,.36,.15]);
  const fin=surf([
   [[.112,1.162,-1.527],[.097,1.177,-1.865],[.077,1.045,-2.127]],
   [[.226,1.399,-1.909],[.229,1.406,-2.143],[.202,1.33,-2.268]],
   [[.375,1.59,-2.247],[.389,1.588,-2.388],[.344,1.53,-2.481]],
   [[.591,1.809,-2.791],[.594,1.803,-2.888],[.583,1.79,-2.992]],
   [[.769,2.013,-3.335],[.773,2.011,-3.356],[.771,2.005,-3.377]]]);
  sheet(q,M.white,9,26,fin,(u,v)=>[-.038+.026*v,.001,0],X,M.cool);
  seam(q,M.cool,t=>fin(0,t),.0056,21)
 });
}

// Forward airfoil, two separate three-element marker clusters and amber nose lamps.
function front(root,M,D,rig,race){
 const yAt=(x,z)=>.147+.286*(2.593-z)+.025*Math.cos(4.5*x)+.025*x+.041*Math.max(0,x-.88)**2;
 const P=(x,z,h=0)=>[x,yAt(x,z)+h,z];
 twin(root,'Front',(g,s,tag)=>{
  const t=hinge(rig,g,'Wing_'+tag,[.763,.267,2.088],(b,a)=>[E,[.141*a,0,0]]);
  // The nose badge follows the hinged centre section.
  if(s>0) D(t,'badge',(u,v)=>P((u-.5)*.116,2.664+(.5-v)*.115),9,7);
  const outlineZ=x=>at([[2.83,1.93],[2.67,1.86],[2.538,1.773],[2.492,1.717],[2.467,1.677],[2.455,1.622],[2.449,1.532],[2.464,1.368],[2.478,1.279],[2.493,1.219]],x/1.211);
  const F=(u,v)=>{
   const x=u*1.211,[front,back]=outlineZ(x);
   return P(x,front+(back-front)*v)
  };
  sheet(t,M.white,51,13,F,[0,-.042,-.011],Y,M.cool);
  seam(t,M.cool,u=>F(u,0),.0053,35);
  const fl=(u,v)=>{
   const x=.604+u*.557;
   const top=at([[1.517],[1.45],[1.401],[1.343],[1.199],[1.08]],u)[0];
   return P(x,top+(outlineZ(x)[1]+.034-top)*v,.007+.014*(1-v))
  };
  sheet(t,M.red,23,5,fl,[0,-.038,-.014],Y,M.shade);
  for(let b of [.182,.71]){
   const p=add(fl(b,.252),[0,.003,0]);
   slab(t,M.cool,[[p[0]-.022,p[2]-.033],[p[0]+.022,p[2]-.033],[p[0],p[2]+.025]],(x,z)=>p[1]-.31*(z-p[2]),.004,.0009)
  }
  if(s>0)D(t,'9',(u,v)=>P(.403+(u-.5)*.216-(v-.5)*.042,2.015+(.5-v)*.344+.049*(.5-u)),18,18);
  else D(t,'sun',(u,v)=>P(.805+(.5-u)*.507+.039*(1-v),1.743+(.5-v)*.139+.204*(u-.5)),19,6);
  D(t,'light',(u,v)=>P(.348+(u-.5)*s*.237,2.434+(.5-v)*.084+(.5-u)*.067*s),16,5);
  // Raised black surrounds, dark bronze recess and polished amber centre.
  for(let [x,z,pts] of [
   [.81,2.222,[[.815,2.012],[.922,2.171],[.812,2.403],[.691,2.176]]],
   [.649,2.372,[[.656,2.208],[.786,2.456],[.493,2.465]]],
   [.974,2.347,[[.972,2.213],[1.104,2.446],[.848,2.436]]]
  ]){
   const parts=[[1,.003,M.black],[.822,.009,M.wheel],[.759,.013,M.gap],[.68,.016,M.brass]];
   for(let [f,h,mat] of parts){
    const c=pts.map(([i,j])=>[x+(i-x)*f,z+(j-z)*f]);
    slab(t,mat,c,(x,z)=>yAt(x,z)+h,.005,.002)
   }
   if(!race){
    for(let i=0;i<pts.length;i++){
     const a=pts[i],c=pts[(i+1)%pts.length];
     const row=(v,u)=>{const [w,k]=mix([x,z],mix(a,c,u),v*.636);return P(w,k,.024+.012*(1-v))};
     grid(t,M.reflector,5,2,(u,v)=>row(v,u),true)
    }
   }
  }
  // The aft stations of the fairing lift into a point; the outside skirt
  // is trimmed into two arches over the independently rotating front wheels.
  const A=[
   [.794,1.343,.021,.822,.752,.788],[.974,1.337,.108,.781,.614,.633],
   [1.207,1.323,.174,.724,.511,.501],[1.41,1.319,.206,.695,.489,.534],
   [1.657,1.315,.223,.656,.411,.434],[1.95,1.32,.224,.609,.394,.54],
   [2.148,1.33,.217,.554,.342,.465],[2.362,1.35,.187,.432,.199,.259],
   [2.659,1.379,.139,.294,.166,.178],[2.795,1.384,.104,.21,.187,.18]
  ];
  const top=(u,v)=>{
   const [z,x,w,y,inn,outer]=v;
   return [x+w*Math.sin(u*pi*.5),y-((u<0?y-inn:y-outer)*(1-Math.max(0,Math.cos(u*pi*.5))**.717))*(u<0?Math.abs(u)**(3.92*smooth(z,.966,1.59)*(1-smooth(z,2.11,2.415))):1),z]
  };
  const topAt=(u,z)=>top(u,profile(A,z));
  const fair=(u,v)=>top(u*2-1,at(A,v));
  sheet(g,M.white,31,45,fair,[0,-.031,0],Y,M.white);
  const inner=(u,v)=>{
   const z=1.267+1.447*u,p=topAt(-.995,z);
   return [p[0]-.029*v,p[1]*(1-v)+v*(yAt(p[0],z)-.02),z]
  };
  sheet(g,M.white,31,5,inner,[.018,-.003,.003],negX);
  const arch=z=>.26+Math.sqrt(Math.max(0,.281**2-Math.min((z-1.422)**2,(z-1.976)**2)));
  const wall=(u,v)=>{
   const z=.798+1.992*u,p=topAt(.992,z);
   const y=Math.min(p[1]-.007,Math.max(arch(z),.267+.38*smooth(1.218-z,0,.485)));
   return [p[0]-.012*v,p[1]*(1-v)+v*y,z]
  };
  sheet(g,M.white,79,5,wall,[-.021,0,0],X,M.cool);
  seam(g,M.gap,t=>wall(.153+.579*t,1),.005,49);
  const ramp=(u,v)=>{
   const [z,y,x,w,h]=at([[2.184,.224,1.352,.158,.085],[2.312,.226,1.358,.179,.095],[2.679,.201,1.382,.149,.061],[2.867,.158,1.392,.092,.057],[3.102,.109,1.395,.044,.036],[3.206,.063,1.397,.006,.009]],v);
   return [x+w*(2*u-1),y-.031*(2*u-1)**2+.002,z]
  };
  sheet(g,M.blue,13,28,ramp,(u,v)=>[0,-.071+.058*v,0],Y,M.navy);
  const tip=(u,v)=>{
   const [z,y,x,w,h]=at([[2.187,.13,1.352,.158,.095],[2.31,.137,1.358,.179,.095],[2.688,.126,1.38,.149,.061],[2.87,.095,1.388,.092,.057],[3.102,.074,1.395,.044,.036],[3.206,.059,1.397,.006,.009]],v);
   return [x+w*Math.sin(u*tau),y+h*signpow(Math.cos(u*tau),.54),z]
  };
  weldTube(g,M.blue,tip,race?15:36,race?12:26);
  const keelfin=surf([
   [[1.522,.078,2.218],[1.519,.066,2.592],[1.482,.043,2.89],[1.396,.049,3.185]],
   [[1.534,.18,2.224],[1.526,.149,2.561],[1.478,.099,2.909],[1.398,.062,3.181]],
   [[1.539,.226,2.214],[1.527,.207,2.542],[1.474,.167,2.848],[1.403,.073,3.167]]]);
  sheet(g,M.blue,25,6,keelfin,[-.033,0,0],X,M.navy);
  D(g,'xx',(u,v)=>keelfin(.314+.266*(u-.5)*s,.566+(v-.5)*.642),13,5,X);
  bore(g,M,add(keelfin(.138,.485),[.005,0,0]),.022,X);
  hoop(g,M.cool,add(keelfin(.138,.485),[.008,0,0]),.024,.004,X,16);
  // Amber fairing lenses. Each patch is mapped onto the same station curve.
  const light=(u,v,f,h)=>{
   const z=2.482+(.5-v)*.625*f;
   const w=at([[.172],[.551],[.53],[.429],[.334],[.221],[.022]],v)[0];
   return add(topAt(.071+(u-.5)*2*w*f,z),[0,h,.001])
  };
  for(let [f,h,m] of [[1,.006,M.wheel],[.938,.013,M.gold],[.837,.017,M.brass]]){
   grid(g,m,race?10:21,race?17:28,(u,v)=>light(u,v,f,h))
  }
  for(const [z,len,w] of [[2.613,.145,.096],[2.358,.133,.076]]){
   const [x,y]=topAt(.06,z);
   for(let [a,m] of [[1,M.gold],[.696,M.brass],[.287,M.led]]){
    const o=ball(g,m,[x,y+.018+.017*(1-a),z],w*a,.027,len*a,18);
    o.rotation.x=.543
   }
   rig.lamps.push({parent:g,pt:[x,y+.064,z+.037],color:0xffac20,size:.313})
  }
  const cover=(u,v)=>light(u,v,.952,.024+.07*Math.sin(pi*u)**.83*Math.sin(pi*v)**.623);
  const optic=grid(g,M.lens,race?10:24,race?17:33,cover);
  optic.renderOrder=4;
  for(let i of [0,1])seam(g,M.gold,k=>cover(i,k),.004,27);
  const alert=(u,v)=>add(topAt((u-.5)*(1-v)*.428,1.081-.087*v),[0,.005,0]);
  grid(g,M.black,8,7,alert);
 });

}

// The lower side scoops curve back, outwards then forward again before meeting
// the two vertical fences. The open channel below the bridge is not filled in.
function haunches(root,M,D,rig,race){
 twin(root,'Side_shell',(g,s,tag)=>{
  const sideF=surf([
   [[.24,.15,.586],[.372,.133,.361],[.534,.114,-.142],[.674,.106,-.551],[.986,.081,-.888],[1.359,.066,-1.013],[1.622,.048,-.866],[1.82,.041,-.535]],
   [[.277,.261,.5],[.42,.253,.313],[.555,.26,-.174],[.673,.251,-.64],[1.008,.26,-.993],[1.356,.221,-1.111],[1.619,.193,-.997],[1.807,.167,-.756]],
   [[.316,.371,.416],[.435,.392,.218],[.547,.415,-.167],[.681,.442,-.725],[.949,.466,-1.091],[1.271,.458,-1.241],[1.574,.464,-1.197],[1.785,.452,-1.033]],
   [[.33,.397,.38],[.422,.426,.21],[.525,.46,-.178],[.652,.486,-.739],[.881,.511,-1.143],[1.194,.523,-1.324],[1.517,.574,-1.366],[1.785,.701,-1.321]]]);
  sheet(g,M.white,55,14,sideF,[-.008,-.009,-.062],Z,M.cool);

  const cove=(u,v)=>{
   const p=sideF(u,1);
   const inner=at([[.208,.447,.228],[.241,.519,-.01],[.246,.58,-.491],[.316,.581,-1.13],[.617,.501,-1.69],[1.019,.518,-1.859],[1.382,.605,-1.833],[1.727,.818,-1.568]],u);
   return add(mix(p,inner,v),[0,.03*Math.sin(v*pi),.013*v])
  };
  sheet(g,M.navy,43,9,cove,[0,-.077,-.007],Y);
  seam(g,M.blue,u=>cove(u,.06),.007,37);
  // A continuous surface for each inscription running around the concave inlet.
  const mark=(id,cu,w,cv,h)=>D(g,id,(a,b)=>sideF(cu+(a-.5)*w*s,cv+(b-.5)*h),20,7,[.811,.051,.591],.005);
  mark('com',.55,.209,.678,.219);
  mark('sun',.246,.115,.291,.205);
  mark('wings',.343,.062,.371,.315);
  mark('sva',.152,.061,.291,.186);
  
  const rise=surf([
   [[1.82,.041,-.535],[1.813,.052,-.994],[1.815,.053,-1.384],[1.822,.074,-1.701],[1.834,.234,-1.818]],
   [[1.807,.167,-.756],[1.799,.197,-1.047],[1.804,.231,-1.409],[1.827,.283,-1.691],[1.842,.35,-1.815]],
   [[1.785,.452,-1.033],[1.774,.472,-1.161],[1.787,.499,-1.434],[1.821,.516,-1.732],[1.849,.571,-1.823]],
   [[1.785,.701,-1.321],[1.772,.715,-1.435],[1.794,.733,-1.549],[1.83,.759,-1.79],[1.844,.771,-1.867]],
   [[1.791,.853,-1.449],[1.825,.869,-1.515],[1.839,.864,-1.645],[1.85,.87,-1.846],[1.842,.878,-1.895]]]);
  sheet(g,M.white,31,24,rise,[-.062,0,-.016],X,M.cool);
  const R=(id,cu,w,cv,h)=>D(g,id,(u,v)=>rise(cu+(u-.5)*w*s-.268*h*(v-.5),cv+(v-.5)*h-.051*s*(u-.5)),21,13,X,.004);
  R('S',.628,.312,.401,.299);R('sva',.571,.215,.617,.115);
  R('slick',.493,.442,.119,.086);
  // Rounded rectangular access door and seam at the root of each arch.
  const inlet=(u,v)=>rise(.175+.111*signpow(2*u-1,.71)-.123*(v-.5),.62+.205*(2*v-1));
  const trace=t=>{
   const a=t*tau;
   return add(inlet(.5+.5*signpow(Math.cos(a),.5),.5+.5*signpow(Math.sin(a),.419)),[.006,0,.005])
  };
  seam(g,M.gap,trace,.009,43);
  seam(g,M.cool,t=>add(trace(t),[.005,0,.005]),.0047,43);
  const top=(u,v)=>{
   const a=pi*(1-u),dz=.473*Math.cos(a),z=-2.283+dz;
   const lower=.452+.47*Math.sin(a);
   return [1.854+.004*v,lower+(1.007-lower)*v,z]
  };
  sheet(g,M.white,43,9,top,[-.085,0,0],X,M.cool);
  seam(g,M.gap,t=>top(t,0),.007,39);
  const spat=surf([
   [[1.842,.491,-2.744],[1.809,.586,-2.876],[1.723,.674,-3.016]],
   [[1.838,.716,-2.73],[1.842,.723,-2.89],[1.765,.796,-3.041]],
   [[1.846,.917,-2.635],[1.82,.921,-2.848],[1.785,.92,-3.106]]]);
  sheet(g,M.white,14,9,spat,[-.131,0,.01],X,M.cool);
  const bumper=surf([
   [[1.165,.489,-2.893],[1.366,.498,-2.897],[1.664,.504,-2.887],[1.83,.488,-2.784]],
   [[1.142,.72,-3.102],[1.359,.746,-3.095],[1.616,.738,-3.078],[1.788,.72,-3.033]],
   [[1.144,.859,-3.093],[1.323,.891,-3.097],[1.61,.894,-3.082],[1.776,.869,-3.097]]]);
  sheet(g,M.white,23,11,bumper,[0,0,.055],back,M.cool);
  const lens=(u,v)=>{
   let a=at([[.033,.952],[.229,.537],[.479,.468],[.766,.677],[.95,.932]],u);
   return add(bumper(a[0],a[1]+(.968-a[1])*v),[0,0,-.015])
  };
  sheet(g,M.ruby,22,9,lens,[0,0,.019],back,M.red);
  for(let i=1;i<=5;i++)seam(g,M.red,t=>add(lens(.096+i*.13,.09+t*.85),[0,0,-.004]),.006,8);
  D(g,'sun',(u,v)=>bumper(.596-(u-.5)*s*.411,.207+(v-.5)*.16),13,5,back);
 })
}

// Twin-level rear deck, tipped winglets and undertray.
function deck(root,M,D,rig,race){
 twin(root,'Deck',(g,s)=>{
  const panel=surf([
   [[.239,.794,-.425],[.411,.872,-.875],[.579,.897,-1.266],[.853,.982,-1.411],[1.23,1.053,-1.516],[1.592,1.089,-1.612],[1.812,.986,-1.539]],
   [[.181,.838,-1.029],[.417,.96,-1.414],[.642,.976,-1.623],[.919,1.036,-1.814],[1.269,1.108,-1.886],[1.606,1.137,-1.915],[1.82,1.052,-1.867]],
   [[.137,.909,-1.765],[.399,.991,-1.944],[.688,1.003,-2.015],[.948,1.056,-2.054],[1.262,1.113,-2.072],[1.642,1.158,-2.111],[1.897,1.126,-2.133]],
   [[.072,.938,-2.418],[.424,.997,-2.429],[.659,1,-2.433],[.964,1.035,-2.439],[1.276,1.081,-2.468],[1.659,1.132,-2.509],[1.873,1.147,-2.547]],
   [[.041,.956,-2.711],[.417,.95,-2.721],[.661,.953,-2.746],[.963,.972,-2.761],[1.262,.999,-2.779],[1.647,1.052,-2.845],[1.857,1.079,-2.878]]]);
  const white=(u,v)=>panel(u,.459*v);
  const blue=(u,v)=>panel(u,.459+.541*v);
  sheet(g,M.white,41,20,white,[0,-.055,0],Y,M.cool);
  sheet(g,M.blue,41,20,blue,[0,-.072,0],Y,M.navy);
  seam(g,M.white,u=>white(u,0),.009,43);
  D(g,'GREUS',(u,v)=>{const a=.649+.337*(u-.5)*s;return white(a,.73+.34*(v-.5)-.53*(a-.65))},32,8);
  // A red band at the back between the elevating doors and the wing fences.
  const spar=(u,v)=>add(panel(u,1),[0,-.014*v-.006+.009*Math.sin(pi*v),-.328*v]);
  sheet(g,M.red,32,8,spar,[0,-.058,0],Y,M.shade);
  for(let i of [.433,.718]){
   sheet(g,M.white,3,7,(u,v)=>add(spar(i+.004*u,.57+.283*v),[0,.003,0]),[0,-.004,0],Y);
   seam(g,M.shade,t=>spar(i-.006,t),.003,10)
  }
  // Wrap the upper panel down over the wheel and pull the top lip inwards.
  const fence=surf([
   [[1.787,.812,-1.431],[1.889,.806,-1.812],[1.921,.94,-2.227],[1.921,.898,-2.59],[1.886,.872,-2.916],[1.829,.816,-3.168]],
   [[1.854,.937,-1.454],[1.918,.974,-1.803],[1.948,1.078,-2.189],[1.95,1.052,-2.613],[1.919,.991,-2.99],[1.854,.98,-3.187]],
   [[1.808,1.048,-1.522],[1.861,1.132,-1.919],[1.919,1.204,-2.245],[1.932,1.244,-2.611],[1.922,1.204,-2.913],[1.891,1.117,-3.167]],
   [[1.734,1.083,-1.794],[1.811,1.207,-2.083],[1.877,1.326,-2.319],[1.853,1.404,-2.596],[1.856,1.392,-2.855],[1.863,1.28,-3.151]],
   [[1.729,1.114,-2.11],[1.752,1.268,-2.24],[1.743,1.439,-2.466],[1.699,1.51,-2.646],[1.717,1.477,-2.844],[1.799,1.342,-3.061]],
   [[1.743,1.128,-2.283],[1.624,1.334,-2.453],[1.521,1.461,-2.583],[1.442,1.567,-2.646],[1.37,1.598,-2.632],[1.325,1.603,-2.607]]]);
  sheet(g,M.blue,37,35,fence,(u,v)=>[-.069+.059*v,-.018,0],X,M.navy);
  seam(g,M.navy,t=>fence(t,1),.005,32);
  D(g,'gp',(u,v)=>fence(.23+.365*(u-.5)*s,.147+.103*(v-.5)),31,7,X,.006);
  D(g,'9',(u,v)=>fence(.6+.206*(u-.5)*s+.031*(v-.5),.396+.291*(v-.5)),25,18,X,.005);
  bore(g,M,add(fence(.758,.061),[.005,0,0]),.021,X);hoop(g,M.white,add(fence(.758,.061),[.01,0,0]),.028,.0046,X,20);
  // Wheelhouse top and front transition into the intake wall.
  const returnWall=surf([
   [[1.372,.423,-1.423],[1.487,.48,-1.441],[1.646,.51,-1.367],[1.758,.601,-1.225]],
   [[1.493,.666,-1.585],[1.545,.714,-1.56],[1.707,.709,-1.443],[1.782,.764,-1.363]],
   [[1.507,1.011,-1.635],[1.618,1.047,-1.655],[1.715,.998,-1.589],[1.805,.909,-1.459]]]);
  sheet(g,M.white,19,14,returnWall,[.019,-.02,-.096],Z,M.cool);
  const shroud=(u,v)=>mix(returnWall(0,v),[.509,.502+v*.44,-1.989+.189*v],u);
  sheet(g,M.navy,12,8,shroud,[0,-.009,-.058],Z,M.carbon);
  const brace=(u,v)=>mix([1.745-.108*u,.662+.095*u,-1.33-.294*u],add(white(.967-.038*u,.189*u),[0,-.024,0]),v);
  sheet(g,M.white,7,9,brace,[.052,0,-.06],Z,M.cool);
  const arch=(u,v)=>[1.182+.66*u,.491+.489*Math.sin(v*pi),-2.283+.495*Math.cos(v*pi)];
  sheet(g,M.carbon,12,35,arch,[0,.047,0],Y);
  const join=(u,v)=>{
   const p=fence(.49*u,0);
   return mix(p,[1.745+.086*u,.834+.048*Math.sin(u*pi),-1.444-u*.773],v)
  };
  sheet(g,M.blue,19,4,join,[0,.108,0],down,M.navy);
  const base=(u,v)=>[.003+1.297*u,.346+.147*Math.sqrt(u)+.039*v+.013*Math.sin(pi*v),-2.142-.801*v+.056*u];
  sheet(g,M.navy,16,8,base,[0,-.088,0],Y,M.blue);
  const lip=(u,v)=>add(base(u,1),[0,-.092+.101*v,-.028]);
  sheet(g,M.blue,21,5,lip,[0,0,.043],back);
  D(g,s>0?'gp':'garland',(u,v)=>lip(.665+(.5-u)*s*.402,.492+.573*(v-.5)),19,5,back);
  // Air tunnel flanking the fuselage has a red flush guide and a white insert.
  const fin=surf([
   [[.38,.616,-.942],[.566,.579,-1.161],[.639,.541,-1.429]],
   [[.422,.73,-1.021],[.613,.714,-1.218],[.697,.69,-1.549]],
   [[.43,.843,-1.18],[.652,.887,-1.396],[.735,.917,-1.617]]]);
  sheet(g,M.red,14,9,fin,[-.052,.008,-.022],X,M.shade);
  sheet(g,M.navy,12,10,(u,v)=>mix(add(fin(0,v),[-.016,0,0]),[.304,.55+v*.345,-1.596],u),[-.022,0,.002],X);
  sheet(g,M.cool,9,5,(u,v)=>add(fin(u*.416,v*.177+.468),[0,.002,.016*(1-u)]),[0,-.039,0],Y);
 });
 skin(root,M.dark,21,[[-3.054,.383,.059,.059,0,.752],[-2.978,.427,.14,.121,0,.572],[-2.761,.462,.232,.13,0,.499],[-2.412,.396,.226,.194,0,.494]]);
 skin(root,M.carbon,24,[[-2.975,.298,.117,.108,0,.691],[-2.8,.29,.208,.169,0,.659],[-2.547,.242,.336,.159,0,.56],[-2.223,.299,.325,.189,0,.61]]);
 cyl(root,M.chrome,[0,.392,-3.06],.049,.021,Z,24);
 hoop(root,M.black,[0,.392,-3.071],.061,.014,Z)
}

// Twin linear boosters. The leading tips and centre air intake remain fixed.
// The lower nozzle shoe runs on a separate link from the painted cover.
// All travel can be inspected with a continuous extension value in [0,1].
function boosters(root,M,D,rig,race){
 twin(root,'Engine',(g,s,tag)=>{
  const x=.548,y=1.043,z=-3.174,C=(z,r=y)=>[x,r,z];
  const lid=hinge(rig,g,'Hood_'+tag,C(-2.866),(b)=>[[0,.245*b,-.018*b],[-.009*b,0,0]]);
  const bottom=hinge(rig,g,'Shoe_'+tag,C(-3),(b)=>[[0,-.065*b,-.03*b]]);
  const bell=hinge(rig,g,'Duct_'+tag,C(z),b=>[[0,.091*b,-.026*b],E,[1,1+1.051*b,1]]);
  const carriage=hinge(rig,g,'Barrel_'+tag,C(-2.1),b=>[[0,-.063+.201*smooth(b,.032,.913),-.029*b]]);
  const muzzle=hinge(rig,g,'Throat_'+tag,C(-1.557),b=>[[0,-.098+.246*smooth(b,.047,.99),-.084+.132*smooth(b,.23,.87)]]);
  const J=(z,a=0,b=0)=>[x+a,y+b,z];
  for(let k of [-1,1]){
   const anchored=hinge(rig,g,'Lift_'+tag+(k<0?'_F':'_A'),J(-2.307+.342*k,0,-.149),
    b=>[E,E,[1,1+1.167*b,1]]);
   cyl(anchored,M.dark,J(-2.307+.342*k,0,-.057),.054,.18,Y,18);
   hoop(anchored,M.nickel,J(-2.307+.342*k,0,-.043),.054,.004,Y,18)
  }
  // Fixed nose cap and blue keel.
  skin(g,M.blue,34,[[-2.8,.912,.234,.135,x,.712],[-2.491,.929,.283,.137,x,.675],[-2.003,.94,.264,.098,x,.72],[-1.592,.947,.216,.093,x,.728],[-1.33,.965,.164,.082,x,.85],[-1.153,.947,.093,.05,x,.88],[-1.066,.926,.014,.024,x,.875]]);
  skin(g,M.blue,25,[[-1.413,.986,.18,.128,x,.934],[-1.348,.983,.157,.109,x,.908],[-1.168,.967,.087,.063,x,.931],[-1.085,.942,.026,.027,x,.89]]);
  const A=[[-2.747,.307,.232,1.043],[-2.536,.308,.264,1.031],[-2.243,.295,.286,1.01],[-1.917,.276,.297,.992],[-1.663,.244,.261,.985],[-1.509,.217,.223,.982],[-1.376,.184,.154,.979]];
  const hood=(u,v)=>{
   const [q,w,h,b]=at(A,v);
   return [x+w*signpow(Math.cos(pi*u),.943),b+h*signpow(Math.sin(pi*u),.739),q]
  };
  sheet(lid,M.blue,31,34,hood,(u,v)=>[-.017*Math.cos(pi*u),-.014-.015*Math.sin(pi*u),-.002],Y,M.navy);
  seam(lid,M.blue,t=>hood(t,1),.01,31);
  seam(lid,M.navy,t=>add(hood(0,t),[0,-.011,0]),.004);
  D(lid,'sugo',(u,v)=>hood(.147+.099*(v-.5),.286-.383*(u-.5)*s),27,8,[1,.68,0],.004);
  if(!race){
   seam(lid,M.navy,t=>hood(t,.88),.003,39);
   for(let h of [.075,.862])bore(lid,M,add(hood(.109,h),[.002,0,0]),.009,X)
  }
  // Ram cartridges, telescoping sections, clamp bands and exposed fuel lines.
  cyl(carriage,M.nickel,C(-2.164),.156,1.241,Z,44);
  spun(carriage,M.piston,[x,y,0],[[-2.662,.165],[-2.465,.169],[-2.439,.165],[-2.071,.163],[-2.058,.158],[-1.739,.151],[-1.713,.135]],Z,42);
  for(const [a,w,r,m] of [[-2.778,.102,.203,M.red],[-2.597,.036,.176,M.dark],[-2.463,.029,.18,M.dark],[-2.354,.056,.174,M.nickel],[-2.311,.018,.178,M.gap],[-1.736,.09,.157,M.dark],[-1.681,.013,.152,M.brass]]){
   cyl(carriage,m,C(a),r,w,Z,40);
   if(!race)hoop(carriage,M.black,C(a+w*.5+.002),r*.966,.006,Z,33)
  }
  for(let n=0;n<10;n++){
   const a=tau*n/10,p=(z,r)=>J(z,r*Math.cos(a),r*Math.sin(a));
   if(!race)cyl(carriage,M.dark,p(-2.357,.175),.01,.012,[Math.cos(a),Math.sin(a),0],6);
   if(n%2===0)rod(carriage,M.dark,p(-2.305,.164),p(-1.745,.165),.011,8)
  }
  for(let k of [-1,1]){
   rod(carriage,M.gold,J(-1.827,k*.159,.019),J(-1.538,k*.154,.02),.024,12);
   rod(carriage,M.nickel,J(-1.728,k*.13,-.062),J(-1.55,k*.122,-.056),.013,10);
   box(carriage,M.nickel,J(-1.825,k*.163,.012),[.037,.055,.107],.008)
  }
  cyl(muzzle,M.dark,C(-1.59),.139,.295,Z,35);
  for(let a of [-1.614,-1.487,-1.423])hoop(muzzle,M.red,C(a),.133,.017,Z,36);
  spun(muzzle,M.red,[x,y,0],[[-1.547,.143],[-1.481,.151],[-1.467,.144],[-1.414,.146],[-1.394,.138],[-1.392,.119],[-1.411,.115],[-1.448,.117]],Z,40);
  cyl(muzzle,M.black,C(-1.439),.116,.021,Z,38);
  cyl(muzzle,M.wheel,C(-1.426),.06,.048,Z,24,.045);
  cyl(muzzle,M.black,C(-1.395),.039,.014,Z,18);
  hoop(muzzle,M.chrome,C(-1.397),.044,.006);
  cyl(muzzle,M.nickel,C(-1.387),.019,.011,Z,12);
  for(let i=0;i<11;i++){
   const a=tau*i/11;
   rod(muzzle,M.dark,J(-1.418,.057*Math.cos(a),.057*Math.sin(a)),J(-1.428,.109*Math.cos(a+.194),.109*Math.sin(a+.194)),.006,5)
  }
  // Segmented exhaust. Two U-shaped red shells slide over corrugated heat shields.
  const Q=(u,k,q,w,h,e=.651)=>[x+w*signpow(Math.cos(pi*u),e),y+k*h*signpow(Math.sin(pi*u),e),q];
  for(let k of [-1,1]){
   const parent=k>0?lid:bottom;
   const housing=(u,v)=>{
    const [q,w,h]=at([[-2.69,.303,.238],[-2.766,.316,.25],[-2.902,.312,.246],[-3.083,.295,.219],[-3.164,.266,.19],[-3.186,.249,.174],[-3.185,.231,.154],[-3.151,.226,.151],[-2.947,.218,.14]],v);
    return Q(u,k,q,w,h)
   };
   sheet(parent,M.red,31,31,housing,(u,v)=>[-.012*Math.cos(u*pi),-.017*k*Math.sin(pi*u),.003],k>0?Y:down,M.shade);
   seam(parent,M.red,t=>housing(t,.647),.008,36);
   for(let r of [.06,.26])seam(parent,M.shade,t=>housing(t,r),.005,29);
   seam(parent,M.shade,t=>Q(t,k,-3.142,.232,.149),.008,23);
   for(let j of [-1,1]){
    box(parent,M.red,J(-3.022,j*.265,k*.008),[.037,.032,.227],.011);
   }
  }
  const shell=(u,v)=>{
   let a=tau*u;
   let w=.226+.016*Math.sin(10*pi*v)*Math.sin(pi*v)+.023*Math.cos(4*pi*signpow(Math.sin(a),.643))*Math.abs(Math.cos(a))**4;
   return J(-2.647-v*.503,w*signpow(Math.cos(a),.63),.126*signpow(Math.sin(a),.643))
  };
  weldTube(bell,M.dark,shell,race?19:45,race?19:43);
  const lip=(u,v)=>{
   const [q,w,h]=at([[-3.129,.237,.139],[-3.16,.231,.137],[-3.169,.219,.123],[-3.159,.199,.114],[-3.086,.199,.108],[-2.924,.164,.105]],v);
   return [x+w*signpow(Math.cos(tau*u),.67),y+h*signpow(Math.sin(tau*u),.63),q]
  };
  weldTube(bell,M.shade,lip,race?21:48,13);
  seam(bell,M.red,t=>lip(t,.364),.007,41);
  seam(bell,M.dark,t=>lip(t,.652),.006,38);
  box(bell,M.black,C(-2.92),[.39,.24,.059],.029);
  for(let i=-3;i<=3;i++)box(bell,M.dark,J(-2.971,0,i*.028),[.282-.011*Math.abs(i),.009,.034],.004);
  for(let k of [-1,1]){
   const baffle=(u,v)=>{
    const h=(v-.5)*.255,d=(.5+.5*Math.cos(tau*v*4));
    return J(-2.815-u*.332,k*(.224+.034*d-.018*u),h)
   };
   sheet(bell,M.carbon,8,28,baffle,[-.021*k,0,0],k>0?X:negX,M.dark);
   seam(bell,M.red,t=>add(baffle(1,t),[.006*k,0,-.006]),.0057,41);
   for(let j=0;j<4;j++)seam(bell,M.dark,t=>add(baffle(t,j/4+.125),[.006*k,0,.001]),.006,9)
  }
  for(let i=0;i<2;i++)seam(bell,M.core,t=>lip(.5*t+.5*i,.923),.005,23);
  rig.nozzles.push({parent:g,pt:C(-3.25,1.159),color:0xff5115,size:.578})
 })
}
