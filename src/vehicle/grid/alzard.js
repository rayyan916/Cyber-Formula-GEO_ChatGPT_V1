import * as T from 'three';
import {sampleCarBody,pi,Z,add,material,paint,group,mesh,box,ball,cyl,hoop,rod,pipe,slab,side,face,reverse,grid,loft,weldSeam,spun,bore,twin,compact,mix,at,surf,sheet,V3,seam,stamp,hinge,smooth,skin,tau,V,X,Y,UP,mul,lim,both} from './geometry.js';
// Al-Zard NP-1, car No. 6. The artwork is drawn into a single local decal atlas.
function finish(race){
 const m={
  body:paint('Black aubergine lacquer',0x141224,.395,.241),
  silk:paint('Satin violet graphite',0x2e2b3e,.421,.338),
  mirror:paint('Black glass canopy',0x161522,.38,.238),
  bevel:paint('Dark titanium',0x55505e,.57,.311),
  shade:paint('Raven black',0x100d19,.45,.258),
  gold:paint('Saffron stripe',0xff9005,.217,.294),
  lemon:paint('Golden pinstripe',0xffbb34,.26,.265),
  red:paint('Red coachline',0xe40e30,.247,.276),
  ruby:paint('Signal crimson',0xf40735,.33,.173),
  candy:paint('Carmine exhaust collar',0xb01121,.55,.246),
  rubber:material('Slick tread',0x1d1d1f,.027,.609),
  edge:material('Sidewall rubber',0x222226,.02,.541),
  iron:material('Cast iron',0x3a3946,.78,.343),
  black:material('Carbon arms',0x28252d,.39,.454),
  gap:material('Panel recess',0x040306,.02,.637),
  void:material('Intake black',0x020204,.05,.784),
  chrome:material('Forged aluminium',0xc7c3bf,.91,.243),
  steel:material('Anthracite alloy',0xa09b98,.805,.267),
  silver:material('Spun titanium',0xb7b1ad,.87,.288),
  brass:material('Brake caliper',0xc4812e,.74,.325),
  burn:paint('Tempered exhaust',0xb1a3b9,.765,.322),
  sensor:paint('Gold prism',0xf8ac37,.72,.17),
  glass:paint('Emerald lamp glass',0x0b8351,.46,.136),
  lamp:material('Lamp insert',0x30aa65,.39,.215,{emissive:0x42ff98,emissiveIntensity:.31}),
  jet:material('Core',0x231721,.75,.28,{emissive:0x427eff,emissiveIntensity:0})
 };
 m.body.clearcoat=.402;m.silk.clearcoat=.319;m.gold.clearcoat=.183;m.mirror.clearcoat=.457;
 m.glass.emissive.setHex(0x21ff91);
 if(race){
  m.rubber=m.edge; m.steel=m.chrome;
  m.silver=m.chrome;m.shade=m.body;m.bevel=m.silk;
  m.void=m.gap;m.iron=m.black;
  for(const mat of Object.values(m))if(mat.isMeshPhysicalMaterial)mat.clearcoat=0;
 }
 return m;
}
function insignia(race){
 const can=document.createElement('canvas');can.width=can.height=2048;
 const ctx=can.getContext('2d'),texture=new T.CanvasTexture(can);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=12;
 const ink=material('Printed livery',0xffffff,.07,.49,{map:texture,alphaTest:.36,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,alphaToCoverage:true});
 const grilleInk=material('Black perforated screen',0xb4aca6,.036,.92,{map:texture,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 const slots={};
 const section=(key,x,y,w,h,draw)=>{slots[key]=[x,y,w,h];ctx.save();ctx.translate(x,y);ctx.scale(w/100,h/100);draw();ctx.restore()};
 const poly=(arr,c)=>{ctx.beginPath();for(let [x,y] of arr)ctx.lineTo(x,y);ctx.closePath();ctx.fillStyle=c;ctx.fill()};
 const txt=(s,x,y,w,h,color='#fff',weight=500)=>{
   ctx.save();ctx.font=weight+' 100px Detail,Arial,sans-serif';ctx.fillStyle=color;
   const m=ctx.measureText(s);ctx.translate(x,y+h);ctx.scale(w/m.width,h/(m.actualBoundingBoxAscent||74));ctx.fillText(s,0,0);ctx.restore()
 };
 section('six',20,20,740,1060,()=>{
   ctx.fillStyle='#c48b32';ctx.strokeStyle='#fffcf2';ctx.lineJoin='round';ctx.lineWidth=3.11;
   ctx.beginPath();ctx.moveTo(39,2.7);ctx.lineTo(63,2.7);ctx.lineTo(37,39);
   ctx.bezierCurveTo(65,33,96,46,96,68);ctx.bezierCurveTo(96,84,76,97.4,50,97.4);
   ctx.bezierCurveTo(23,97.4,4,84,4,67);ctx.bezierCurveTo(4,57,9,50,15,42);ctx.closePath();
   ctx.moveTo(73,68);ctx.ellipse(50,68,23,14.7,0,0,tau);ctx.closePath();ctx.stroke();ctx.fill('evenodd');
 });
 section('driver',44,1152,1552,248,()=>{
  ctx.fillStyle='white';ctx.fillRect(2,17,20,63);
  ctx.fillStyle='#ef1741';for(let i=0;i<7;i++)ctx.fillRect(2,17+i*9.5,20,5.4);
  ctx.fillStyle='#1d3271';ctx.fillRect(2,17,9.5,35);
  ctx.fillStyle='white'; for(let i=0;i<5;i++)for(let j=0;j<3;j++)ctx.fillRect(2.43+i*1.77,20+j*10,.91,5);
  txt('P.FRITZ',24,8,74,82);
 });
 section('ard',50,1500,1024,242,()=>txt('A.R.D',1,6,97,87,'#e6e0db',430));
 section('star',893,53,840,767,()=>{
  poly([[50,4],[63,45],[96,54],[60,63],[50,96],[42,61],[6,49],[39,43]],'#e1e3ee');
  poly([[50,4],[51,54],[39,43]],'#615d54');poly([[50,4],[63,45],[50,53]],'#c5b98e');
  poly([[51,54],[96,54],[60,62],[50,93]],'#595349');
  poly([[50,54],[43,61],[6,49]],'#817c87');poly([[2,14],[50,55],[93,16],[75,51],[50,74],[24,46]],'#babac0');
  poly([[3,16],[52,56],[50,69]],'#393842');poly([[50,65],[52,54],[92,18]],'#f4e4bd');
 });
 // A procedural woven grille. The same atlas is shared by all cooling slots.
 section('mesh',868,854,1156,250,()=>{
  ctx.fillStyle='#08090c';ctx.fillRect(0,0,100,100);
  for(let j=-1;j<=8;j++)for(let i=-1;i<=30;i++){
   let x=(i+.5*(j%2))*3.567,y=j*14.0;ctx.beginPath();
   for(let k=0;k<6;k++){let a=k*pi/3+pi/2;ctx.lineTo(x+1.972*Math.cos(a),y+9.236*Math.sin(a))}ctx.closePath();
   ctx.lineWidth=.372;ctx.strokeStyle='#97959b';ctx.stroke();ctx.fillStyle='#08080d';ctx.fill();
   ctx.beginPath();ctx.moveTo(x-1.7,y+4.63);ctx.lineTo(x,y+9.2);ctx.lineTo(x+1.7,y+4.63);
   ctx.lineWidth=.245;ctx.strokeStyle='#aba7ac';ctx.stroke();
  }
 });
 section('screen',1122,1431,840,576,()=>{
  ctx.fillStyle='#050507';ctx.fillRect(0,0,100,100);
  for(let i=-1;i<=28;i++)for(let j=-1;j<=31;j++){
   const x=(i+(j%2)*.5)*3.88,y=3.94*j;
   ctx.beginPath();for(let k=0;k<6;k++){let a=k*pi/3+pi/2;ctx.lineTo(x+2.232*Math.cos(a),y+2.654*Math.sin(a))}
   ctx.closePath();ctx.lineWidth=.306;ctx.strokeStyle='#827968';ctx.stroke();
  }
 });
 return (g,k,p,w,h,right=X,up=UP,warp=null,N=1,M=1)=>{
  const [a,b,c,d]=slots[k];
  if(race){N=Math.ceil(N*.49);M=Math.ceil(M*.49)}
  const o=grid(g,k==='mesh'||k==='screen'?grilleInk:ink,N,M,(u,v)=>{
    let x=(u-.5)*w,y=(v-.5)*h;return warp?warp(x,y):add(add(p,mul(right,x)),mul(up,y));
  });
  const uv=o.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(a+c*uv.getX(i))/2048,1-(b+d*(1-uv.getY(i)))/2048);
  return o
 }
}
// Colour film follows the surface instead of projecting onto a flat plane.
function film(g,m,F,normal=Y,nu=12,nv=40,lift=.0028){
 const J=(u,v)=>add(F(u,v),mul(normal,lift));
 const flip=V3(J(.501,.5)).sub(V3(J(.499,.5))).cross(V3(J(.5,.501)).sub(V3(J(.5,.499)))).dot(V3(normal))<0;
 grid(g,m,nu,nv,J,flip);return J
}
const pow=(a,b)=>Math.sign(a)*Math.abs(a)**b;
const AXLES=[[1.494,.235,2.007,.353],[1.494,.235,1.512,.353],[1.637,.32,-1.414,.47],[1.637,.32,-2.08,.47]];
// Invert a curved panel projection to keep each 6 upright and undistorted.
function register(F,i,j,x,y,U,V){
 let u=U,v=V;
 for(let k=0;k<8;k++){
  const p=F(u,v),q=F(u+.0002,v),r=F(u,v+.0002);
  const a=q[i]-p[i],b=r[i]-p[i],c=q[j]-p[j],d=r[j]-p[j];
  const m=x-p[i],n=y-p[j],det=a*d-b*c;
  if(Math.abs(det)<1e-14)break;
  u=Math.max(.001,Math.min(.999,u+.0002*(m*d-n*b)/det));
  v=Math.max(.001,Math.min(.999,v+.0002*(n*a-m*c)/det));
 }
 return F(u,v);
}
const inward=b=>smooth(b,.063,.584);
function rolling(root,M,D,rig,race){
 twin(root,'Undercarriage',(g,s,tag)=>{
  const arms=hinge(rig,g,'Front_axles_'+tag,[1.48,0,1.755],(b,a)=>[[-.759*inward(b),0,-.892*inward(b)]]);
  AXLES.forEach(([x,r,z,width],i)=>{
   const rear=i>=2,w=width/2,hub=group(rear?g:arms,'Knuckle_'+tag+(i+1),[x,r,z]);
   if(!rear)rig.steering.push({group:hub,sign:s,ratio:i?.68:1});
   const tire=group(hub,'Wheel_'+tag+(i+1));rig.wheels.push({group:tire,radius:r});
   const O=[0,0,0],p=(d=0)=>[w+d*r,0,0];
   const profile=[[-w,.585],[-w,.78],[-w+.006,.888],[-w+r*.055,.954],[-w+r*.102,.985],[-w+r*.162,.998],[0,1],[w-r*.162,.998],[w-r*.102,.985],[w-r*.055,.954],[w-.006,.888],[w,.78],[w,.585]];
   spun(tire,M.rubber,O,profile.map(([a,b])=>[a,b*r]),X,72);
   if(!race)for(let k of [-1,1]){
    for(let a of [.64,.708,.935])hoop(tire,M.edge,[k*(w-(a>.85?.012:.0004)),0,0],a*r,r*(a>.85?.003:.005),X,60,5);
    hoop(tire,M.rubber,[k*(w-r*.118),0,0],r*.986,r*.004,X);
   }
   cyl(tire,M.void,[-w*.29,0,0],.602*r,width*.683,X,56);
   const rim=(mat,a)=>spun(tire,mat,O,a.map(([u,v])=>[w+r*u,r*v]),X,60);
   rim(M.iron,[[-.62,.576],[-.16,.593],[-.055,.625],[.002,.619],[.007,.594],[-.029,.565],[-.077,.53],[-.235,.523]]);
   rim(M.steel,[[-.033,.619],[-.01,.623],[.007,.61],[.014,.591],[.011,.557],[-.009,.545],[-.064,.537],[-.074,.52]]);
   hoop(tire,M.chrome,p(.01),.602*r,.016*r,X,64);
   if(!race)hoop(tire,M.iron,p(-.01),.649*r,.013*r,X,52);
   if(!race)hoop(tire,M.chrome,p(.009),.538*r,.0078*r,X,56);
   cyl(tire,M.iron,p(-.242),.487*r,r*.051,X,48);
   if(!race)hoop(tire,M.steel,p(-.21),.435*r,.009*r,X);
   if(!race)box(hub,M.brass,[w-.171*r,.01*r,-.392*r],[.09*r,.367*r,.12*r],.009);
   for(let j=0;j<4;j++){
    const arm=group(tire,'Forged_spoke');arm.rotation.x=tau*j/4;
    const poly=[[-.112,.082],[-.111,.177],[-.076,.29],[-.109,.416],[-.229,.535],[.206,.534],[.124,.425],[.081,.321],[.085,.217],[.121,.096]];
    side(arm,M.steel,poly.map(a=>mul(a,r)),(z,y)=>w-(.095+.068*y/r)*r,.053*r,.011*r);
    if(race)continue;
    side(arm,M.chrome,[[0,.193],[-.023,.456],[.015,.494],[.022,.251]].map(a=>mul(a,r)),(z,y)=>w-(.042+.068*y/r)*r,.003*r,.002*r);
    cyl(arm,M.iron,[w-.039*r,r*.13,0],r*.02,r*.026,X,8);
    for(let j2=0;j2<4;j2++){
     const a=j2*.381;
     cyl(arm,M.gap,[w-r*.209,r*.397*Math.cos(a),r*.397*Math.sin(a)],.021*r,.006,X,8);
    }
   }
   cyl(tire,M.steel,p(-.075),.177*r,.102*r,X,32);
   cyl(tire,M.chrome,p(-.026),.102*r,.074*r,X,8);
   cyl(tire,M.iron,p(.018),.068*r,.024*r,X,12);
   if(!race)cyl(tire,M.black,p(.033),.038*r,.017*r,X,12);
   const j=x-w-.019;
   const axle=rear?g:arms;
   cyl(axle,M.iron,[j,r,z],r*.501,.048,X);
   cyl(axle,M.black,[j-.028,r,z],r*.346,.025,X);
   cyl(axle,M.steel,[j-.043,r,z],r*.206,.036,X,18);
   if(rear){
    for(const k of [-1,1]){
     rod(g,M.black,[.344,r+.054,z+.266*k],[j-.023,r,z],.031,12);
     rod(g,M.iron,[.32,r-.056,z+.209*k],[j-.031,r-.078,z],.022,12)
    }
    rod(g,M.steel,[.31,.291,z],[j,r,z],.041,14);
   }
  });
  const links=hinge(rig,g,'Carriage_links_'+tag,[.191,.23,1.582],b=>[[0,.027*inward(b),-.831*inward(b)],null,[1-.696*inward(b),1,1-.148*inward(b)]]);
  for(let k of [-1,1]){
   const a=[.164,k>0?.23:.319,1.795+.486*k],c=[1.329,k>0?.204:.245,1.79+.062*k];
   rod(links,M.black,a,c,.043,14,.026);rod(links,M.iron,mix(a,c,.903),c,.037,12);
   rod(links,M.black,[.164,.119,1.78+.468*k],[1.321,.16,1.78+.154*k],.015);
   box(links,M.iron,[1.279,.245,1.765+k*.227],[.151,.15,.204],.031);
   bore(links,M,[1.277,.322,1.765+k*.227],.014);
  }
  box(links,M.iron,[1.314,.233,1.75],[.106,.149,.631],.021);
 });
}

// Central hull, with one fair curve at the shoulder from the nose to the diverging side decks.
function cell(root,M,D,rig){
 const g=group(root,'Central_cell');
 skin(g,M.shade,32,[[-2.281,.315,.232,.062,0,.618],[-2.177,.315,.426,.103,0,.539],[-1.791,.318,.515,.167,0,.519],[-1.298,.323,.576,.181,0,.462]]);
 const pan=[[0,2.46],[.111,2.21],[.191,1.89],[.237,1.047],[.287,.091],[.363,-.129],[.735,-.276],[.803,-1.159],[.602,-1.884],[.307,-2.165],[0,-2.241]];
 slab(g,M.black,both(pan),(x,z)=>.086+.018*Math.max(0,z),.062,.013);
 skin(g,M.shade,44,[[-2.416,.279,.067,.103,0,.64],[-2.05,.332,.377,.221,0,.66],[-1.111,.311,.432,.234,0,.577],[-.56,.307,.423,.242,0,.557],[-.217,.293,.361,.21,0,.662],[.408,.283,.311,.19,0,.613],[.908,.292,.269,.18,0,.576],[1.604,.287,.211,.185,0,.538],[2.039,.296,.155,.122,0,.652],[2.346,.316,.109,.081,0,.574],[2.624,.361,.029,.024,0,.677]]);
 skin(g,M.silk,32,[[-.832,.324,.424,.195,0,.469],[-.56,.314,.398,.206,0,.419],[.262,.289,.316,.173,0,.498],[.685,.281,.295,.183,0,.45],[1.269,.289,.254,.163,0,.412],[1.829,.292,.203,.134,0,.48],[2.215,.299,.121,.119,0,.704],[2.341,.326,.07,.063,0,.811]]);
 // Six values describe each cross-section, including the inset of the smoked upper shell.
 const profiles=[
 [-1.22,.108,.621,.737,.759,.87],[-.91,.206,.571,.83,.816,.87],[-.686,.303,.555,.941,.854,.762],
 [-.484,.341,.539,1.017,.839,.642],[-.299,.393,.519,1.061,.816,.557],[-.132,.397,.506,1.077,.83,.554],
 [.184,.426,.486,1.078,.825,.527],[.393,.441,.47,1.063,.814,.476],[.866,.392,.463,1.011,.806,.42],
 [1.261,.344,.465,.943,.821,.413],[1.62,.295,.475,.838,.846,.46],[1.847,.263,.483,.763,.889,.52],
 [2.02,.197,.525,.698,.912,.619],[2.154,.195,.516,.641,.891,.672],
 [2.359,.161,.467,.574,.8,.78],[2.523,.099,.454,.523,.673,.81],[2.641,.051,.45,.479,.61,.848],[2.706,.002,.449,.451,.649,.866]];
 const atZ=z=>{let lo=0,hi=1;for(let k=0;k<16;k++){
   let i=(lo+hi)*.5;if(at(profiles,i)[0]<z)lo=i;else hi=i
  }return (lo+hi)/2};
 const shell=(u,v)=>{
  const [z,w,y,h,_,p]=at(profiles,v),a=u*pi*.5;
  return [w*Math.sin(a),y+(h-y)*Math.cos(a)**(.948+.88*p),z]
 };
 // Deep smoked glass with a narrow shoulder and shallow central ridge.
 const canopy=(u,v)=>{
  const a=u*pi*.5;
  const end=2.077+.106*Math.sin(2.76*u)-.274*smooth(u,.644,1);
  const start=-.61+.435*u**2;
  let i=atZ(start+(end-start)*v);
  const [z,w,y,h,t,e]=at(profiles,i);
  const x=w*(t+.024)*Math.sin(a),edge=y+(h-y)*Math.sqrt(1-(t+.024)**2)**(.948+.88*e);
  return [x,edge+(h-edge)*Math.pow(Math.cos(a),1.436)+.012,z]
 };
 twin(g,'Fuselage',(q,s,tag)=>{
  sheet(q,M.body,24,86,shell,[-.012,-.044,0],Y);
  sheet(q,M.mirror,25,63,canopy,[0,-.016,0],Y,M.shade);
  seam(q,M.gap,t=>canopy(1,t),.0061,46);
  for(let k of [.178,.41,.61,.933])bore(q,M,add(canopy(.966,k),[.003,.001,0]),.007,[.65,.8,0]);
  seam(q,M.gap,t=>canopy(t,1),.0056,19);
  seam(q,M.silk,t=>add(canopy(.965,t),[.002,.002,0]),.0026,48);
  const bind=(u,v)=>{
   const [z,w,y]=at(profiles,v);
   return [w-.001+.017*Math.sin(u*pi),y+.014-.064*u,z];
  };
  sheet(q,M.gold,6,92,(u,v)=>bind(u*.69,.224+v*.776),[-.014,-.003,0],X);
  sheet(q,M.red,4,92,(u,v)=>bind(.69+.31*u,.223+v*.777),[-.021,-.006,0],X);
  const rail=(u,v)=>add(bind(1,v),[-.024-.803*u*at(profiles,v)[1],-.006-.095*u,0]);
  sheet(q,M.shade,9,61,(u,v)=>rail(u,.207+v*.793),[0,-.023,0],X);
  // Small access panels and nameplate follow their own compound curves.
  for(let z of [.024,.278,.855,1.462]){
   const w=at(profiles,atZ(z))[1];
   seam(q,M.gap,u=>[w*(.694+.177*u),.144+.242*u,z+.009*u],.0034,6);
  }
  D(q,'driver',null,.308,.054,Z,Y,(u,v)=>{
   const t=atZ(-.151-u*s),j=.818-1.152*v;
   return add(shell(j,t),[.006,.006,0]);
  },20,7);
  seam(q,M.gap,t=>shell(.649+.347*t,atZ(-.312-.018*t)),.005,9);
  if(s===1)D(q,'ard',null,.136,.04,X,Y,(u,v)=>add(shell(.399-4.36*v,atZ(2.373-.956*u)),[.003,.006,0]),12,5);
  // Flush twin green lenses under the kink in the yellow trim.
  const light=surf([
   [[.235,.427,1.824],[.204,.432,1.993],[.184,.432,2.096],[.161,.423,2.235]],
   [[.248,.446,1.822],[.207,.466,1.986],[.197,.459,2.098],[.174,.436,2.255]],
   [[.254,.449,1.81],[.214,.491,1.991],[.2,.486,2.085],[.18,.447,2.275]]]);
  sheet(q,M.iron,26,9,light,[-.037,-.044,0],X);
  seam(q,M.shade,t=>add(light(t,.055),[.002,-.003,.002]),.0076,21);
  const lens=(u,v)=>add(light(.071+.861*u,.077+.83*v),[.005+.009*Math.sin(u*pi)*Math.sin(v*pi),.002,0]);
  sheet(q,M.glass,22,9,lens,[-.009,-.004,0],X);
  for(let v of [0,1])seam(q,M.gap,t=>lens(t,v),.005,19);
  for(let u of [0,.32,.61,1])seam(q,M.iron,t=>add(lens(u,t),[.002,0,0]),.0045,6);
  for(let u of [.216,.46,.756]){
   const a=add(lens(u,.432),[.002,.002,0]);
   ball(q,M.lamp,a,.0055,.011,.026,16);
  }
  rig.lamps.push({parent:q,pt:add(lens(.434,.5),[.016,.009,.016]),color:0x29ff8e,size:.254});
  // Integral black ducts below the sill.
  const intake=surf([
    [[.398,.122,.016],[.526,.125,.05],[.657,.115,.005],[.724,.116,-.103]],
    [[.388,.291,.093],[.478,.356,.091],[.605,.326,.033],[.681,.22,-.119]],
    [[.351,.421,.028],[.421,.435,.013],[.536,.393,-.039],[.615,.354,-.167]]]);
  const sleeve=(u,v)=>add(mix(intake(u,1),[.464+.394*u,.431-.027*u,-1.297],v),[.062*Math.sin(v*pi),.076*Math.sin(v*pi),0]);
  sheet(q,M.body,15,24,sleeve,[0,-.072,0],Y);
  const flank=(u,v)=>add(mix(intake(1,v),[.852,.112+.331*v,-1.318],u),[.041*Math.sin(u*pi),0,0]);
  sheet(q,M.silk,22,9,flank,[-.05,0,0],X);
  sheet(q,M.void,16,12,intake,[0,0,-.093],Z);
  for(let k of [0,1]){
   seam(q,M.silk,t=>intake(t,k),.015);
   seam(q,M.silk,t=>intake(k,t),.015);
  }
  for(let k of [.125,.221,.411]){
   seam(q,M.gap,t=>flank(k,t),.0045);
   seam(q,M.silk,t=>sleeve(t,k),.0035,16);
  }
 });
 // Pointed titanium spine. The roof-mounted sensor has four polished gold facets.
 skin(g,M.bevel,41,[[-1.575,1.162,.006,.008,0,.98],[-1.394,1.134,.051,.054,0,.957],[-1.02,1.034,.113,.121,0,.902],[-.745,.964,.168,.148,0,.819],[-.591,.921,.208,.154,0,.77],[-.459,.874,.202,.186,0,.79],[-.252,.884,.112,.126,0,.704]]);
 skin(g,M.sensor,28,[[-1.583,1.174,.005,.006,0,.89],[-1.524,1.161,.033,.026,0,.922],[-1.45,1.15,.046,.045,0,.906]]);
 hoop(g,M.gap,[0,1.148,-1.45],.045,.004, [0,-.156,1],32,6);
 for(let s of [-1,1])cyl(g,M.iron,[.203*s,.937,-.437],.046,.019,X,24);
 const beacon=group(g,'Roof_locator',[0,1.109,-.224]);
 box(beacon,M.gap,[0,-.037,0],[.055,.067,.087],.015);
 ball(beacon,M.shade,[0,0,0],.069,.04,.104);
 for(let a=0;a<4;a++){
  let P=group(beacon,'Prism');P.rotation.y=pi*a*.5;
  rod(P,M.sensor,[0,.071,0],[.069,.007,.025],.008,6);
  sheet(P,M.sensor,6,5,(u,v)=>[.078*u*v,.067-.054*v,.087*(1-u)*v],[0,-.014,0]);
 }
 // The crimson aerial floats over the pinstripe and ends just over the front splitter.
 skin(g,M.ruby,33,[[2.134,.637,.004,.007,0,.805],[2.201,.651,.029,.023,0,.807],[2.312,.641,.038,.046,0,.705],[2.431,.639,.031,.043,0,.681],[2.544,.653,.021,.025,0,.691],[2.866,.644,.014,.016,0,.729],[3.223,.619,.009,.009,0,.831],[3.274,.612,.002,.003,0,.932]]);
 D(g,'star',[0,.518,2.561],.115,.118,X,[0,.363,-.963]);
 const keel=hinge(rig,g,'Keel_slider',[0,.252,2.095],b=>[[0,.012*b,-.103*b],null,[1,1-.146*b,1-.487*b]]);
 skin(keel,M.shade,36,[[1.229,.222,.134,.1,0,.635],[1.891,.204,.201,.157,0,.677],[2.172,.183,.184,.153,0,.608],[2.428,.188,.14,.11,0,.496],[2.701,.168,.123,.093,0,.703],[2.892,.131,.096,.071,0,.614],[3.253,.065,.013,.011,0,.681],[3.29,.061,.002,.003,0,.71]]);
 skin(keel,M.body,24,[[2.104,.286,.059,.065,0,.581],[2.518,.286,.055,.066,0,.643],[2.821,.184,.028,.036,0,.584],[3.103,.118,.015,.019,0,.682]]);
 side(keel,M.candy,[[1.89,.25],[2.581,.399],[2.537,.318],[2.944,.152],[2.287,.213]],-.033,.066,.007);
}
// The two pairs of arches are tangent to their respective tyre envelopes.
function arches(z,centres,r,base,lip){
 let q=Math.min(...centres.map(t=>Math.abs(z-t)));
 const a=r+lip;
 return Math.max(base,r+Math.sqrt(Math.max(0,a*a-q*q)));
}
function foresails(root,M,D,rig){
 twin(root,'Foreplane',(frame,s,tag)=>{
  const nacelle=hinge(rig,frame,'Outer_fender_'+tag,[1.53,.324,1.721],b=>{
   const t=inward(b),q=smooth(b,.527,.807);
   return [[-.76*t,-.069*q,-.89*t],[.089*q,.046*q,-.21*q],[1-.47*q,1-.549*q,1-.658*q]]
  });
  const wing=hinge(rig,frame,'Wing_'+tag,[.124,.181,2.517],(b,a)=>{
   const t=smooth(b,.03,.576);
   return [[.177*t,.016*t,-1.39*t],[-.027*a*(1-t),-.13*t,.077*a*(1-t)-.084*t],[1-.747*t,1-.63*t,1-.4*t]]
  });
  const P=surf([
   [[.122,.121,2.803],[.304,.105,2.685],[.662,.096,2.554],[.952,.092,2.478],[1.15,.095,2.414],[1.318,.116,2.503]],
   [[.123,.159,2.744],[.334,.168,2.635],[.645,.17,2.504],[.948,.158,2.433],[1.144,.148,2.388],[1.318,.139,2.448]],
   [[.124,.186,2.67],[.417,.222,2.518],[.68,.251,2.388],[.96,.253,2.321],[1.157,.243,2.288],[1.321,.242,2.333]],
   [[.136,.198,2.514],[.401,.243,2.388],[.703,.282,2.222],[.975,.308,2.143],[1.148,.31,2.081],[1.329,.344,2.104]],
   [[.129,.17,2.395],[.360,.209,2.238],[.668,.276,2.013],[.908,.327,1.842],[1.137,.359,1.755],[1.301,.392,1.736]],
   [[.138,.133,2.32],[.361,.178,2.161],[.721,.261,1.919],[.892,.324,1.661],[1.092,.371,1.527],[1.272,.392,1.394]]
  ]);
  sheet(wing,M.body,34,28,P,[0,-.041,0],Y,M.shade);
  const chin=(u,v)=>add(mix(P(u,0),P(u,.414),v),[0,-.044+.008*v,.005]);
  sheet(wing,M.shade,31,9,chin,[0,-.019,.004],Y);
  seam(wing,M.silk,t=>P(t,.152),.0055,29);
  const slot=(u,v)=>P(.447+.281*u+.051*v*(1-2*u),.204+.163*v+.007*u);
  stamp(wing,D,'mesh',slot,0,1,0,1,[0,1,1],17,6);
  for(let k of [0,1]){
   seam(wing,M.gap,t=>add(slot(t,k),[0,.003,.002]),.0055,19);
   seam(wing,M.iron,t=>add(slot(k,t),[0,.003,.002]),.0044,7);
  }
  if(s===1)D(wing,'six',null,1,1,X,Y,(u,v)=>add(register(P,0,2,.982+.254*u,2.067-.437*v,.651,.63),[0,.005,0]),21,24);
  // Roller fairing, upper lip, twin crests and piers between tyres.
  const ribs=[
    [1.058,1.359,.347,1.637,.62,1.676,.676,.553],
    [1.229,1.199,.357,1.556,.607,1.672,.626,.324],
    [1.505,1.145,.401,1.49,.567,1.686,.581,.34],
    [1.795,1.182,.329,1.475,.536,1.688,.548,.366],
    [1.997,1.231,.288,1.473,.517,1.688,.526,.304],
    [2.092,1.24,.245,1.486,.503,1.69,.512,.293],
    [2.239,1.264,.189,1.504,.464,1.686,.477,.236],
    [2.531,1.321,.125,1.558,.349,1.677,.354,.071],
    [2.789,1.417,.091,1.614,.251,1.675,.25,.056],
    [3.073,1.599,.065,1.65,.142,1.662,.147,.052],
    [3.269,1.659,.048,1.66,.053,1.662,.054,.046]];
  const top=(u,v)=>{
   const [z,x,y,w,h,X0,H]=at(ribs,v);
   return at([[x,y,z],[x+.018,y+.37*(h-y),z],[x+.25*(w-x),h-.16*(h-y),z],[(x+w)*.5,h-.018*(h-y),z],[w,h,z],[X0*.589+w*.411,H*.589+h*.411,z],[X0,H+.004,z]],u)
  };
  sheet(nacelle,M.body,30,56,top,[0,-.029,0],Y);
  const wall=(u,v)=>{
   const [z,x,y,w,h,X0,H,L]=at(ribs,u);
   const low=z<2.281&&z>1.236?arches(z,[2.007,1.512],.235,Math.max(.302,L),.031):L;
   return [X0+.008*Math.sin(v*pi),low+(H-low)*v,z];
  };
  sheet(nacelle,M.silk,118,8,wall,(u,v)=>[-.046*(1-smooth(u,.755,1)),-.008*(1-u),0],X,M.bevel);
  seam(nacelle,M.shade,t=>wall(t,0),.007,88);
  const stripe=(u,v)=>{
   const t=.009+v*.941,w=.256*(1-smooth(v,.617,1))+.052;
   return top(.836-w*(1-u)-.081*smooth(v,.24,.398)+.122*smooth(v,.399,.65),t);
  };
  film(nacelle,M.gold,(u,v)=>stripe(u*.507,v),Y,7,66);
  film(nacelle,M.red,(u,v)=>stripe(.507+u*.493,v),Y,7,66);
  seam(nacelle,M.gap,v=>stripe(.002,v),.0032,53);
  seam(nacelle,M.gap,v=>stripe(.999,v),.003,53);
  const inner=(u,v)=>{
   const [z,x,y,w,h,X0,H,L]=at(ribs,u);
   const a=top(0,u),b=wall(u,0);
   return mix(a,b,v)
  };
  sheet(nacelle,M.shade,41,8,inner,[0,.008,.004],[0,-1,0]);
  const skirt=surf([
   [[1.683,.049,2.26],[1.687,.05,2.512],[1.675,.051,2.78],[1.661,.044,3.25]],
   [[1.684,.109,2.233],[1.676,.116,2.492],[1.661,.107,2.726],[1.66,.048,3.25]],
   [[1.668,.289,2.289],[1.671,.215,2.513],[1.667,.148,2.792],[1.662,.052,3.256]]]);
  sheet(nacelle,M.silk,21,12,skirt,(u,v)=>[-.02*(1-u),0,0],X);
  seam(nacelle,M.shade,t=>skirt(t,.331),.0055);
  slab(nacelle,M.bevel,[[1.321,2.283],[1.546,2.798],[1.661,3.264],[1.686,2.295]],.038,.013,.002);
  bore(nacelle,M,[1.698,.398,1.766],.026,X);
  hoop(nacelle,M.steel,[1.699,.398,1.766],.029,.0033,X,24,5);
  box(nacelle,M.iron,[1.327,.229,1.233],[.107,.151,.178],.023,[-.054,0,0]);
 });
}
// In boost configuration the paired carriages retract inboard. Their wheel spats
// and the swept leading darts extend from the sill instead of clipping the tyres.
function darts(root,M,D,rig){
 twin(root,'Boost_forebody',(f,s,tag)=>{
  const g=hinge(rig,f,'Sliding_spat_'+tag,[.462,.292,.069],b=>{
   const u=smooth(b,.346,.668);return [[-.213*(1-u),0,-.196*(1-u)],null,[.05+.95*u,.193+.807*u,.054+.946*u]]
  });
  const ribs=[
   [-.949,.376,.422,.353,.665,.421,.724,.358,.19,.163],
   [-.496,.329,.452,.359,.678,.442,.753,.338,.176,.113],
   [-.127,.313,.468,.357,.694,.462,.799,.362,.132,.099],
   [.204,.287,.478,.397,.721,.481,.865,.368,.125,.087],
   [.535,.304,.631,.467,.764,.549,.946,.402,.116,.067],
   [.87,.281,.632,.493,.764,.549,1.009,.404,.119,.063],
   [1.129,.264,.636,.49,.79,.548,1.034,.414,.103,.065],
   [1.341,.25,.619,.482,.801,.542,1.033,.41,.089,.069],
   [1.526,.232,.594,.495,.778,.525,1.027,.397,.085,.06],
   [1.762,.223,.567,.459,.734,.517,1.007,.359,.083,.056],
   [2.041,.211,.493,.428,.686,.472,.962,.311,.068,.053],
   [2.261,.222,.402,.352,.663,.431,.932,.271,.067,.049],
   [2.368,.231,.372,.31,.647,.404,.91,.238,.062,.049],
   [2.51,.389,.379,.25,.633,.376,.876,.219,.064,.048],
   [2.836,.451,.274,.18,.598,.295,.819,.199,.06,.046],
   [3.127,.511,.153,.114,.586,.183,.717,.106,.055,.043],
   [3.359,.582,.054,.053,.584,.054,.586,.053,.051,.05]];
  const panel=(u,v)=>{
   const [z,x,H,h,x1,y,x2,side,bot,edge]=at(ribs,v);
   const X0=x+(x1-x)*.421;
   return at([[x,bot,z],[x-.002,h,z],[X0,Math.min(H,y)+.011,z],[x1,y,z],[x1+.57*(x2-x1),y*.67+side*.33+.021,z],[x2,side,z],[x2+.021*(1-v**7),bot+.389*(side-bot),z],[x2+.018*(1-v**7),bot,z],[x2-.018*(1-v**7),edge,z]],u)
  };
  sheet(g,M.body,41,77,panel,[-.003,-.018,0],Y);
  const inside=(u,v)=>{
   const [z,x,H,h,x1,y,x2,side,bot,edge]=at(ribs,v);
   return [x-.01,bot+(h-bot)*u,z];
  };
  sheet(g,M.shade,4,48,inside,[.028,0,0],mul(X,-1));
  const dam=(u,v)=>mix(panel(0,v),panel(1,v),u);
  sheet(g,M.black,6,61,dam,[0,.018,0],[0,-1,0]);
  const trim=(u,v)=>{
   const t=.509+.482*v;
   
   const [z,x,H,h,x1,y,x2,side,bot,edge]=at(ribs,t);
   const yy=bot+(.062+.084*u)*(1-.12*v)*(1-smooth(v,.616,1))+.009*v+.068*Math.max(0,1-Math.abs(4.3*v-2.527));
   let a=.602,b=.999;
   for(let i=0;i<10;i++){let j=(a+b)/2; if(panel(j,t)[1]>yy)a=j;else b=j}
   return panel((a+b)*.5,t);
  };
  film(g,M.red,(u,v)=>trim(.48*u,v),X,7,80,.006);
  film(g,M.gold,(u,v)=>trim(.48+.52*u,v),X,7,80,.006);
  const rail=(u,v)=>add(panel(.975,.475+.519*u),[.123*(1-u*u)*v,-.029*v,0]);
  sheet(g,M.silk,41,5,rail,[0,-.013,0]);
  for(let z of [.281,.396,.461,.501]){
   seam(g,M.gap,t=>add(panel(.096+.712*t,z+(z===.281?.006*Math.round(Math.sin(t*15)):0)),[.002,.002,0]),.0052,37);
   seam(g,M.silk,t=>add(panel(.096+.712*t,z+.003),[.002,.003,0]),.0036,37);
  }
  seam(g,M.shade,t=>add(panel(.166,.718+.262*t),[0,.0014,0]),.007,42);
  if(s===1)D(g,'six',null,1,1,X,Y,(u,v)=>add(register(panel,0,2,.443+.215*u,2.059-.305*v,.245,.62),[0,.006,0]),20,17);
  const lap=surf([
    [[.176,.147,1.471],[.27,.176,1.465],[.408,.22,1.48]],
    [[.141,.154,2.247],[.296,.193,2.247],[.429,.244,2.24]],
    [[.138,.109,2.511],[.261,.148,2.493],[.427,.221,2.463]]]);
  sheet(g,M.body,14,17,lap,[0,-.047,0]);
  seam(g,M.silk,t=>lap(t,1),.012);
  // Inset inspection hatch and a pair of countersunk fasteners above the fairing.
  const hatch=(u,v)=>panel(.156+.064*u+.006*(1-2*u)*v,.675+.024*v);
  sheet(g,M.shade,11,6,(u,v)=>add(hatch(u,v),[0,.004,0]),[0,-.01,0]);
  for(const k of [0,1])seam(g,M.silk,t=>add(hatch(t,k),[0,.005,0]),.0036,10);
  for(const i of [.337,.466])bore(g,M,add(panel(.619,i),[.006,0,0]),.007,X);
 });
}
// Rear batwing deck, castellated grilles and twin arch mouldings.
function aft(root,M,D,rig){
 twin(root,'Delta_deck',(q,s,tag)=>{
  const ribs=[
    [-.46,1.719,.616,1.708,.633,1.757,.631,1.737,.611,.606],
    [-.564,1.58,.658,1.714,.703,1.819,.656,1.828,.618,.57],
    [-.72,1.486,.712,1.71,.784,1.872,.674,1.887,.636,.529],
    [-.87,1.4,.706,1.691,.852,1.899,.688,1.916,.642,.523],
    [-1.11,1.366,.737,1.688,.926,1.915,.709,1.929,.65,.566],
    [-1.39,1.347,.74,1.676,.977,1.923,.743,1.934,.679,.492],
    [-1.711,1.34,.728,1.682,1.014,1.931,.78,1.94,.704,.496],
    [-1.96,1.347,.749,1.677,1.042,1.941,.817,1.946,.744,.53],
    [-2.181,1.363,.786,1.678,1.061,1.941,.84,1.946,.766,.581],
    [-2.377,1.387,.798,1.698,1.089,1.94,.846,1.938,.773,.649],
    [-2.522,1.412,.813,1.713,1.079,1.935,.853,1.928,.788,.697],
    [-2.642,1.429,.812,1.718,1.058,1.927,.837,1.919,.814,.767]];
  const cap=(u,v)=>{
   const [z,xi,yi,x,h,xo,yo]=at(ribs,v);
   return at([[xi,yi,z],[xi+.23*(x-xi),yi+.635*(h-yi),z],[x-.37*(x-xi),h-.076*(h-yi),z],[x,h,z],[x+.494*(xo-x),h-.125*(h-yo),z],[x+.843*(xo-x),h-.473*(h-yo),z],[xo,yo,z]],u)
  };
  sheet(q,M.body,37,57,cap,[0,-.058,.003],Y);
  const ribbon=(u,v)=>{
   const [z,xi,yi,x,h,xo,yo,X0,Y0]=at(ribs,v);
   return [xo*(1-u)+X0*u+.007+.011*Math.sin(pi*u),yo*(1-u)+Y0*u+.011-.011*u,z]
  };
  sheet(q,M.gold,5,65,ribbon,[-.024,-.002,.004],X);
  const outer=(u,v)=>{
   const [z,xi,yi,x,h,xo,yo,X0,Y0,y0]=at(ribs,v);
   const y=arches(z,[-1.414,-2.08],.32,y0,.029);
   return [X0-.008*u+.004*Math.sin(u*pi),Y0*(1-u)+y*u,z]
  };
  sheet(q,M.red,7,156,outer,[-.043,0,.003],X,M.candy);
  seam(q,M.gap,t=>outer(1,t),.0052,103);
  seam(q,M.shade,t=>cap(1,t),.0046,57);
  seam(q,M.candy,t=>ribbon(1,t),.0028,49);
  // Inlet fillet turns in from the pencil point to the wing leading edge.
  const innerLine=(u,v)=>add(cap(0,v*.276),[-.007,.004-.04*u,.008]);
  sheet(q,M.gold,6,31,innerLine,[.021,-.006,-.003],Z);
  sheet(q,M.red,4,26,(u,v)=>add(innerLine(1,v),[0,-.013*u,0]),[.018,-.005,-.004],Z);
  seam(q,M.gold,t=>add(cap(t,0),[0,-.009,.002]),.017);
  seam(q,M.gold,t=>add(cap(0,.272*t),[-.003,-.004,.001]),.012,26);
  seam(q,M.gold,t=>add(cap(1,.384*t),[-.005,-.005,.003]),.011,33);
  const skirt=surf([
   [[1.775,.057,-.454],[1.853,.059,-.681],[1.894,.067,-.897],[1.897,.073,-1.074]],
   [[1.726,.149,-.637],[1.842,.148,-.8],[1.882,.154,-.933],[1.902,.151,-1.069]],
   [[1.686,.255,-.821],[1.791,.24,-.922],[1.862,.246,-.995],[1.914,.249,-1.055]],
   [[1.71,.373,-.707],[1.836,.359,-.808],[1.887,.374,-.966],[1.919,.373,-1.069]],
   [outer(1,0),outer(1,.108),outer(1,.242),outer(1,.345)]]);
  sheet(q,M.body,21,23,skirt,[-.044,0,-.008],X);
  const scoop=(u,v)=>{
   const edge=skirt(0,v),i=mix([1.172,.171,-1.218],[1.404,.696,-.861],v);
   return add(mix(edge,i,u),[-.132*Math.sin(pi*u),0,-.047*Math.sin(pi*u)])
  };
  sheet(q,M.shade,14,17,scoop,[0,-.009,-.034],Z);
  const lip=surf([
   [[.49,.113,-.886],[.766,.145,-.875],[1.177,.135,-.92],[1.599,.107,-.853],[1.774,.033,-.446]],
   [[.554,.141,-1.046],[.791,.176,-1.012],[1.202,.157,-1.063],[1.627,.107,-.975],[1.862,.036,-.734]],
   [[.567,.129,-1.619],[.832,.114,-1.58],[1.182,.096,-1.567],[1.361,.083,-1.426],[1.906,.041,-1.057]]]);
  sheet(q,M.bevel,25,11,lip,[0,-.047,0],Y);
  seam(q,M.silk,t=>lip(t,0),.009);
  const end=surf([
   [[1.924,.58,-2.284],[1.935,.629,-2.375],[1.935,.701,-2.509],[1.933,.779,-2.64]],
   [[1.909,.487,-2.351],[1.922,.463,-2.417],[1.917,.523,-2.553],[1.9,.562,-2.64]],
   [[1.879,.391,-2.42],[1.886,.392,-2.471],[1.862,.394,-2.552],[1.82,.452,-2.64]]]);
  sheet(q,M.gold,26,15,end,[-.044,0,.005],X);
  const lining=(u,v)=>{
   const p=end(u,1);
   return add(p,[-.491*v,.014*v-.031*Math.sin(v*pi),.004*v]);
  };
  sheet(q,M.gold,16,17,lining,[0,.024,0],mul(Y,-1));
  const ring=(u,v)=>{
   let a=Math.PI*(.043+.865*u),p=lining(1,u);
   return mix(p,[1.671+.258*Math.cos(a),.805-.258*Math.sin(a),-2.652],v);
  };
  sheet(q,M.gold,36,9,ring,[0,.002,.047],mul(Z,-1));
  const tie=(u,v)=>mix(outer(1,.763+.237*u),end(u,0),v);
  sheet(q,M.candy,22,6,tie,[-.021,0,.009],X);
  bore(q,M,[1.939,.627,-2.556],.022,X);
  const deck=surf([
   [[.069,.777,-.511],[.257,.619,-.207],[.425,.536,-.289],[.551,.569,-.41],[.877,.605,-.602],[1.247,.649,-.789],[1.4,.7,-.87]],
   [[.067,.773,-.738],[.244,.692,-.513],[.437,.64,-.427],[.582,.646,-.505],[.878,.684,-.679],[1.211,.721,-.865],[1.388,.742,-1.024]],
   [[.04,.701,-1],[.196,.709,-.803],[.431,.69,-.749],[.596,.683,-.781],[.895,.714,-.954],[1.168,.739,-1.093],[1.363,.777,-1.277]],
   [[.015,.613,-1.36],[.251,.626,-1.197],[.476,.618,-1.142],[.741,.65,-1.254],[.924,.665,-1.336],[1.209,.718,-1.494],[1.357,.734,-1.679]],
   [[.009,.593,-1.989],[.204,.613,-1.994],[.477,.599,-1.939],[.729,.616,-1.97],[.978,.641,-2.001],[1.216,.704,-2.134],[1.369,.774,-2.245]],
   [[.009,.619,-2.491],[.199,.643,-2.488],[.471,.673,-2.515],[.73,.686,-2.541],[.979,.71,-2.577],[1.207,.747,-2.607],[1.429,.809,-2.633]]]);
  sheet(q,M.body,46,31,deck,[0,-.082,.004],Y,M.shade);
  const strip=(u,v)=>add(deck(.307+.693*v,0),[-.005,.004-.044*u,.014-.003*u]);
  sheet(q,M.gold,6,34,strip,[0,-.005,-.024],Z);
  seam(q,M.gold,t=>strip(.222,t),.011,42);
  const streak=(u,v)=>add(strip(1,v),[.001,-.017*u,0]);
  sheet(q,M.red,4,28,streak,[0,-.009,-.024],Z);
  const shelf=surf([
   [[.428,.431,-.698],[.735,.454,-.953],[1.131,.481,-1.005],[1.437,.49,-1.091]],
   [[.453,.446,-.954],[.781,.454,-1.182],[1.172,.501,-1.255],[1.414,.521,-1.341]]]);
  sheet(q,M.candy,21,6,shelf,[0,-.025,0]);
  // Double cooling slots on each shoulder.
  for(let j=0;j<2;j++){
   const f=(u,v)=>deck(.468+j*.217+.2*u+.021*v*(1-2*u),.332+.127*v-.02*u);
   sheet(q,M.shade,15,5,(u,v)=>add(f(u,v),[0,.015+.038*v,0]),[0,-.055,.01]);
   const inlet=(u,v)=>add(f(.038+.924*u,.055+.821*v),[0,.021+.038*v,.003]);
   stamp(q,D,'mesh',inlet,0,1,0,1,Y,16,6);
   for(let k of [0,1])seam(q,M.iron,t=>inlet(t,k),.004,14);
  }
  const chord=(u,v)=>add(deck(u,1),[0,.006-.095*v,-.005-.011*Math.sin(v*pi)]);
  sheet(q,M.red,38,6,chord,[0,0,.02],mul(Z,-1));
  film(q,M.gold,(u,v)=>chord(u,v*.285),mul(Z,-1),41,3);
  film(q,M.gold,(u,v)=>add(deck(u,.982+.018*v),[0,0,-.005*v]),Y,44,5);
  film(q,M.red,(u,v)=>add(deck(u,.956+.026*v),[0,0,0]),Y,44,5);
  const vent=(u,v)=>add(chord(u,1),[0,-v*.062,v*.031]);
  stamp(q,D,'mesh',vent,0,1,0,1,[0,0,-1],41,6);
  const tail=(u,v)=>add(vent(u,1),[0,-v*(.14+.087*(1-u)),v*.18]);
  sheet(q,M.silk,28,9,tail,[0,.093,.155],mul(Z,-1));
  for(let k of [.182,.37,.595,.79])sheet(q,M.iron,6,6,(u,v)=>add(tail(k+.089*u,.16+.59*v),[0,-.007,-.014]),[0,.015,.038],mul(Z,-1));
  const flap=hinge(rig,q,'Rear_spat_'+tag,[1.908,.312,-1.743],b=>{
   const t=smooth(b,.14,.81);return [[.047*t-.179*(1-t),.495*(1-t),0],null,[.513+.487*t,.01+.99*t,.058+.942*t]]
  });
  const backPlate=(u,v)=>{
   const z=-1.036-u*1.417;
   const y=arches(z,[-1.414,-2.08],.32,.437,.0186);
   return [1.892+.021*Math.sin(v*pi)+.014*Math.sin(tau*u)**2,.09+(y-.09)*v,z+.036*(1-v)*Math.cos(pi*u)];
  };
  sheet(flap,M.silk,102,13,backPlate,[-.022,.002,0],X);
  sheet(flap,M.bevel,74,6,(u,v)=>add(backPlate(u,.116*v),[.018,0,0]),[-.027,0,0],X);
  seam(flap,M.silk,t=>add(backPlate(t,.117),[.016,.001,0]),.0045,43);
  seam(flap,M.gap,t=>backPlate(t,.982),.0055,76);
  bore(flap,M,[1.921,.362,-1.746],.018,X);
 }
 );
 skin(root,M.silk,29,[[-2.737,.653,.006,.006,0,.947],[-2.72,.647,.04,.035,0,.902],[-2.697,.632,.051,.051,0,.786],[-2.595,.546,.105,.146,0,.68],[-2.448,.406,.163,.232,0,.505],[-2.262,.351,.238,.182,0,.581],[-1.856,.373,.337,.226,0,.633]]);
}

// Two axial turbojets. Outer lips stay at the rear bulkhead, the lined steel
// exhausts uncover and both centre bodies slide aft on concentric guides.
function turbines(root,M,D,rig,race){
 twin(root,'Propulsion',(bank,s,tag)=>{
  const g=group(bank,'Turbine_'+tag,[1.671,.799,-2.626]);
  spun(g,M.gold,[0,0,0],[[-.039,.264],[.008,.284],[.084,.283],[.133,.257]],Z,60);
  spun(g,M.candy,[0,0,0],[[-.196,.204],[-.187,.225],[-.171,.231],[-.125,.244],[-.04,.257],[-.013,.263],[.013,.269],[.024,.263]],Z,60);
  spun(g,M.shade,[0,0,0],[[-.196,.204],[-.17,.201],[-.134,.194],[-.023,.184]],Z,52);
  hoop(g,M.red,[0,0,-.177],.22,.008,Z,52);
  hoop(g,M.gap,[0,0,.001],.267,.005,Z,60);
  cyl(g,M.jet,[0,0,-.059],.204,.076,Z,52);
  const sleeve=hinge(rig,g,'Exhaust_'+tag,[0,0,-.144],b=>[[0,0,.064-.258*smooth(b,.107,.862)],null,[1,1,.75+.25*b]]);
  spun(sleeve,M.burn,[0,0,0],[[-.197,.178],[-.196,.189],[-.17,.193],[-.115,.201],[-.072,.206],[.011,.205],[.038,.196]],Z,60);
  spun(sleeve,M.iron,[0,0,0],[[-.197,.179],[-.178,.173],[-.074,.164],[-.021,.132],[.029,.115]],Z,60);
  hoop(sleeve,M.silver,[0,0,-.194],.184,.006,Z,60);
  hoop(sleeve,M.iron,[0,0,-.081],.203,.0025,Z,56);
  if(!race)for(let i=0;i<12;i++){
    let a=tau*i/12;
    rod(sleeve,M.iron,[.193*Math.cos(a),.193*Math.sin(a),-.179],[.206*Math.cos(a),.206*Math.sin(a),-.041],.0018,6)
    const q=group(sleeve,'Radial_guide');q.rotation.z=a;
    box(q,M.iron,[.123,0,-.108],[.08,.007,.067],.0015,[.111,0,.029]);
  }
  cyl(sleeve,M.jet,[0,0,-.072],.14,.032,Z,36);
  hoop(sleeve,M.iron,[0,0,-.141],.15,.008,Z,44);
  hoop(sleeve,M.jet,[0,0,-.135],.137,.005,Z,48);
  hoop(sleeve,M.black,[0,0,-.129],.101,.008,Z,46);
  const spike=hinge(rig,g,'Metal_cone_'+tag,[0,0,-.293],b=>[[0,0,-.26*smooth(b,.21,.992)]]);
  spun(spike,M.iron,[0,0,0],[[-.352,.082],[-.286,.092],[-.262,.084],[-.219,.092],[.175,.091]],Z,48);
  spun(spike,M.chrome,[0,0,0],[[-.58,.002],[-.569,.012],[-.538,.03],[-.495,.049],[-.444,.069],[-.356,.096],[-.254,.116],[-.225,.119],[-.211,.119],[-.185,.096]],Z,64);
  hoop(spike,M.gap,[0,0,-.199],.114,.003,Z,48);
  const pivot=sleeve.parent;
  rig.nozzles.push({parent:pivot,pt:[0,0,-.083],color:0x69a8ff,size:.539});
  // Flexible root of the swan-neck rear vanes. The aft edge is a separate gold band.
  const sail=hinge(rig,bank,'Folding_wing_'+tag,[1.746,.966,-2.37],b=>{
    const t=smooth(b,.01,.676),c=smooth(b,.213,.807);
    return [[-.09*c,-.086*c,-.02*c],[0,.011*t,-1.285*t],[1-.941*c,1-.689*c,1-.524*c]]
  });
  const foil=surf([
    [[1.927,.767,-1.37],[1.919,.852,-1.591],[1.884,.972,-1.72],[1.802,1.088,-1.899],[1.645,1.194,-2.042],[1.421,1.244,-2.195],[1.137,1.249,-2.241],[.789,1.243,-2.286],[.348,1.222,-2.32]],
    [[1.943,.808,-1.882],[1.935,.89,-1.938],[1.907,1.002,-2.011],[1.843,1.141,-2.132],[1.679,1.225,-2.25],[1.457,1.266,-2.342],[1.112,1.273,-2.389],[.732,1.256,-2.429],[.35,1.233,-2.47]],
    [[1.949,.821,-2.36],[1.93,.916,-2.362],[1.898,1.029,-2.365],[1.819,1.158,-2.367],[1.699,1.231,-2.391],[1.46,1.274,-2.469],[1.132,1.278,-2.506],[.76,1.261,-2.54],[.342,1.252,-2.575]],
    [[1.944,.812,-2.64],[1.927,.935,-2.634],[1.899,1.046,-2.637],[1.819,1.166,-2.635],[1.699,1.235,-2.629],[1.471,1.265,-2.629],[1.123,1.267,-2.637],[.762,1.259,-2.643],[.342,1.249,-2.657]]]);
  sheet(sail,M.body,47,22,foil,(u,v)=>[-.042*(1-smooth(u,.21,.61)),-.039*smooth(u,.02,.593),.001],Y,M.shade);
  const border=(u,v)=>foil(u,(.724-.034*u)*(1-v)+v);
  sheet(sail,M.gold,51,6,(u,v)=>add(border(u,v),[.003,.003,-.001]),(u,v)=>[-.029*(1-u),-.033*u,-.002],Y);
  seam(sail,M.gap,u=>border(u,0),.0036,28);
  D(sail,'six',null,1,1,X,Y,(u,v)=>add(register(foil,1,2,1.032+.294*v,-2.166-s*(.28*u+.07*v),.285,.382),[.006,.004,0]),26,27);
  // Delta-shaped fin with an open honeycomb back, raised only for boost.
  const fan=hinge(rig,bank,'Dorsal_fin_'+tag,[1.716,.889,-2.359],b=>{
   const t=smooth(b,.341,.941);
   return [[-.023*(1-t),-.052*(1-t),0],[0,0,-.28*(1-t)],[.8+.2*t,.036+.964*t,.621+.379*t]]
  });
  const fin=surf([
    [[1.912,.68,-1.047],[1.939,.779,-1.669],[1.948,.821,-2.151],[1.948,.821,-2.401],[1.943,.807,-2.638]],
    [[1.876,.94,-1.398],[1.882,.992,-1.883],[1.88,1.011,-2.208],[1.882,1.03,-2.414],[1.888,1.04,-2.667]],
    [[1.81,.984,-1.596],[1.817,1.111,-1.967],[1.827,1.189,-2.29],[1.817,1.231,-2.46],[1.822,1.28,-2.702]],
    [[1.708,1.031,-1.617],[1.719,1.189,-2.01],[1.716,1.314,-2.287],[1.716,1.418,-2.493],[1.727,1.508,-2.732]],
    [[1.662,1.044,-1.583],[1.651,1.208,-1.994],[1.642,1.346,-2.304],[1.636,1.473,-2.56],[1.635,1.551,-2.751]]]);
  const inboard=(u,v)=>{const pt=fin(u,v);return [3.251-pt[0]+.015*v,pt[1],pt[2]]};
  for(let side of [fin,inboard]){
   const dir=side===fin?1:-1;
   sheet(fan,M.body,32,21,side,[-.025*dir,-.008,0],[dir,1,0]);
   sheet(fan,M.gold,12,31,(u,v)=>add(side(.745+.255*u,v),[.0075*dir,.004,-.003*u]),[-.012*dir,-.008,.004],[dir,.34,.016]);
   seam(fan,M.gold,v=>add(side(1,v),[.004*dir,0,0]),.012,28);
  }
  const grille=(u,v)=>mix(fin(1,v),inboard(1,v),u);
  sheet(fan,M.void,16,18,grille,[0,0,.028],mul(Z,-1));
  D(fan,'screen',null,1,1,X,Y,(p,h)=>{
   let v=.052+.903*(h+.5),u=lim(.5+p/(1-.856*v));
   return add(grille(u,v),[0,0,-.005])
  },52,32);
  for(let u of [0,1])seam(fan,M.gold,v=>grille(u,v),.013);
  seam(fan,M.gold,v=>grille(v,.992),.009);
  D(fan,'six',null,1,1,X,Y,(u,v)=>add(register(fin,1,2,1.1+.292*v,-2.192-.24*u*s,.51,.478),[.005,.003,0]),22,24);
  // Flush intake lid lifts to expose the small air scoop at the front of each pod.
  const valve=hinge(rig,bank,'Intake_'+tag,[1.675,.857,-.967],b=>{
   let d=smooth(b,.092,.662);return [[0,-.09*(1-d),0],null,[.074+.926*d,.382+.618*d,.014+.986*d]]
  });
  const scoop=(u,v)=>{
   const a=u*tau,vy=Math.sin(a);
   const r=(1+.291*vy)*v;
   return [1.695+.116*r*Math.cos(a),.867+.102*v*vy,-.919-.159*v*vy]
  };
  grid(valve,M.void,48,8,scoop);
  D(valve,'screen',null,1,1,X,Y,(p,h)=>{
   const v=(h*1.83),x=.113*Math.min(Math.sqrt(1-v*v),Math.abs(p*2))*Math.sign(p)*(1+.291*v);
   return [1.693+x,.87+.102*v,-.916-.159*v];
  },24,19);
  seam(valve,M.gap,u=>scoop(u,1.018),.016,48);
  seam(valve,M.bevel,u=>add(scoop(u,.98),[0,.009,.005]),.0051,47);
  const cowl=(u,v)=>{const a=pi*u,p=scoop(u*.5,1.06),t=Math.sin(a);return mix(add(p,[.009*Math.cos(a),.015*t,.009*t]),[1.691+.164*Math.cos(a),.885+.043*t,-1.381],v)};
  sheet(valve,M.body,31,12,cowl,[0,-.026,-.011],Y);
  seam(valve,M.silk,u=>cowl(u,0),.013,32);
 });
}
export function createAlZard({merge=true,race=false}={}){
 return sampleCarBody(race,()=>assemble(merge,race));
}
function assemble(merge,race){
 const model=group(null,'Al_Zard_NP_1'),M=finish(race),D=insignia(race);
 const rig={steering:[],wheels:[],motion:[],lamps:[],nozzles:[]};
 rolling(model,M,D,rig,race);cell(model,M,D,rig);
 foresails(model,M,D,rig);darts(model,M,D,rig);
 aft(model,M,D,rig);turbines(model,M,D,rig,race);
 if(merge){
  const nodes=new Set([...rig.wheels.map(w=>w.group),...rig.steering.map(w=>w.group),...rig.motion.map(o=>o.h)]);
  for(const l of rig.lamps){l.pt=l.parent.localToWorld(V(...l.pt)).toArray();l.parent=model}
  compact(model,nodes)
 }
 function animate({distance=0,steer=0,aero=0,extension=0,headlights=false}={}){
  const b=smooth(extension),a=lim(aero);rig.boost=inward(b);
  for(const u of rig.wheels)u.group.rotation.x=distance/u.radius-.295;
  for(const u of rig.steering)u.group.rotation.y=u.sign*u.ratio*T.MathUtils.clamp(steer,-.29,.29)*(1-b);
  for(const {h,origin,fn} of rig.motion){
   const [delta,rot,scale]=fn(b,a);
   h.position.set(...add(origin,delta));if(rot)h.rotation.set(...rot);if(scale)h.scale.set(...scale);
  }
  M.jet.emissiveIntensity=.003+.068*b;
  M.lamp.emissiveIntensity=headlights?3.85:.166;
  M.glass.emissiveIntensity=headlights?1.83:.097;
 }
 animate();return {model,animate,rig,materials:M}
}
