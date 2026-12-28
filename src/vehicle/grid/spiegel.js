import * as T from 'three';
import {sampleCarBody,pi,Z,add,material,paint,group,mesh,box,ball,cyl,hoop,rod,pipe,slab,side,face,reverse,grid,loft,weldSeam,spun,bore,twin,compact,mix,at,surf,sheet,V3,seam,stamp,hinge,smooth,skin,tau,V,X,Y,UP,mul,lim,both} from './geometry.js';
// SPIEGEL HP-022. +Z is the nose. Body stations are in model space.
const E=[0,0,0],down=[0,-1,0],back=[0,0,-1],negX=[-1,0,0];
const profile=(a,z)=>{let l=0,h=1;for(let i=0;i<15;i++){let t=(l+h)/2;if(at(a,t)[0]<z)l=t;else h=t}return at(a,(l+h)/2)};
// Hand-drawn markings and the etched windows share one removable print layer.
function graphics(race,silverPaint){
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
 const black='#0c1021',wine=silverPaint?'#98223d':'#291830',nickel='#aebfcf',edge=silverPaint?'#122959':'#411226';
 const label=(k,st,x,y,w,h,col=black,face='Detail',slant=.018,wt=680)=>patch(k,x,y,w,h,()=>txt(st,2,7,96-Math.abs(slant)*68,81,col,wt,face,slant));
 function circle(x,y,r,col,w=0){
  ctx.beginPath();ctx.arc(x,y,r,0,tau);
  if(w){ctx.lineWidth=w;ctx.strokeStyle=col;ctx.stroke()}else{ctx.fillStyle=col;ctx.fill()}
 }
 patch('num',8,8,321,458,()=>{
  if(silverPaint){
   ctx.save();ctx.scale(1,.676);circle(50,47,43.8,black,9);circle(50,47,34,black,16);ctx.restore();
   path([[73,34],[98,35],[62,82],[33,82]],black);path([[31,85],[60,85],[51,97],[22,97]],black)
  }else{
   path([[3,5],[26,5],[26,47],[16,47],[16,17],[5,17]],black);
   path([[16,52],[26,52],[26,95],[16,95]],black);
   for(let y of [5,52]){
    path([[32,y],[95,y],[95,y+43],[84,y+43],[84,y+10],[43,y+10],[43,y+43],[32,y+43]],black);
   }
   path([[34,85],[91,85],[91,95],[34,95]],black)
  }
 });
 patch('quest',350,10,294,361,()=>{
  for(let [sz,col] of [[5,'#ebf4ff'],[2,edge],[0,'#127ec2']]){
   path([[86,4],[75,27],[50,41],[33,62],[29,81],[18,69],[17,50],[28,32],[46,19],[75,11],[86,4]],col,sz);
   path([[36,88],[35,73],[49,57],[71,46],[78,57],[76,76],[63,92],[49,96],[36,88]],col,sz)
  }
  path([[19,58],[41,28],[74,14],[50,29]],'#72e3ff')
 });
 label('questword','Quest',336,390,309,85,black,'serif',.04,800);
 patch('sponsor',672,11,1350,177,()=>{
  if(silverPaint)txt('BAUMLER BC Holding',1,6,97,72,wine,440);
  else{
   path([[4,57],[42,27],[61,27],[92,9],[99,20],[53,70],[32,70]],'#eff4fb');
   path([[0,69],[59,53],[97,27],[63,80]],'#346d9b');
   txt('ZENDER',11,14,72,68,'#141b32',850,'Race',.3)
  }
 });
 patch('storm',672,206,705,286,()=>{
  for(let j=0;j<5;j++)path([[3,6+3*j],[17,6+3*j]],j%2?'#fafaff':'#ca1d34',3);
  path([[3,5],[9,5],[9,13],[3,13]],'#163976');
  txt('J. GUDERIAN',20,6,64,13,black,660);
  txt('STOBRAMS',2,30,96,32,black,880,'Detail',.066);txt('STORMZENDER',3,71,94,21,black,680)
 });
 patch('badge',1396,214,623,263,()=>{
  txt('SPIEGEL',3,6,94,40,black,550,'Race');
  txt('H P - 0 2 2',7,62,86,30,black,600);
 });
 patch('trademark',13,514,1091,220,()=>{
  for(let top of [7,91])path([[17,top],[55,top-4],[81,top],[45,top+3]],black);
  path([[2,63],[26,19],[73,23],[98,36],[86,76],[55,88],[21,74]],black,1.8);
  txt('ZEON',3,22,80,57,black,910,'Race',.66);
  path([[5,44],[56,38],[96,42],[40,50]],'#ced2dd');path([[2,68],[91,57],[96,61],[42,66]],black);
 });
 label('wing','PARTNER',1123,518,906,199,black,'Race',.185,820);
 label('fin','POCKETS',12,761,766,207,black,'Detail',.015,680);
 patch('foot',790,750,1236,224,()=>{txt('CATIA   DESIGN',3,6,93,70,black,420,'serif');path([[2,84],[97,84]],black,6)});
 label('short','HP-022',13,998,498,142,black,'serif',.015,770);
 label('bundy','BUNDY',533,998,641,215,black,'Detail',0,945);
 label('bs','B.S',1193,1003,310,184,black,'serif',.12,690);
 label('mcs','M.C.S',1517,1001,514,164,edge,'Race',.008,470);
 label('soc','SOCINA ◩',12,1236,684,137,black,'Detail',.014,445);
 label('pres','PRESARIⅡ',710,1235,658,130,black,'Race',0,440);
 label('performance','Performance',1396,1227,628,145,black,'serif',.18,530);
 patch('side',12,1401,868,248,()=>{
  txt('HP-022',26,7,48,34,black,480);
  txt('STORMZENDER',4,53,87,37,black,520,'Race',.07)
 });
 patch('deck',896,1402,637,237,()=>{
  if(!silverPaint)txt('EMIL LISTAG',3,3,88,45,black,620,'serif',.06);
  if(!silverPaint)txt('INFORMATIK',4,55,88,34,black,470,'serif')
 });
 patch('etch',1555,1402,467,467,()=>{
  let c=silverPaint?'#071940ed':'#56101ab7';
  for(let i=0;i<36;i++){
   const a=i*pi/18,pt=r=>[50+r*Math.cos(a),50+r*Math.sin(a)];
   path([pt(28),pt(46)],c,.64)
  }
  for(let r of [18,22,26,29,46])circle(50,50,r,c,1.43);
  for(let i=0;i<12;i++)circle(50+24*Math.cos(i*pi/6),50+24*Math.sin(i*pi/6),.85,c)
 });
 label('arm','FUTURE DESIGN',20,1698,747,107,black,'Race',.04,570);
 label('ref','SETI • E',826,1698,523,111,black,'Race',0,560);
 label('plate','HP-022',22,1874,497,124,black,'Detail',.09,570);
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

// Rolling gear, paint choices and deployable hardware use common pivot locations.
const FX=1.235,FZ=2.025,FR=.273,FW=.284,RX=1.434,RZ=-2.085,RR=.45,RW=.447;
const tuckF=b=>.667*smooth(b,.09,.74),tuckR=b=>.49*smooth(b,.23,.84);
function lacquer(race){
 const M={
  shell:paint('Coachwork',0xd3dbe5,.789,.272),
  flank:paint('Splitters and shutters',0xbfc6d7,.756,.316),
  metal:paint('Raised elements',0xe3ebf5,.779,.238),
  line:paint('Inlaid colour',0x173baf,.505,.236),
  band:paint('Contrast edge',0x335ddd,.613,.234),
  etch:material('Beneath inlay',0x081754,.337,.351),
  yellow:paint('Lemon pinstripe',0xffe610,.352,.263),
  brass:material('Anodised gold',0xc99c53,.779,.284),
  led:material('Running light',0xd3ecff,.457,.142,{emissive:0xb3deff}),
  ruby:paint('Rear lamp',0xcf182e,.462,.217),
  core:material('Exhaust heat',0x152139,.379,.317,{emissive:0x51bcff}),
  nickel:material('Brushed aluminium',0xbcc1cf,.826,.311),
  chrome:material('Machined edge',0xe7efff,.868,.201),
  carbon:material('Carbon laminate',0x1c1d25,.368,.429),
  wheel:paint('Rotor finish',0x242630,.625,.29),
  dark:material('Gunmetal',0x474953,.744,.342),
  tyre:material('Rubber',0x0f1014,.046,.58),
  edge:material('Tyre mould marks',0x1a1c22,.058,.542),
  black:material('Recess',0x060915,.118,.476),
  gap:material('Panel joins',0x222332,.42,.399)
 };
 if(race){
  M.chrome=M.nickel;M.edge=M.tyre;M.gap=M.black;M.wheel=M.carbon;
  for(const a of Object.values(M))if(a.isMeshPhysicalMaterial)a.clearcoat=0
 }
 return M;
}
export function createSpiegel({merge=true,race=false,livery='silver'}={}){
 return sampleCarBody(race,()=>{
  const model=group(null,'Spiegel_HP_022'),M=lacquer(race),D=graphics(race,true);
  const rig={wheels:[],steering:[],nozzles:[],motion:[],lamps:[]};
  for(const fn of [spine,deck,driveline,front,rear])fn(model,M,D,rig,race);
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
  const maps={silver:D.ink.map};
  function setLivery(name){
   const p=name!=='pink';name=p?'silver':'pink';
   if(name===rig.livery)return;
   rig.livery=name;
   if(!maps[name])maps[name]=graphics(race,p).ink.map;
   D.ink.map=maps[name];
   for(const [key,w,r] of [
    ['shell',0xd6dce7,0xe28ac1],['flank',0xbac3d3,0xbe68a3],['metal',0xe2e8f5,0xf499c9],
    ['line',0x1233aa,0xa72b39],['band',0x4872e7,0xde5263],['etch',0x0b1b53,0x591224],
    ['core',0x11263d,0x471b21],['ruby',0xc2182a,0xffc625]
   ])M[key].color.setHex(p?w:r);
   M.shell.metalness=p?.794:.641;M.ruby.emissive.setHex(p?0xc91616:0xd88610);
   M.core.emissive.setHex(p?0x44bafe:0xff7b30)
  }
  function animate({distance=0,steer=0,extension=0,aero=0,headlights=false}={}){
   const a=smooth(aero),b=lim(extension);rig.progress=b;rig.boost=smooth(b,.13,.79);
   steer=T.MathUtils.clamp(steer,-.26,.26);rig.turn=steer*(1-.786*smooth(b,.02,.57));
   for(const p of rig.wheels)p.group.rotation.x=distance/p.radius;
   for(const p of rig.steering)p.group.rotation.y=p.sign*p.ratio*rig.turn;
   for(const {h,fn,origin} of rig.motion){
    const [delta,rot,sc]=fn(b,a);
    h.position.set(...add(origin,delta));if(rot)h.rotation.set(...rot);if(sc)h.scale.set(...sc)
   }
   M.led.emissiveIntensity=headlights?3.85:.034;M.ruby.emissiveIntensity=.43+.12*rig.boost;
   M.core.emissiveIntensity=.008+.964*smooth(b,.795,1)
  }
  setLivery(livery);animate();return {model,animate,rig,materials:M,setLivery}
 })
}
// Readable on either side even after the port/starboard reflection.
const lr=(u,s)=>.5+s*(.5-u);
function legend(g,D,k,x,y,z,w,h,s,rot=0,offset=X,l=.004){
 D(g,k,(u,v)=>{
  const a=(.5-u)*w*s,b=(v-.5)*h;
  return [x,y+b*Math.cos(rot)+a*Math.sin(rot),z+a*Math.cos(rot)-b*Math.sin(rot)]
 },9,4,offset,l)
}
function wheel(g,M,rig,race,tag,front){
 const [x,y,z,width]=front?[FX,FR,FZ,FW]:[RX,RR,RZ,RW];
 const r=y,w=width/2,p=[x,y,z],t=group(g,(front?'Front_tyre_':'Rear_tyre_')+tag,p);
 rig.wheels.push({group:t,radius:r});
 const tt=(a=0,b=0,c=0)=>[w+a*r,b*r,c*r];
 const tire=[[-w,.719],[-w-.011,.824],[-w-.01,.882],[-w+.004,.956],[-w+.023,.989],[-w+.047,.998],[0,1],[w-.047,.998],[w-.023,.989],[w-.004,.962],[w+.008,.923],[w+.012,.837],[w+.009,.794],[w,.707],[w-.022,.673],[-w,.674],[-w,.719]];
 spun(t,M.tyre,E,tire.map(([a,b])=>[a,b*r]),X,64);
 if(!race)for(const rad of [.795,.82,.896])hoop(t,M.edge,[w+.010,0,0],rad*r,.0027,X,58,4);
 spun(t,M.chrome,E,[[w-.042,.768],[w,.762],[w+.013,.739],[w+.013,.696],[w+.008,.677],[w-.055,.66],[w-.106,.66]].map(([a,b])=>[a,b*r]),X,64);
 cyl(t,M.wheel,tt(-.28),r*.68,r*.335,X,48);
 cyl(t,M.black,tt(-.14),r*.643,r*.066,X,48);
 for(let i=0;i<16;i++){
  let k=tau*i/16;
  const tooth=(u,v)=>{let a=k+.226*u-.033*v,R=.607+.092*v;return tt(-.092+.107*v,R*Math.cos(a),R*Math.sin(a))};
  sheet(t,M.nickel,3,2,tooth,[-.016,0,0],X);
  if(i%2===0)box(t,M.wheel,tt(-.085,.465*Math.cos(k),.465*Math.sin(k)),[r*.112,.309*r,.058*r],0,[k,0,0])
 }
 cyl(t,M.dark,tt(-.055),.359*r,.197*r,X,20);
 cyl(t,M.chrome,tt(.036),.295*r,.083*r,X,32);
 cyl(t,M.nickel,tt(.087),.257*r,.053*r,X,28);
 hoop(t,M.chrome,tt(.105),r*.25,r*.009,X,32);
 for(let j of [-1,1]){
  box(t,M.gap,tt(.114,.089*j,0),[.003,.018*r,r*.478],0);
  box(t,M.chrome,tt(.117,.089*j-.016,0),[.003,.013*r,r*.47])
 }
 box(t,M.dark,tt(.114,0,.133),[.003,.021*r,r*.138]);
 cyl(t,M.dark,[-w,0,0],r*.737,.042,X,43);
 cyl(t,M.nickel,[-w-.017,0,0],.56*r,.03,X,36);
 hoop(t,M.dark,[-w-.036,0,0],r*.449,r*.021,X,32);
 cyl(t,M.carbon,[-w-.039,0,0],.278*r,.047,X,21);
}
// Use a shared, smooth top surface for the ink, the inlays and the monocoque.
const spineRows=[
 [-.548,.452,.651,.803],[-.176,.461,.615,.793],[.17,.436,.597,.778],
 [.65,.403,.56,.753],[1.25,.34,.514,.703],[1.815,.295,.472,.649],
 [2.15,.253,.454,.604],[2.52,.207,.432,.55],[2.72,.154,.422,.517],
 [2.823,.12,.421,.493],[2.889,.079,.432,.472],[2.916,.008,.449,.457]
];
function spine(root,M,D,rig,race){
 const Q=(z,x)=>{
  let [,w,y,h]=profile(spineRows,z),r=lim(Math.abs(x)/w);
  return [x,y+(h-y)*Math.pow(1-Math.pow(r,3.48),.68),z]
 };
 const F=(u,v)=>{let z=at(spineRows,v)[0],w=profile(spineRows,z)[1];return Q(z,(u*2-1)*w)};
 sheet(root,M.shell,56,74,F,(u,v)=>[0,-.017-.044*Math.sin(pi*u)*smooth(1-v,0,.4),0]);
 // Side skins and the recessed keel.
 skin(root,M.carbon,32,[[-1.31,.418,.437,.261,0,.48],[-.324,.396,.422,.25,0,.51],[.47,.354,.354,.202,0,.52],[1.49,.294,.259,.188,0,.57],[2.25,.271,.195,.189,0,.52],[2.648,.298,.124,.149,0,.55],[2.77,.398,.083,.034,0,.74]]);
 const shoe=[[.07,2.747],[.121,2.661],[.235,1.539],[.417,.226],[.422,-1.22],[.32,-2.318],[-.32,-2.318],[-.422,-1.22],[-.417,.226],[-.235,1.539],[-.121,2.661],[-.07,2.747]];
 slab(root,M.flank,shoe,.077,.028,.006);slab(root,M.dark,shoe,.055,.015,.005);
 const web=[[2.833,.438],[2.589,.106],[1.559,.105],[.28,.125],[-.56,.107],[-.56,.69],[.87,.581],[2.52,.462]];
 side(root,M.dark,web,-.083,.166,.008);
 const stripe=z=>{let w=profile(spineRows,z)[1];return w*.67+.035*smooth(z,1.96,2.31)};
 twin(root,'Chine',(g,s,tag)=>{
  const U=(z,rel)=>Q(z,rel*profile(spineRows,z)[1]);
  sheet(g,M.flank,36,5,(u,v)=>{
   const [z,w,y]=at(spineRows,u);
   return [w*(1-.12*v),y-.054*v*smooth(1-u,0,.265),z]
  },[-.015,0,0],X);
  seam(g,M.gap,t=>{let [z,w,y]=at(spineRows,t);return [w,y-.014,z]},.0046,44);
  // Graphic wraps over each shoulder, then turns down to meet the side joint.
  for(const [w,l,m] of [[.058,.002,M.etch],[.042,.004,M.line]]){
   sheet(g,m,48,5,(u,v)=>{
    const z=-.356+u*2.466+v*.014;
    return add(Q(z,stripe(z)+(v-.5)*w),[0,l,0]);
   },[0,-.003,0]);
   sheet(g,m,10,6,(u,v)=>{
    const z=2.105+u*.123+v*.036;
    return add(Q(z,Math.min(profile(spineRows,z)[1],stripe(2.105)+(v-.5)*w+u*.053)),[0,l,0])
   },[0,-.003,0])
  }
  const slash=(z,base,z0)=>Math.min(profile(spineRows,z)[1]*.979,base+(z-z0)*.034+.032*smooth(z,2.697,2.766));
  for(const [za,zb] of [[2.184,2.323],[2.35,2.773]]){
   for(const [w,m,l] of [[.049,M.nickel,.002],[.036,M.yellow,.0045]])
    sheet(g,m,22,4,(u,v)=>{const z=za+(zb-za)*u+(v-.5)*.044;return add(Q(z,slash(z,.121,2.23)+(v-.5)*w),[0,l,0])},[0,-.002,0])
  }
  D(g,'sponsor',(u,v)=>U(.705+lr(u,s)*1.297,.958-.222*v),33,8,[.65,.75,0],.0042);
  const panel=[[.167,.994],[.224,.848],[.265,.775],[.523,.775],[.56,.939],[.564,.997]];
  pipe(g,M.gap,panel.map(([z,r])=>U(z,r)),.0052);
  // Finely tapered armoured lower sills.
  const rows=[[-1.48,.33,.109,.132,.471,.58],[-1.111,.334,.19,.172,.487,.625],[-.417,.342,.204,.165,.513,.712],[.093,.315,.193,.15,.512,.763],[.561,.271,.153,.127,.481,.799],[.772,.249,.131,.114,.462,.82],[.968,.241,.093,.079,.414,.893],[1.109,.262,.017,.013,.389,.97]];
  skin(g,M.flank,32,rows);
  const pod=(z,v)=>{const [,y,w,h,x,e]=profile(rows,z);return [x+w*signpow(Math.cos(v),e),y+h*signpow(Math.sin(v),e),z]};
  D(g,'side',(u,v)=>pod(-.86+lr(u,s)*.893,(v-.5)*.985),28,11,X);
  for(let z of [.077,.294])seam(g,M.gap,t=>pod(z+.017*Math.cos(pi*t),-1.33+t*2.87),.0048,22);
  box(g,M.black,[.661,.31,-.96],[.031,.048,.164],.014,[0,.035,0]);
  box(g,M.nickel,[.677,.31,-.951],[.01,.009,.14]);
  const cheek=[[2.405,.425],[2.264,.129],[1.289,.146],[1.066,.293],[.812,.525],[1.555,.486]];
  side(g,M.flank,cheek,(z,y)=>.325-.101*(z-.83)+.024*(y-.331),.027,.012);
  pipe(g,M.gap,[[.193,.419,2.402],[.209,.202,2.25],[.282,.169,1.611]],.004);
  const tab=[[1.473,.178],[1.449,.226],[1.274,.338],[1.269,.293],[1.394,.178]];
  side(g,M.dark,tab,(z,y)=>.356-.102*(z-.83),.006,.002);
  side(g,M.gap,[[1.416,.197],[1.246,.327],[1.195,.336],[1.368,.196]],(z,y)=>.359-.101*(z-.83),.005,.001)
 });
 const noseMark=(id,z,w,h)=>D(root,id,(u,v)=>Q(z+(.5-v)*h,(u-.5)*w),16,24);
 noseMark('num',2.227,.215,.357);
 noseMark('badge',1.897,.311,.16);
 D(root,'trademark',(u,v)=>Q(1.09+(.5-u)*.996,(v-.5)*.195),37,9);
 noseMark('quest',2.543,.102,.174);
 noseMark('questword',2.675,.139,.05);
 const tip=Q(2.777,0),axis=[0,.938,.345];
 cyl(root,M.gap,tip,.046,.01,axis,40);cyl(root,M.nickel,add(tip,mul(axis,.007)),.032,.01,axis,24);
 hoop(root,M.chrome,add(tip,mul(axis,.009)),.035,.003,axis,36)
}

// The rear fuselage and arrow-shaped centre panel share a common ridge.
const deckY=(x,z)=>.834-.068*Math.abs(x)-.007*(z+1);
function deck(root,M,D,rig,race){
 const outline=[[.005,.013],[.435,.021],[.526,-.052],[1.596,-.793],[1.709,-.979],[1.65,-1.202],[1.116,-1.341],[.521,-1.514],[.035,-1.621]];
 const tailRows=[[-2.831,.677,.15,.037,0,.55],[-2.736,.682,.235,.062,0,.57],[-2.363,.708,.367,.086,0,.584],[-1.778,.696,.493,.118,0,.516],[-1.334,.684,.539,.124,0,.59],[-1.06,.686,.469,.114,0,.64]];
 skin(root,M.shell,40,tailRows);
 const tailSurf=(x,z)=>{
  let [,y,w,h,,e]=profile(tailRows,z);
  return [x,y+h*Math.pow(Math.max(0,1-Math.pow(Math.abs(x/w),2/e)),e/2),z]
 };
 const shield=[[0,.245],[.233,.222],[.379,-.08],[.364,-.27],[.555,-.492],[.435,-.684],[.401,-.896],[.415,-1.183],[.342,-1.411],[.076,-1.477],[0,-1.502]];
 const y0=(x,z)=>.882-.065*Math.abs(x)-.061*smooth(z,-.408,.255);
 const kShape=both(shield);
 slab(root,M.black,kShape,(x,z)=>y0(x,z)-.057,.049,.006);
 slab(root,M.shell,kShape,(x,z)=>y0(x,z)-.013,.027,.01);
 const place=(u,v)=>{let x=(u-.5)*.549,z=.024-.397*v;return [x,y0(x,z)+.036,z]};
 D(root,'storm',place,18,8);
 // The triangular spine has a broad root, a kink just behind the forward strip,
 // and a knife edge where it runs down to the lamp at the rear.
 skin(root,M.metal,32,[[-1.74,.805,.021,.017],[-1.566,.837,.11,.063],[-1.298,.882,.166,.096],[-1.049,.889,.156,.103],[-.859,.89,.115,.084],[-.565,.888,.012,.013]]);
 skin(root,M.metal,21,[[-2.79,.72,.026,.016],[-2.51,.767,.036,.03],[-1.696,.814,.039,.04],[-1.35,.846,.05,.043]]);
 twin(root,'Booster_deck',(g,s,tag)=>{
  slab(g,M.gap,outline,(x,z)=>deckY(x,z)-.085,.035,.007);
  slab(g,M.shell,outline,(x,z)=>deckY(x,z)-.045,.045,.012);
  const G=(x,z,h=.017)=>[x,deckY(x,z)+h,z];
  // Fine seams, blue returns and rear flaps.
  const poly=[[.273,.148],[.398,-.069],[.393,-.261],[.597,-.489],[.508,-.624],[.44,-.831]];
  const low=poly.map(([x,z])=>G(x,z,.024));
  pipe(g,M.etch,low,.027);pipe(g,M.line,low.map(a=>add(a,[0,.012,0])),.019);
  pipe(g,M.metal,low.map(a=>add(a,[.026,.006,0])),.008);
  const A=[[.573,0],[.606,-.265],[.813,-.411],[.965,-.378],[.961,0]];
  const B=[[.981,0],[1.006,-.531],[1.221,-.701],[1.366,-.651],[1.372,0]];
  for(let [j,shape] of [A,B].entries()){
   const edge=x=>(x-.526)*(-.741/1.07)-.052;
   const pts=shape.map(([x,z])=>[x,z||edge(x)+.002]);
   const c=[j?1.177:.768,j?-.596:-.315];
   slab(g,M.etch,pts,(x,z)=>deckY(x,z)+.011,.007,.002);
   slab(g,M.line,pts.map(p=>mix(p,c,.071)),(x,z)=>deckY(x,z)+.018,.005,.002);
   if(!race){
    const arc=(z,r)=>G(c[0]+r*Math.cos(z),c[1]+r*Math.sin(z),.026);
    for(let R of [.038,.049,.066,.078])seam(g,M.etch,t=>arc(t*tau,R),.0027,25);
    for(let i=0;i<20;i++){
     const a=i*tau/20;
     rod(g,M.etch,arc(a,.052),arc(a,.061),.0021,4)
    }
    for(let i=-1;i<2;i++){
     const [x,z]=c;
     pipe(g,M.etch,[G(x-.053,z+.027+i*.012,.025),G(x-.092,z+.027+i*.012,.025),G(x-.152,z+.069+i*.012,.025)],.0018)
    }
   }
   const wall=(u,v)=>G(pts[0][0]+u*(pts.at(-1)[0]-pts[0][0]),pts[0][1]+u*(pts.at(-1)[1]-pts[0][1])+.012,-.039+.048*v);
   sheet(g,M.line,9,2,wall,[0,0,-.004],Z);
  }
  const outer=(u,v)=>G(1.527+(.5-v)*.177,-1.003+(.5-u)*s*.301,.029);
  D(g,'bs',outer,7,4);
  D(g,'deck',(u,v)=>G(1.287+(.5-u)*s*.348,-.986+(.5-v)*.129,.03),14,4);
  pipe(g,M.gap,[G(.827,-1.118),G(1.175,-1.214),G(1.55,-1.284)],.0047);
  for(let [x,z] of [[1.59,-1.142],[1.603,-.911],[.542,-.148],[.863,-1.323]])bore(g,M,G(x,z),.0096);
  for(let i=0;i<3;i++){
   const z=-1.279-.055*i,x=.27;
   box(g,M.gap,[x,y0(x,z)+.028,z],[.167,.009,.021],.003,[0,0,-.064]);
   box(g,M.nickel,[x,y0(x,z)+.033,z-.013],[.153,.007,.008],0,[0,0,-.064]);
  }
  box(g,M.nickel,[.283,.903,-.816],[.067,.007,.161],.003,[0,-.377,-.07]);
  D(g,'short',(u,v)=>{let z=-1.222+(.5-u)*s*.411;let a=.262+.644*v;return [.156*Math.cos(a),.891+.102*Math.sin(a),z]},13,6,[.69,.75,0],.011);
  // Flat annuli surround a telescoping cap, with straight slots under the lip.
  const X0=.738,Z0=-.927,H0=.808;
  const pc=(h=0)=>[X0,H0+h,Z0];
  const axis=[.067,.998,0];
  cyl(g,M.gap,pc(-.023),.334,.037,axis,76);
  cyl(g,M.line,pc(-.007),.328,.025,axis,76);
  hoop(g,M.metal,pc(.002),.332,.006,axis,66);
  hoop(g,M.etch,pc(.004),.225,.0083,axis,63);
  if(!race){
   for(let i=0;i<56;i++){
    let a=tau*i/56;
    const pol=r=>add(pc(.006),[r*Math.sin(a),-r*.067*Math.sin(a),r*Math.cos(a)]);
    if(i%14===1||i%14===3||i%14===5){
     cyl(g,M.etch,pol(.278),.031,.005,axis,16);cyl(g,M.line,pol(.278),.019,.006,axis,15)
    }else rod(g,M.etch,pol(.232),pol(.319),.0015,4)
   }
  }
  const cup=hinge(rig,g,'Intake_lift_'+tag,pc(),b=>[[0,.117*smooth(b,.49,.916),0]]);
  const cap=group(cup,'Flush_cap',pc());cap.rotation.z=-.067;
  cyl(cap,M.black,[0,-.087,0],.212,.174,Y,64,.166);
  for(let i=0;i<22;i++){
   const t=tau*i/22,k=group(cap,'Intake_rib');k.rotation.y=t;
   box(k,M.nickel,[0,-.071,.185],[.018,.129,.036],.002,[-.306,0,0]);
  }
  const bevel=group(cap,'Annulus');bevel.rotation.x=-pi/2;
  spun(bevel,M.metal,E,[[-.022,.182],[-.012,.198],[.007,.198],[.018,.184],[.021,.11],[.015,.092],[-.029,.088],[-.068,.064]],Z,56);
  hoop(cap,M.shell,[0,.013,0],.188,.004,Y,59);
  const valve=hinge(rig,cap,'Intake_plug_'+tag,E,b=>[[0,-.096*smooth(b,.56,.847),0]]);
  cyl(valve,M.shell,E,.093,.028,Y,48);
  cyl(valve,M.nickel,[0,.015,0],.075,.005,Y,38);
  for(let side of [-1,1])box(valve,M.gap,[0,.018,.024*side],[.073,.005,.004]);
  const tailPanel=(u,v)=>{
   let z=-1.594-.974*u, outer=.359-.138*u-.059*smooth(u,.86,.99);
   let x=(.064+.003*u)*(1-v)+outer*v;
   return tailSurf(x,z)
  };
  sheet(g,M.etch,21,7,(u,v)=>add(tailPanel(u,v),[0,.005,0]),[0,-.009,0]);
  sheet(g,M.line,24,7,(u,v)=>add(tailPanel(.022+.958*u,.064+.887*v),[0,.011,0]),[0,-.008,0]);
  D(g,'etch',(u,v)=>tailPanel(.127+u*.254,.058+v*.859),8,6,Y,.017);
  const hatch=[[.173,-2.763],[.189,-2.598],[.214,-2.555],[.253,-2.525]];
  seam(g,M.gap,t=>{let [x,z]=at(hatch,t);return tailSurf(x,z)},.0045,16);
  seam(g,M.gap,t=>tailSurf(.411-.036*t,-1.499-.295*t),.0039,12);
 });
 const mast=hinge(rig,root,'Telemetry_mast',[0,.948,-1.147],b=>[E,[-.516*smooth(b,.054,.73),0,0]]);
 const base=[0,.961,-1.132],high=[0,1.32,-1.522];
 rod(mast,M.flank,base,high,.022,12,.014);
 side(mast,M.metal,[[-1.035,.953],[-1.501,1.33],[-1.589,1.316],[-1.201,.954]],-.012,.024,.003);
 twin(mast,'V_sensor',g=>{
  const tip=[[0,-1.469],[.395,-1.727],[.135,-1.646],[0,-1.576]];
  slab(g,M.metal,tip,(x,z)=>1.306+x*.11,.016,.0036)
 });
 ball(mast,M.line,[0,1.318,-1.502],.03,.027,.029,18)
}

// Structural lower hull and the long links revealed behind the body.
function driveline(root,M,D,rig,race){
 skin(root,M.dark,36,[[-2.699,.421,.201,.227,0,.316],[-2.455,.416,.269,.26,0,.34],[-1.934,.39,.423,.28,0,.408],[-1.09,.389,.531,.299,0,.413],[-.67,.413,.513,.29,0,.468],[-.246,.383,.421,.236,0,.57]]);
 box(root,M.black,[0,.411,-2.703],[.31,.282,.026],.012);
 box(root,M.nickel,[0,.513,-2.723],[.25,.15,.031],.008);
 box(root,M.gap,[0,.513,-2.745],[.213,.131,.025],.01);
 box(root,M.brass,[0,.5,-2.758],[.159,.078,.016],.008);
 for(let y of [.512,.275]){
  cyl(root,M.dark,[0,y,-2.735],.052,.117,Z,14);
  cyl(root,M.brass,[0,y,-2.817],.042,.055,Z,8);
  if(y>.4)cyl(root,M.black,[0,y,-2.834],.027,.036,Z,7);
 }
 box(root,M.nickel,[0,.672,-2.815],[.344,.072,.066],.019);
 box(root,M.ruby,[0,.68,-2.844],[.271,.036,.019],.008);
 for(let j=0;j<7;j++)box(root,M.led,[.109-j*.036,.682,-2.851],[.018,.008,.004]);
 twin(root,'Suspension',(g,s,tag)=>{
  // Front track contracts on three telescoping links per side. Inner pivots remain on the keel.
  for(let [i,[a,k]] of [
   [[.166,.146,2.413],[1.043,.163,2.16]],
   [[.185,.412,1.924],[1.043,.385,2.074]],
   [[.216,.315,1.222],[1.043,.32,1.853]]
  ].entries()){
   const end=add(k,[.06,0,0]);
   const link=hinge(rig,g,'Wishbone_'+tag+i,a,b=>[E,E,[1-tuckF(b)/(end[0]-a[0]),1,1]]);
   const r=[.022,.028,.018][i];
   rod(link,M.carbon,a,end,r,12);
   rod(link,M.dark,a,mix(a,end,.247),r*1.33,14);
   rod(link,M.dark,mix(a,end,.862),end,r*1.24,12);
   ball(link,M.carbon,k,.043,.031,.039,12);
   ball(g,M.dark,a,.052,.045,.062,12)
  }
  const rear=hinge(rig,g,'Driveshaft_'+tag,[.318,.4,RZ],b=>[E,E,[1-tuckR(b)/.898,1,1]]);
  const end=[1.216,.436,RZ];
  cyl(rear,M.dark,[.72,.44,RZ],.092,.97,X,18);
  cyl(rear,M.chrome,[.807,.44,RZ],.067,.607,X,20);
  for(let i of [-1,1])for(let c of [-1,1]){
   const j=[.287,.399+c*.136,RZ+i*.457];
   rod(rear,M.dark,j,add(end,[-.024,c*.057,i*.097]),.038,12,.029)
  }
  const bar=[[-2.616,.537],[-2.39,.611],[-1.972,.568],[-1.905,.373],[-2.282,.32],[-2.558,.332]];
  side(g,M.carbon,bar,.219,.089,.006);
  cyl(g,M.nickel,[.294,.442,-2.371],.168,.091,X,42);
  hoop(g,M.dark,[.342,.442,-2.371],.155,.012,X);
  cyl(g,M.dark,[.345,.442,-2.371],.12,.018,X,37);
  for(let i=0;i<3;i++)box(g,M.nickel,[.359,.405+.034*i,-2.371],[.015,.012,.129],.003);
  for(let j=0;j<4;j++)box(g,M.carbon,[.252,.373+j*.056,-2.58],[.059,.021,.162],.006,[0,.455,.031]);
  const frame=hinge(rig,g,'Tie_rod_'+tag,[.327,.419,-2.333],b=>[E,E,[1-tuckR(b)/.865,1,1]]);
  rod(frame,M.nickel,[.323,.43,-2.365],[1.19,.474,-2.117],.049,21);
  rod(frame,M.dark,[.324,.412,-2.335],[1.184,.411,-2.1],.038,13);
  box(g,M.gap,[.274,.127,-1.843],[.025,.094,1.189],.006);
  const floor=hinge(rig,g,'Seal_plate_'+tag,[.276,.145,-2.39],b=>[E,E,[.05+.95*smooth(b,.174,.78),1,1]]);
  slab(floor,M.flank,[[.22,-1.779],[.609,-1.806],[.794,-2.432],[.784,-2.733],[.273,-2.702]],.126,.032,.006);
  for(let x of [.35,.54,.69])side(floor,M.dark,[[-2.514,.132],[-2.369,.121],[-2.697,.058],[-2.714,.132]],x,.013,.0015);
 })
}
// A wheel spat is built up from sections with a rounded shoulder, a tall
// return and a lower lip that follows the clearance circle of the tyre.
function cowl(g,M,D,race,cx,z0,r,rows,blue,front){
 const gap=r+(front?.022:.032),dy=front?.011:.014;

 const base=(z)=>{
  const [,t,w,drop,L]=profile(rows,z);
  return [t,w,drop,Math.max(L,r+Math.sqrt(Math.max(0,gap**2-(z-z0)**2))+.004*(Math.abs(z-z0)<gap?1:0))];
 };
 const coord=(z,theta,s=1)=>{
  const [t,w,drop]=base(z);
  return [cx+s*w*Math.sin(theta),t-drop*(1-Math.cos(theta)),z]
 };
 const hull=(z,x)=>coord(z,Math.asin(T.MathUtils.clamp(x/base(z)[1],-1,1)));
 const top=(u,v)=>{let z=at(rows,v)[0];return coord(z,(u-.5)*pi)};
 sheet(g,M.shell,36,54,top,[0,-dy,0]);
 for(let s of [1,-1]){
  const outline=z=>{
   let [t,w,drop,L]=base(z),lowY=Math.min(t-drop-.003,L);
   return [cx+s*(w-.011*Math.min(1,(t-drop-lowY)/.27)),lowY,z]
  };
  const wall=(z,v)=>mix(outline(z),coord(z,pi*.5,s),v);
  const list=Array.from({length:3},(_,i)=>i===0?[rows[0][0],z0-gap]:i===1?[z0-gap,z0+gap]:[z0+gap,rows.at(-1)[0]]);
  for(let [i,[a,b]] of list.entries()){
   const time=u=>i===1?(1-Math.cos(u*pi))*.5:u;
   sheet(g,M.shell,i===1?42:20,5,(u,v)=>wall(a+(b-a)*time(u),v),[-s*dy,0,0],[s,0,0]);
   seam(g,M.gap,t=>outline(a+(b-a)*time(t)),.0047,23);
  }
  if(!front||s===1){

   seam(g,M.metal,t=>{const z=z0+gap*Math.cos(t*pi);return add(outline(z),[0,.007,0])},.0053,31)
  }
 }
 const stripe=(u,v)=>{
  const [z,w]=at(blue,v);return hull(z,w*(u-.5)*2)
 };
 sheet(g,M.etch,18,57,(u,v)=>add(stripe(u,v),[0,.0042,0]),[0,-.007,0]);
 sheet(g,M.line,18,57,(u,v)=>add(stripe(.048+.904*u,.007+.986*v),[0,.008,0]),[0,-.0048,0]);
 for(const a of [0,1])seam(g,M.band,t=>add(stripe(a===0?.049:.951,t),[0,.007,0]),.0024,51);
 for(let z of [blue[0][0]-.019,blue.at(-1)[0]+.017]){
  const w=base(z)[1];
  seam(g,M.gap,t=>hull(z,w*(t-.5)*1.67),.0036,21)
 }
 if(!race){
  const t=front?2.557:-2.541,sz=front?.155:.202;
  D(g,'etch',(u,v)=>hull(t+(.5-u)*sz,(v-.5)*sz*.975),17,13,Y,.012);
  for(let z of front?[1.573,1.666,2.227,2.324]:[-1.42,-1.52,-1.59,-2.32]){
   seam(g,M.etch,t=>add(hull(z,(t-.5)*.071),[0,.009,0]),.0019,8)
  }
 }
 return (z,y,side=1)=>{
  const [t,w,drop,L]=base(z);
  return y>=t-drop?coord(z,Math.acos(lim(1-(t-y)/drop)),side):[cx+side*(w-.011*lim((t-drop-y)/.27)),y,z]
 }
}
function flankLabel(g,D,F,k,s,z,y,w,h,rot=0,d=1){
 D(g,k,(u,v)=>{
  const dz=(.5-u)*w*s*d,a=(v-.5)*h;
  return F(z+dz*Math.cos(rot)-a*Math.sin(rot),y+dz*Math.sin(rot)+a*Math.cos(rot),d)
 },17,8,[d,.18,0],.006)
}

// Front wheel units. The inner fairing and the outside wheel move on the
// same carriage. Steering is restricted while the car is tucked.
function front(root,M,D,rig,race){
 twin(root,'Front_sled',(ch,s,tag)=>{
  const slide=hinge(rig,ch,'Front_slide_'+tag,[FX,FR,FZ],b=>[[-tuckF(b),0,0]]);
  const kn=group(slide,'Steering_'+tag,[FX,FR,FZ]);
  rig.steering.push({group:kn,sign:s,ratio:1});
  const g=group(kn,'Carrier',[-FX,-FR,-FZ]),x=FX;
  wheel(g,M,rig,race,tag,true);
  const rows=[[1.307,.533,.112,.049,.46],[1.469,.63,.159,.077,.317],[1.62,.713,.176,.098,.278],[1.718,.721,.18,.104,.272],[2.012,.687,.182,.084,.285],[2.252,.644,.179,.094,.27],[2.424,.599,.172,.082,.274],[2.579,.539,.156,.075,.343],[2.723,.456,.085,.037,.402],[2.771,.426,.043,.011,.404]];
  const blue=[[1.313,.091],[1.413,.08],[1.582,.049],[1.714,.045],[1.886,.044],[2.08,.043],[2.302,.044],[2.39,.046],[2.451,.104],[2.557,.127],[2.672,.083],[2.725,.042]];
  const F=cowl(g,M,D,race,x,FZ,FR,rows,blue,true);
  // Inner drum and the two pin locations for the links.
  const drum=Array.from({length:29},(_,i)=>[FZ+.302*Math.cos(i*pi/28),.271+.299*Math.sin(i*pi/28)]);
  drum.push([FZ-.299,.079],[FZ+.296,.079]);
  side(g,M.gap,drum,x-.201,.027,.005);
  side(g,M.shell,drum,x-.207,.024,.003);
  for(let [z,y] of [[2.153,.162],[2.072,.387],[1.855,.32]]){
   box(g,M.black,[x-.214,y,z],[.017,.051,.101],.008);
   cyl(g,M.dark,[x-.221,y,z],.03,.033,X,12)
  }
  // Nose skid, swept stand and small rear footplate.
  let blade=[[2.319,.066,.165,.157],[2.484,.063,.157,.14],[2.679,.067,.14,.126],[2.82,.059,.098,.118],[3.062,.052,.043,.081],[3.243,.052,.004,.056]];
  const foot=(u,v)=>{
   let [z,base,w,hi]=at(blade,v),a=2*u-1;
   return [x+w*a,base+hi*(.96-.565*a*a)-.049*smooth(v,.61,1),z]
  };
  sheet(g,M.shell,16,38,foot,(u,v)=>[0,-(foot(u,v)[1]-.041-.023*smooth(v,.7,1)),0]);
  // Flat side of the blade follows a kink at the front of the wheel arch.
  const wedge=[[2.319,.062],[2.318,.322],[2.424,.303],[2.504,.274],[2.59,.201],[2.512,.133]];
  side(g,M.flank,wedge,x-.129,.258,.009);
  const neck=[[2.324,.151],[2.317,.397],[2.45,.442],[2.566,.396],[2.524,.291],[2.564,.165],[2.511,.137]];
  side(g,M.shell,neck,x-.135,.27,.011);
  skin(g,M.flank,28,[[2.331,.267,.146,.115,x,.385],[2.462,.269,.147,.111,x,.497],[2.547,.292,.136,.113,x,.514],[2.63,.356,.093,.05,x,.625]]);
  const throat=surf([
   [[x-.121,.163,2.561],[x,.187,2.734],[x+.121,.163,2.561]],
   [[x-.137,.24,2.508],[x,.241,2.626],[x+.137,.24,2.508]],
   [[x-.145,.313,2.535],[x,.314,2.611],[x+.145,.313,2.535]],
   [[x-.122,.364,2.595],[x,.397,2.703],[x+.122,.364,2.595]]
  ]);
  sheet(g,M.shell,20,13,throat,[0,0,-.029],Z);
  seam(g,M.gap,u=>throat(u,.108),.005,15);
  const access=[[2.317,.168],[2.518,.149],[2.569,.192]];
  for(let i of [-1,1]){
   pipe(g,M.gap,access.map(([z,y])=>[x+i*.147,y,z]),.0047);
   const barb=[[2.428,.383],[2.604,.398],[2.446,.421]];
   side(g,M.nickel,barb,x+i*.163-.01,.018,.0032);
  }
  const bd=(u,v)=>{const z=2.34+u*.59,[,lo,w,h]=profile(blade,z);return [x+w+.003,lo-.008+v*(h*.519+.018),z]};
  D(g,'foot',(u,v)=>bd(lr(u,s),v),22,5,X,.004);
  seam(g,M.nickel,t=>foot(.5,.5+t*.418),.005,17);
  const backWing=hinge(rig,g,'Front_flap_'+tag,[x,.089,1.701],(b,a)=>[E,[.087*smooth(b,.2,.73)+.224*a,0,0]]);
  const spat=[[x-.182,1.71],[x-.205,1.298],[x-.14,1.191],[x+.134,1.151],[x+.234,1.227],[x+.231,1.48],[x+.18,1.718]];
  slab(backWing,M.flank,spat,(a,b)=>.069+(1.71-b)*.123,.031,.0047);
  const support=[[1.312,.474],[1.537,.218],[1.73,.079],[1.729,.36],[1.577,.46]];
  side(g,M.flank,support,x-.143,.286,.006);
  for(let z of [1.569,1.608])side(g,M.gap,[[z,.326],[z+.033,.206],[z+.05,.22],[z+.018,.336]],x+.145,.008,.001);
  // Narrow vertical 'POCKETS' stabilisers.
  const spar=hinge(rig,g,'Front_fin_'+tag,[x,.661,1.569],(b,a)=>[E,[-.027*smooth(b,.2,.76)+.14*a,0,0]]);
  const vane=[[1.415,.595],[1.412,.68],[.933,.912],[.881,1.015],[1.726,.713]];
  side(spar,M.shell,vane,x-.019,.038,.005);
  pipe(spar,M.flank,[[x,1.008,.894],[x,.716,1.714]],.009);
  legend(spar,D,'fin',x+.024,.847,1.223,.565,.103,s,-.389);
  legend(spar,D,'fin',x-.024,.847,1.223,.565,.103,-s,-.389,negX);
  flankLabel(g,D,F,'bs',s,1.632,.499,.223,.094,.246);
  flankLabel(g,D,F,'soc',s,2.039,.624,.384,.058,-.079);
  flankLabel(g,D,F,'quest',s,2.334,.499,.067,.087,-.234);
  flankLabel(g,D,F,'mcs',s,1.956,.605,.294,.062,-.082,-1);
  const tip=[x,.416,2.761];
  box(g,M.chrome,tip,[.106,.033,.04],.012);
  box(g,M.led,[x,.418,2.783],[.072,.011,.011],.003);
  rig.lamps.push({parent:g,pt:[x,.42,2.79],color:0xcbefff,size:.289});
 })
}

// Rear aprons, fairing shutters, split horizontal stabiliser and exhaust bells.
function rear(root,M,D,rig,race){
 twin(root,'Rear_sled',(ch,s,tag)=>{
  const g=hinge(rig,ch,'Rear_slide_'+tag,[RX,RR,RZ],b=>[[-tuckR(b),0,0]]);
  const x=RX;
  wheel(g,M,rig,race,tag,false);
  const rows=[
   [-2.878,.985,.174,.095,.642],[-2.784,1.022,.212,.127,.551],
   [-2.581,1.071,.231,.148,.433],[-2.355,1.119,.247,.155,.423],
   [-2.094,1.137,.259,.16,.447],[-1.854,1.116,.261,.144,.44],
   [-1.637,1.036,.253,.131,.407],[-1.422,.922,.238,.143,.399],
   [-1.184,.754,.201,.116,.503],[-1.102,.688,.165,.077,.555]
  ];
  const stripe=[[-2.784,.121],[-2.681,.138],[-2.551,.139],[-2.478,.136],[-2.426,.094],[-2.369,.052],[-2.176,.05],[-1.902,.049],[-1.657,.05],[-1.41,.049],[-1.225,.056],[-1.12,.06]];
  const F=cowl(g,M,D,race,x,RZ,RR,rows,stripe,false);
  flankLabel(g,D,F,'num',s,-1.505,.716,.146,.261,.011);
  flankLabel(g,D,F,'performance',s,-1.974,1.002,.447,.076,.024);
  flankLabel(g,D,F,'pres',s,-2.124,1.004,.475,.074,.035,-1);
  flankLabel(g,D,F,'bs',s,-1.468,.712,.223,.091,-.28,-1);
  flankLabel(g,D,F,'mcs',s,-2.666,.698,.249,.075,.055);
  for(const i of [1,-1]){
   const skirt=[[-1.599,.077],[-1.594,.515],[-1.447,.561],[-1.17,.612],[-1.129,.56],[-1.286,.32],[-1.045,.158],[-1.016,.077]];
   const skew=(z,y)=>x+i*(.229-.077*smooth(z,-1.465,-1.09)-.06*smooth(.604-y,.03,.522));
   side(g,M.shell,skirt,(z,y)=>skew(z,y)-.009,.018,.006);
   const backSkirt=[[-2.571,.112],[-2.585,.582],[-2.776,.677],[-2.868,.68],[-2.84,.449],[-2.677,.085]];
   side(g,M.flank,backSkirt,(z,y)=>x+i*(.207-.213*(-z-2.58))-.011,.023,.004);
  }
  // Structural volumes under each of the two ends of the arch.
  skin(g,M.flank,23,[[-1.588,.311,.172,.235,x,.291],[-1.501,.359,.195,.277,x,.317],[-1.317,.413,.167,.256,x,.338],[-1.166,.571,.145,.115,x,.532]]);
  skin(g,M.flank,22,[[-2.86,.614,.141,.089,x,.452],[-2.784,.489,.159,.228,x,.361],[-2.665,.421,.186,.312,x,.298],[-2.58,.357,.18,.256,x,.354]]);
  const skid=[[-1.595,.065,.191,.146],[-1.434,.068,.191,.182],[-1.224,.072,.184,.236],[-1.091,.073,.177,.253],[-.89,.067,.131,.195],[-.667,.066,.08,.111],[-.546,.073,.029,.038]];
  const foot=(u,v)=>{
   const [z,a,w,h]=at(skid,v),i=u*2-1;
   return [x+w*i,a+h*(1-.553*i*i),z]
  };
  sheet(g,M.flank,16,27,foot,(u,v)=>[0,.048-foot(u,v)[1],0]);
  D(g,'bundy',(u,v)=>{
    const z=-1.345+.592*lr(u,s),[,y,w,h]=profile(skid,z);
    return [x+w,.058+(.422*h+.007)*v,z]
  },28,4,X,.005);
  seam(g,M.metal,v=>foot(.5,.6+.326*v),.006,14);
  const plate=[[x-.183,-2.566],[x-.253,-2.76],[x-.261,-2.946],[x-.213,-3.017],[x+.221,-3.017],[x+.283,-2.964],[x+.267,-2.81],[x+.202,-2.566]];
  slab(g,M.flank,plate,(a,z)=>.066-.123*(z+2.56),.032,.006);
  side(g,M.nickel,[[-2.59,.1],[-2.857,.118],[-2.669,.317]],x-.01,.02,.002);
  for(let i=0;i<2;i++){
   const y=.224+i*.082,z=-2.789-i*.024;
   box(g,M.black,[x,y,z],[.287,.063,.038],.009,[.41,0,0]);
   box(g,M.nickel,[x,y-.027,z-.007],[.294,.012,.057],.003,[.36,0,0])
  }
  // Both outer and inner wheel openings close when the track narrows.
  // Profile is a cropped circle with a straight lower sill, not a domed hub.
  for(let d of [1,-1]){
   const center=x+d*.291;
   const shield=hinge(rig,g,(d===1?'Outer_skirt_':'Inner_skirt_')+tag,[x,.919,RZ],b=>{
    let t=smooth(b,.1,.683);
    return [[-.186*d*(1-smooth(b,.05,.24)),.009*(1-t),0],E,[1,.007+.993*t,1]]
   });
   const cover=(u,v)=>{
    let z=RZ+.476*(2*u-1),top=.437+.477*Math.sqrt(Math.max(0,1-(2*u-1)**2));
    let y=.035+v*(top-.035);
    return [center+d*(.011-.042*((z-RZ)/.477)**2-.029*((y-.45)/.467)**2),y,z]
   };
   sheet(shield,M.shell,46,12,cover,[-d*.016,0,0],[d,0,0],M.gap);
   seam(shield,M.gap,t=>cover(t,1),.006,41);
   for(let j of [0,1])seam(shield,M.gap,t=>cover(j,t),.0056,9)
  }
  // Hollow, slightly flattened rectangular bells. Their rims extend beyond
  // the sleeve without adding another engine or a centreline jet.
  const Y0=.757,pt=z=>[x,Y0,z];
  const oval=(parent,m,list)=>{
   const n=race?20:52;
   const o=grid(parent,m,n,list.length-1,(u,v,j,k)=>{
    const [z,r,h,e]=list[k];
    return [x+r*signpow(Math.cos(tau*u),e),Y0+h*signpow(Math.sin(tau*u),e),z]
   });
   weldSeam(o,n,list.length-1)
  };
  oval(g,M.shell,[[-2.724,.203,.232,.75],[-2.85,.179,.223,.73],[-2.886,.171,.211,.686],[-2.895,.166,.198,.686],[-2.895,.151,.181,.686],[-2.879,.145,.177,.694]]);
  oval(g,M.black,[[-2.89,.151,.181,.71],[-2.754,.144,.162,.74],[-2.718,.01,.017,.742]]);
  cyl(g,M.dark,pt(-2.789),.148,.124,Z,38);
  const jet=hinge(rig,g,'Jet_nozzle_'+tag,pt(-2.876),b=>[[0,0,-.119*smooth(b,.6,1)]]);
  oval(jet,M.dark,[[-2.69,.113,.111,.857],[-2.897,.111,.103,.852],[-2.976,.129,.118,.867]]);
  for(let i=0;i<4;i++)hoop(jet,M.nickel,pt(-2.773-.032*i),.113,.007,Z,36);
  oval(jet,M.chrome,[[-2.849,.127,.121,.859],[-2.872,.142,.128,.807],[-3.041,.129,.113,.772],[-3.056,.122,.111,.758],[-3.057,.109,.092,.765],[-3.041,.106,.09,.776]]);
  oval(jet,M.dark,[[-3.042,.107,.091,.772],[-2.933,.099,.087,.79],[-2.9,.073,.067,.85]]);
  for(let i=0;i<18;i++){
   const a=i*tau/18,pol=(r,z)=>[x+r*signpow(Math.cos(a),.794),Y0+r*.838*signpow(Math.sin(a),.794),z];
   rod(jet,M.nickel,pol(.105,-3.04),pol(.09,-2.938),.0051,5)
  }
  cyl(jet,M.black,pt(-2.917),.094,.024,Z,36);
  cyl(jet,M.core,pt(-2.938),.069,.019,Z,30);
  hoop(jet,M.brass,pt(-2.949),.061,.004,Z,34);
  rig.nozzles.push({parent:jet,pt:pt(-3.079),size:.471,color:0x66caff});
  // Each PARTNER wing swings through the trailing half-plane before the
  // wheel units have fully converged. Local Z rotation gives the upward cant.
  const hingeAt=[x,.826,-2.824];
  cyl(g,M.dark,hingeAt,.081,.174,Y,26);
  const pin=hinge(rig,g,'Tail_link_'+tag,hingeAt,b=>{
   const f=smooth(b,.005,.778);
   return [[0,.015,0],E,[1,1+1.1*Math.sin(pi*f)+.2*f,1]]
  });
  cyl(pin,M.dark,[x,.874,-2.824],.04,.134,Y,24);
  cyl(pin,M.nickel,[x,.933,-2.824],.054,.011,Y,24);
  const wing=hinge(rig,g,'Tail_wing_'+tag,hingeAt,b=>{
   const f=smooth(b,.005,.778);
   return [[0,.152*Math.sin(pi*f)+.053*f,-.021*Math.sin(pi*f)],[0,-2.473*f,-.34*smooth(b,.46,.996)]]
  });
  const wingTop=(u,v)=>{
   let width=.41-.274*u,front=-2.605-.71*u;
   return [x-.01-u*1.17,.841+u*.045+Math.sin(v*pi)*.013+(v-.5)*.028,front-v*width]
  };
  cyl(wing,M.flank,[x,.823,-2.824],.059,.04,Y,16);
  sheet(wing,M.shell,24,9,wingTop,[0,-.029,0],Y,M.flank);
  seam(wing,M.dark,t=>wingTop(.092+.889*t,.861),.0048,26);
  seam(wing,M.metal,t=>wingTop(.107+.866*t,.892),.0039,26);
  // Opposite wings use mirrored mapping with identical letterforms.
  D(wing,'wing',(u,v)=>wingTop(.186+.782*lr(u,-s),.116+.658*(1-v)),22,6,Y,.0042)
 })
}
