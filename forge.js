'use strict'
const T=THREE,renderer=new T.WebGLRenderer({canvas:world,antialias:true,alpha:false}),scene=new T.Scene(),cam=new T.OrthographicCamera(-16,16,10,-10,.1,120)
cam.position.set(0,40,30);cam.lookAt(0,0,0)
scene.background=new T.Color(0x070b1b)
const {sin,cos,atan2,hypot,PI,min,max,abs}=Math,tau=PI*2
const group=(parent=scene)=>{let o=new T.Group();parent.add(o);return o}
const hall=group(),actors=group(),tiles=group(hall)
const sun=new T.DirectionalLight(0xffeed5,2.35)
sun.position.set(-7,14,6);scene.add(sun,new T.HemisphereLight(0xbfdfff,0x67375e,1.35))
const rim=new T.DirectionalLight(0x669dff,2.6);rim.position.set(4,4,-8);scene.add(rim)
function texture(type){
 let c=document.createElement('canvas');c.width=c.height=256
 let g=c.getContext('2d')
 if(type==='shade'){
 let q=g.createRadialGradient(128,128,0,128,128,128);q.addColorStop(0,'#000e');q.addColorStop(.55,'#0009');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(0,0,256,256)
 }else{
 g.fillStyle=type==='plate'?'#525e72':'#e5e9ee';g.fillRect(0,0,256,256)
 for(let i=0;i<7000;i++){g.fillStyle=i%2?'#ffffff13':'#00000019';g.fillRect(Math.random()*256,Math.random()*256,Math.random()*9,1.5)}
 if(type==='plate'){
 g.strokeStyle='#283748';g.lineWidth=4;g.strokeRect(4,4,248,248)
 for(let i=0;i<4;i++){g.translate(256,0);g.rotate(PI/2);g.fillStyle='#182438';g.fillRect(14,14,8,8);g.fillRect(88,4,80,7);g.fillStyle='#9eb1c5';g.fillRect(90,12,76,2);g.beginPath();g.moveTo(0,54);g.lineTo(54,0);g.stroke()}
 }}
 let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map
}
const brushed=texture('metal'),metal=(color,map=brushed)=>new T.MeshStandardMaterial({color,map,metalness:.29,roughness:.52,flatShading:true}),lit=color=>new T.MeshBasicMaterial({color})
const dark=metal(0x313b53),iron=metal(0x8899b4),ivory=metal(0xf8ffff),bronze=metal(0xd78038),ruby=metal(0xc63054),floorMat=metal(0xb2c4db,texture('plate')),ice=lit(0x49fff0),gold=lit(0xffbe50),rose=lit(0xff3052),trim=lit(0x61cfff),shade=new T.MeshBasicMaterial({map:texture('shade'),transparent:true,depthWrite:false})
const cube=new T.BoxGeometry(),gem=new T.IcosahedronGeometry(1,0),cap=new T.CylinderGeometry(.77,1,1,8),pipe=new T.CylinderGeometry(1,1,1,12),hoop=new T.TorusGeometry(1,.037,6,48),plane=new T.PlaneGeometry()
function part(parent,geo,m,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0){
 let o=new T.Mesh(geo,m);parent.add(o);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);return o
}
const box=(a,m,...v)=>part(a,cube,m,...v),shadow=(a,w)=>part(a,plane,shade,.14,.045,.19,w,w,1,-PI/2)
const deck=new T.InstancedMesh(cube,floorMat,140);tiles.add(deck)
for(let i=0;i<140;i++)deck.setMatrixAt(i,new T.Matrix4().makeScale(1.99,.31,1.99).setPosition(i%14*2-13,-.16,Math.floor(i/14)*2-9))
const openings=[]
for(let s of [-1,1]){
 for(let i=-7;i<=7;i++){
 let x=i*2,z=s*10.48
 box(hall,dark,x,.05,z,1.92,.6,.85);box(hall,iron,x,.4,z,1.86,.14,.68);box(hall,trim,x,.49,z,1.45,.04,.065)
 for(let f of [-1,1])box(hall,dark,x+f*.81,.5,z,.11,.15,.72)
 }
 for(let i=-4;i<=4;i++){
 let x=s*14.6,z=i*2.18,h=i%3===0?2.2:.8
 box(hall,dark,x,.1,z,1.18,1.6,2.13);box(hall,iron,x,h/2,z,.96,h,1.84)
 box(hall,dark,x,h,z,.75,.13,1.56);box(hall,trim,x,h+.1,z,.16,.08,1.19)
 box(hall,trim,x-s*.62,.8,z,.06,.14,1.7)
 }
 for(let i of [-1,1])for(let j=0;j<5;j++)box(hall,bronze,s*(11.5+j*.34),.015,i*9.38,.16,.025,.64,0,.42)
}
const dock=group(hall),kiln=group(hall),altar=group(hall)
for(let r of [3.7,4,8.9])part(dock,hoop,dark,0,.014,0,r,r,.2,PI/2)
const embers=lit(0xff6826),dim=lit(0x894526),vein=lit(0x6742a3)
for(let s of [-1,1]){
 for(let x of [-9,-6,6,9]){
 box(kiln,dark,x,.01,s*5,1.3,.03,8.4)
 box(kiln,dim,x,.035,s*5,1,.02,8)
 for(let j=0;j<13;j++)box(kiln,iron,x,.06,s*(1.3+j*.61),1.1,.045,.39,0,.16*s)
 for(let u of [-1,1])box(kiln,bronze,x+u*.57,.06,s*5,.1,.07,8.3)
 }
 for(let z of [-7,-3,1,5,9]){
 part(kiln,pipe,dark,s*14.26,.78,z,.84,1.66,.84)
 part(kiln,pipe,embers,s*14.26,1.63,z,.62,.08,.62)
 part(kiln,cap,dark,s*14.26,1.75,z,.47,.24,.47)
 }
 for(let z of [-6,6])for(let i=0;i<3;i++){
 let x=s*(11+i*.8)
 part(altar,cap,dark,x+s*2.2,.62,z,.5,1.4,.5)
 part(altar,gem,vein,x+s*2.2,1.75,z,.38,1.2,.38)
 }
}
for(let r of [1.8,5.7,6,8.9])part(altar,hoop,vein,0,.025,0,r,r,.26,PI/2)
for(let i=0;i<16;i++){
 let a=i*PI/8
 box(altar,dark,sin(a)*7.48,.023,cos(a)*7.48,.55,.04,2.66,0,a)
 box(altar,vein,sin(a)*7.48,.049,cos(a)*7.48,.09,.03,2.24,0,a)
 part(altar,gem,bronze,sin(a)*6.4,.055,cos(a)*6.4,.23,.06,.38,0,a)
}
function decorate(i){[dock,kiln,altar].forEach((o,j)=>o.visible=i===j)}
for(let i=0;i<48;i++)box(hall,i%4?iron:trim,4.3*sin(i*PI/24),.025,4.3*cos(i*PI/24),.055,.025,i%4?.17:.4,0,i*PI/24)
const banks=[]
for(let x of [-10,10]){let l=new T.PointLight(0x008aff,55,12);l.position.set(x,3,-6);scene.add(l);banks.push(l)}
function model(type){
 let root=group(actors),a=group(root);root.body=a
 shadow(root,type==='boss'?5:type==='hero'?2.4:2.8)
 if(type==='hero'){
 root.legs=[]
 for(let s of [-1,1]){
 let leg=group(a);root.legs.push(leg);leg.position.set(.23*s,.78,0)
 box(leg,dark,0,-.32,0,.32,.71,.34);box(leg,ivory,0,-.47,.14,.34,.34,.3,.14)
 box(leg,iron,0,-.66,.14,.37,.2,.54)
 part(a,gem,ivory,.52*s,1.28,0,.37,.37,.43)
 box(a,dark,.57*s,1,.19,.32,.56,.33,-.6);box(a,ice,.58*s,1.07,.43,.25,.09,.16)
 box(a,iron,.34*s,1.39,-.33,.21,.76,.3,-.4);box(a,ice,.34*s,1.73,-.47,.13,.1,.22)
 }
 part(a,cap,iron,0,1,0,.52,.85,.43,PI)
 part(a,gem,ivory,0,1.26,.19,.54,.47,.4)
 part(a,gem,ice,0,1.31,.52,.15)
 part(a,gem,dark,0,1.8,0,.43,.47,.46)
 box(a,ivory,0,2,-.06,.56,.26,.55,-.18)
 box(a,ice,0,1.84,.36,.57,.14,.13)
 box(a,ice,0,2.14,0,.1,.04,.57)
 }else if(type==='boss'){
 let crown=group(a);root.crown=crown;crown.position.y=1.9
 for(let i=0;i<12;i++){
 let f=group(crown);f.rotation.y=i*PI/6
 part(f,gem,i%2?bronze:ivory,0,.3,2,.51,.51,i%2?1.45:1.03,-.44)
 box(f,rose,0,.79,2.05,.1,.1,1.68,-.44)
 }
 part(a,pipe,dark,0,1.55,0,1.45,1.12,1.45)
 for(let y of [1.18,1.72,2.11])part(a,hoop,gold,0,y,0,1.48,1.48,1.48,PI/2)
 part(a,cap,bronze,0,2.34,0,1.4,.54,1.4)
 part(a,gem,dark,0,2.62,0,1.14,.69,1.14)
 part(a,gem,gold,0,3,0,.72,.68,.72)
 part(a,gem,ruby,0,3.48,.23,.34,.31,.34)
 for(let s of [-1,1]){
 part(a,gem,ruby,s*1.68,1.48,.95,.7,.82,1.14)
 part(a,cap,bronze,s*1.97,1,1.89,.49,1.69,.49,PI/2)
 part(a,pipe,rose,s*1.97,1,2.77,.31,.15,.31,PI/2)
 }
 }else if(type==='hound'){
 part(a,gem,ruby,0,.78,0,.69,.66,1.14)
 for(let s of [-1,1]){
 for(let z of [-.55,.38]){box(a,iron,s*.69,.68,z,.85,.23,.29,0,.34*s,.55*s);part(a,cap,dark,s*1.05,.49,z+.2,.19,1.2,.18,.63,0,.29*s)}
 part(a,gem,bronze,s*.39,.92,.99,.22,.19,.73,-.19,s*.29)
 }
 part(a,gem,dark,0,1.12,.32,.55,.43,.72);box(a,rose,0,1.42,.56,.63,.1,.24)
 }else{
 part(a,gem,dark,0,1,0,.93,.91,.93)
 part(a,cap,bronze,0,1.49,0,.75,.47,.75)
 part(a,gem,gold,0,1.75,0,.42)
 for(let s of [-1,1]){
 box(a,iron,s*.82,1.27,0,.36,.5,1.61,0,-s*.33)
 box(a,rose,s*.82,1.55,0,.13,.1,1.33,0,-s*.33)
 }
 part(a,pipe,ruby,0,1,.73,.44,.92,.44,PI/2)
 part(a,pipe,gold,0,1,1.21,.28,.1,.28,PI/2)
 }
 return root
}

// Retract wall panels at connected thresholds.
for(let panel of hall.children){
 let {x,z}=panel.position
 if(abs(z)>10&&abs(x)<2.95)openings.push([panel,z<0?0:2])
 else if(abs(x)>13.8&&abs(z)<1.2)openings.push([panel,x>0?1:3])
}
