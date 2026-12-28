'use strict'
const g=hud.getContext('2d'),C='#5fffea',Y='#ffcd65',R='#ff4964',B='#61bbff',V='#ce8aff',W='#eaf5ff',D='#080e20',keys={}
const cards=[
['Visszhang','Kitérés után az érkezésnél is marad egy tükör.'],
['Villámív','A találat átugrik egy másik ellenfélre. Egyetlen célon másodszor csap be.'],
['Kettős prizma','A tükör két célra osztja a lövést. Ha csak egy maradt, mindkét szilánk őt keresi.'],
['Túláram','Minden visszaverés feltölti az összes cellát és azonnal újra kitérhetsz.'],
['Napkitörés','A találat 5 méteres körben sebez. A közeli visszalövés duplán üt.'],
['Időburok','A közeledő gömbök négy méteren belül lelassulnak.'],
['Rásegítő','35%-kal gyorsabban mozogsz.'],['Kondenzátor','Egy további kitérés és 30%-kal rövidebb töltési idő.'],['Páncélkeret','A maximum 2-ről 4-re nő. A két új hely üres. Javítócsomaggal töltheted fel.']]
const names=['KIKÖTŐ','KOHÓ','A NAPFALÓ'],tones=[0x42dfff,0xff6934,0xb86aff]
let mode='title',p,en,balls,mir,mines,wall,fx,offers,sel,build,room,age,elapsed,seed,state,stats,aim=-PI/2,dx=0,dz=0,mouse,old=[],stick=0,paused=false,notice='',timer=0
const has=i=>build.includes(i),rng=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),dir=(a,b)=>atan2(b.z-a.z,b.x-a.x),pt=(a,r,v)=>({x:a.x+r*cos(v),z:a.z+r*sin(v)})
function clamp(q){q.x=max(-13.3,min(13.3,q.x));q.z=max(-9.2,min(9.2,q.z))}
let rooms,here,atlas=false,foot=0,gates=[],pillars=[],prize
const dirs=[[0,-1],[1,0],[0,1],[-1,0]],icons={start:'S',fight:'⚔',boss:'☠'}
const titles={gun:'Lövész',fan:'Szóró',hound:'Rohamozó',guard:'Pajzsos',zone:'Aknász',boss:'Napfaló'}
let prep=0,lesson=0
let clears,milestones,med
const maxHP=()=>has(8)?4:2,maxDash=()=>has(7)?3:2,pace=()=>has(6)?7.182:5.32
function spawnMed(){
 if(!here.med||med)return
 med=group(actors);med.position.set(2.9,0,0)
 part(med,pipe,dark,0,.3,0,.78,.5,.78)
 box(med,ice,0,.65,0,1.1,.16,.32);box(med,ice,0,.66,0,.32,.16,1.1)
}
function generate(n){
 state=n
 let solos=[['fan'],['hound']],pairs=[['guard','hound'],['zone','fan']]
 if(rng()<.5)solos.reverse()
 if(rng()<.5)pairs.reverse()
 let teams=[[],['gun'],solos[0],pairs[0],rng()<.5?['gun','zone','hound']:['guard','fan','zone'],['boss'],solos[1],pairs[1]]
 let all=teams.map((team,i)=>({i,team,type:i===0?'start':i===5?'boss':'fight',depth:[0,1,2,4,6,7,2,4][i],
 seen:false,clear:i===0,spark:false,theme:i===5?2:Math.floor(rng()*2),pattern:Math.floor(rng()*5),tint:Math.floor(rng()*4)}))
 // Place a spine and two side rooms. Reject cells touching any non-parent.
 let parents=[-1,0,1,2,3,4,1,2+Math.floor(rng()*2)]
 all[0].x=all[0].y=0
 function place(i){
 if(i===all.length)return true
 let q=all[i],a=all[parents[i]],order=i===1?[1]:[0,1,2,3]
 for(let j=order.length-1;j>0;j--){let k=Math.floor(rng()*(j+1));[order[j],order[k]]=[order[k],order[j]]}
 for(let k of order){
 q.x=a.x+dirs[k][0];q.y=a.y+dirs[k][1]
 if(all.slice(0,i).some(v=>v!==a&&abs(q.x-v.x)+abs(q.y-v.y)<=1))continue
 if(place(i+1))return true
 }
 return false
 }
 if(!place(1))throw Error('Elrendezés')
 for(let q of all)q.links=dirs.map(([x,y])=>all.find(v=>v.x===q.x+x&&v.y===q.y+y)||null)
 return all
}
function arrival(from){
 let [x,y]=dirs[from]||[0,0]
 return {x:-x*11.6,z:-y*7.6}
}
function spawnSpark(){
 if(!here.spark||prize)return
 prize=group(actors);part(prize,pipe,dark,0,.27,0,1.5,.52,1.5)
 part(prize,hoop,gold,0,.6,0,1.3,1.3,1.3,PI/2)
 part(prize,gem,gold,0,1.56,0,.74,1.12,.74)
 for(let k=0;k<8;k++)part(prize,gem,ice,cos(k*PI/4),1.3+.4*sin(k*3),sin(k*PI/4),.08,.24,.08)
}
function start(n=Math.floor(Math.random()*4294967296)){
 seed=n;rooms=generate(n);clears=0;let pool=[1,2,3,4];milestones=[pool.splice(Math.floor(rng()*4),1)[0],pool[Math.floor(rng()*3)]];atlas=false;build=[];elapsed=0;stats={kills:0,dashes:0,returns:0,counters:0,cross:0,collisions:0};paused=false;lesson=0;p={hp:2,energy:2};enter(rooms[0]);sound('open')
}
function architecture(){
 gates=[];pillars=[];prize=null
 for(let [panel,k] of openings)panel.visible=!here.links[k]
 here.links.forEach((dest,i)=>{
 if(!dest)return
 let [x,z]=dirs[i],o=group(actors);o.position.set(x*13.78,0,z*9.72);o.rotation.y=-i*PI/2
 box(o,dark,0,-.13,0,4.6,.25,2.4)
 for(let s of [-1,1]){
 box(o,iron,s*2,1,0,.53,2.1,1.18)
 box(o,bronze,s*2,2.1,0,.71,.28,1.28)
 }
 let bar=group(o),lights=group(o)
 box(bar,ruby,0,1.14,0,3.6,1.46,.4)
 for(let j=-3;j<=3;j++)box(bar,rose,j*.48,1.23,.23,.13,1.19,.07,0,0,.22)
 for(let s of [-1,1])box(lights,ice,s*1.91,1.28,.62,.16,1.66,.14)
 for(let k=0;k<3;k++)for(let s of [-1,1])box(lights,ice,s*.35,.08,1.37+k*.46,.85,.08,.12,0,-s*.52)
 gates.push({bar,lights,i,x,z,dest})
 })
 if(here.type==='fight'&&here.depth>=4){
 let layout=[[[6,4],[-6,-4]],[[7,-3],[-7,-3]],[[5,5],[-5,5],[5,-5],[-5,-5]],[[9,4],[-8,-5]],[[6,-4],[-6,4]]][here.pattern]
 for(let [x,z] of layout){
 let o=group(actors);o.position.set(x,0,z);shadow(o,3.6)
 part(o,pipe,dark,0,.42,0,1.15,.84,1.15)
 part(o,cap,iron,0,.96,0,1.1,.46,1.1)
 part(o,pipe,trim,0,1.22,0,.79,.09,.79)
 part(o,cap,dark,0,1.36,0,.69,.26,.69)
 pillars.push({x,z})
 }
 }
 med=null;spawnMed();spawnSpark()
}
function enter(q,from=-1){
 here=q;q.seen=true;room=q.theme;decorate(room);actors.clear();mode='fight';age=0;balls=[];mir=[];mines=[];wall=null;fx=[];en=[];timer=0
 
 prep=q.clear?0:q.team.length?2:0;p={block:0,recover:0,...arrival(from),hp:p.hp,energy:p.energy,cd:0,inv:.65,node:model('hero')}
 architecture()
 let tint=q.type==='boss'?tones[2]:[0x42dfff,0xff6934,0x49ffd0,0xf65da0][q.tint]
 trim.color.set(tint);banks.forEach(l=>l.color.set(tint))
 floorMat.color.set([0x98b4cf,0xd3a694,0xb3a4d0][room])
 if(q.clear)return
 q.team.forEach((type,i)=>{
 let x=(q.pattern%2?-1:1)*[7,-7,0][i],z=[-4,-3,4][i],hp=type==='boss'?18:type==='hound'?2:3
 if(type==='boss')x=0
 let node=model(type)
 if(type==='guard')part(node.body,hoop,ice,0,1.2,0,1.25,1.25,1.25,PI/2)
 if(type==='fan')for(let k of [-1,1])box(node.body,bronze,k*.62,1,1,.32,.38,1.4,0,k*.42)
 if(type==='zone')part(node.body,gem,rose,0,2.1,0,.44,.92,.44)
 en.push({type,x,z,home:x,row:z,a:0,hp,max:hp,node,open:0,wait:1.15+i*.82,wave:0,flash:0,phase:rng()*tau})
 })
 sound('lock')
}
function walk(dt){
 if(med&&p.hp<maxHP()&&hypot(p.x-2.9,p.z)<1.1){here.med=false;actors.remove(med);med=null;p.hp++;effect(p,C,1.3);sound('loot')}
 for(let o of pillars)if(dist(p,o)<1.62)Object.assign(p,pt(o,1.62,dir(o,p)))
 if((dx||dz)&&(foot-=dt)<=0){foot=.3;sound('step')}
 
 if(here.clear&&age>.32)for(let {x,z,dest,i} of gates){
 if(x*p.x+z*p.z>=(x?13.25:9.15)&&abs(z*p.x+x*p.z)<1.86&&dx*x+dz*z>.12){
 sound('door');enter(dest,i);return true
 }}
}
function reward(){
 if(!prize||!here.spark||hypot(p.x,p.z)>2.35||paused||atlas||mode!=='fight')return
 let pool=cards.map((_,i)=>i).filter(i=>!has(i))
 offers=Array.from({length:3},()=>pool.splice(Math.floor(rng()*pool.length),1)[0]);sel=0;mode='choice';sound('loot')
}
function take(i){
 if(mode!=='choice'||!here.spark||!prize)return
 build.push(offers[i]);here.spark=false;actors.remove(prize);prize=null;mode='fight';sound('loot')
}
function toggleMap(){if(mode==='fight'&&!paused){atlas=!atlas;sound('map')}}
start();mode='title'
function target(q=p,a=aim){
 let best=null,value=.80
 for(let e of en)if(e.hp>0){let score=cos(dir(q,e)-a)-.003*dist(q,e);if(score>value){best=e;value=score}}
 return best
}
function effect(q,color,r=.8,end=null){fx.push({x:q.x,z:q.z,color,r,end,l:.38})}
function dash(){
 if(atlas){atlas=false;return}
 if(paused){paused=false;return}
 if(mode==='choice')return
 if(mode!=='fight'){start();return}
 if(p.cd>0||p.energy<1||p.block>0)return
 lesson|=1
 let goal=target(),v=hypot(dx,dz)>.1?atan2(dz,dx):aim+PI/2
 if(!dx&&!dz&&(abs(pt(p,3,v).x)>13||abs(pt(p,3,v).z)>9))v+=PI
 function drop(){mir.push({x:p.x,z:p.z,goal,a:aim,l:.83})}
 sound('dash');sound('glass');drop();let to=pt(p,3.05,v);clamp(to);effect(p,C,1,to);Object.assign(p,to)
 if(has(0))drop()
 p.cd=.31;p.inv=.26;p.energy--;stats.dashes++
}
function nav(d){if(mode==='choice')sel=(sel+d+3)%3}
function pause(){if(mode==='fight'&&!atlas)paused=!paused}
onkeydown=e=>{
 keys[e.code]=1;if(e.code==='Tab')e.preventDefault();if(e.repeat)return
 if(e.code==='Tab'){e.preventDefault();toggleMap()}
 if(e.code==='KeyE')parry()
 if(e.code==='KeyF')reward()
 if(e.code==='KeyM')volume(0)
 if(e.code==='Minus')volume(-.1)
 if(e.code==='Equal')volume(.1)
 if(e.code==='Escape')pause()
 if(e.code==='KeyR')start()
 if(mode==='choice'){
 if(['ArrowLeft','KeyA'].includes(e.code))nav(-1)
 if(['ArrowRight','KeyD'].includes(e.code))nav(1)
 if(/^Digit[123]$/.test(e.code))take(+e.code.at(-1)-1)
 if(['Enter','Space'].includes(e.code))take(sel)
 }else if(['Enter','Space'].includes(e.code))dash()
}
onkeyup=e=>keys[e.code]=0
onblur=()=>{if(mode==='fight'&&!atlas)paused=true;for(let k in keys)keys[k]=0}
function pointer(e){
 let r=hud.getBoundingClientRect(),x=(e.clientX-r.left)*1280/r.width,y=(e.clientY-r.top)*800/r.height
 mouse={x:(x-640)/40,z:(y-400+24)/32};aim=dir(p,mouse)
 if(mode==='choice'&&y>260&&y<528&&x>110&&x<1170){sel=Math.floor((x-110)/354);return true}
}
hud.onmousemove=pointer;hud.oncontextmenu=e=>e.preventDefault()
hud.onmousedown=e=>{if(e.button===2){pointer(e);parry();return}if(mode==="fight"&&ac?.state==="suspended"){wake();return}wake();let over=pointer(e);if(mode==='choice'){if(over)take(sel)}else dash()}
function input(){
 let j=Array.from(navigator.getGamepads?.()||[]).find(Boolean),a=j?.axes||[],down=i=>!!j?.buttons[i]?.pressed,edge=i=>down(i)&&!old[i]
 dx=(keys.KeyD||0)-(keys.KeyA||0);dz=(keys.KeyS||0)-(keys.KeyW||0)
 if(hypot(a[0],a[1])>.2){dx=a[0];dz=a[1]}
 if(hypot(a[2],a[3])>.3){aim=atan2(a[3],a[2]);mouse=null}
 if(edge(5)||edge(0)||edge(4)||edge(7))wake()
 if(edge(7))parry()
 if(edge(4))toggleMap()
 if(edge(2))volume(0)
 if(edge(12))volume(.1);if(edge(13))volume(-.1)
 if(edge(9))pause()
 let tilt=abs(a[0])>.65?Math.sign(a[0]):0
 if(mode==='choice'){
 if(tilt&&!stick)nav(tilt)
 if(edge(14))nav(-1);if(edge(15))nav(1)
 if(edge(0))take(sel)
 }else if(edge(0)&&mode==='fight')reward()
 else if(edge(5)||edge(0)&&mode!=='fight')dash()
 stick=tilt;old=Array.from({length:16},(_,i)=>down(i))
}
function hurt(){if(p.inv>0)return;sound("hurt");p.inv=1.25;effect(p,R,2);if(--p.hp===0){mode='loss';sound('death')}}
function damage(e,pierce=false){
 if(e.hp<=0)return
 if(shielded(e)&&!pierce){effect(e,V);return}
 sound("hit");e.flash=.18;effect(e,Y,1.3)
 e.hp--;if(e.type==="boss"&&(e.hp===6||e.hp===12)){e.open=0;e.wait=1.25;e.wave=0;effect(e,V,4)}
 if(e.hp===0){sound("death");stats.kills++;actors.remove(e.node);effect(e,R,3)}
}
function impact(s,e){
 damage(e,s.counter&&e.type==="guard");if(s.counter)damage(e,s.counter&&e.type==="guard")
 if(has(1)){
 let other=en.find(v=>v!==e&&v.hp>0)||e
 effect(e,C,1,other);damage(other)
 }
 if(has(4)){
 effect(e,Y,5)
 for(let v of en)if(v!==e&&dist(v,e)<5||v===e&&s.close)damage(v)
 }
}
function bounce(s,m){
 s.counter=!!m.counter;if(s.counter)stats.counters++
 let e=m.goal?.hp>0?m.goal:target(m,m.a)
 s.back=true;s.goal=e;s.a=m.a;s.speed=23;s.life=2;s.close=e&&dist(m,e)<5;sound("return");stats.returns++
 effect(s,C,1.6)
 if(has(2)&&e)balls.push({...s,goal:en.find(v=>v!==e&&v.hp>0)||e,x:s.x+.33,speed:17})
 if(has(3)){p.cd=0;p.energy=maxDash()}else if(m.l>.61)p.energy=min(maxDash(),p.energy+1)
}
function parry(){
 if(paused||atlas||mode!=='fight'||p.recover>0||p.cd>0)return
 p.block=.265;p.recover=1.02;lesson|=2;sound('parry');effect(p,Y,1.45)
}
function phase(e){return e.hp>12?1:e.hp>6?2:3}
function shielded(e){return (e.type==='guard'||e.type==='boss')&&e.open<=0}
function spread(e){
 if(e.type==='fan')return [-.56,-.28,0,.28,.56]
 if(e.type==='boss')return phase(e)===3?[-.66,-.33,0,.33,.66]:[-.41,0,.41]
 return [0]
}
function enemy(e,dt){
 if(e.hp<=0)return
 e.flash-=dt;e.wait-=dt;e.open-=dt
 let boss=e.type==='boss',dog=e.type==='hound',guard=e.type==='guard',zone=e.type==='zone'
 if(boss){e.x=8*sin((age-2)*.55);e.z=-4+1.65*sin((age-2)*1.1)}
 else if(dog){
 if(e.rush>0){
 e.rush-=dt;Object.assign(e,pt(e,15*dt,e.a));clamp(e)
 let rival=en.find(v=>v!==e&&v.hp>0&&dist(v,e)<1.6)
 if(rival){e.rush=0;damage(rival,true);damage(e,true);stats.collisions++;sound('crash')}
 else if(dist(p,e)<1.36){
 if(p.block>0){damage(e,true);damage(e,true);stats.counters++;sound('crash')}
 else hurt()
 e.rush=0
 }
 }else if(e.wait>.85&&dist(e,p)>4)Object.assign(e,pt(e,2.6*dt,dir(e,p)))
 }else if(!guard&&e.wait>.55){
 e.x=e.home+(zone?1.25:2.7)*sin(age+e.phase)*min(1,age-2);e.z=e.row+1.2*cos(age*.82+e.phase)*min(1,age-2)
 }
 if(e.wait>(dog?.52:.24)&&!(e.rush>0))e.a=dir(e,p)
 if(boss&&e.wait<.85&&!e.warned){sound('boss');e.warned=true}
 if(e.wait<=0){
 e.warned=false;sound(dog?'rush':'shot')
 let k=e.wave%3,h=phase(e)
 if(boss&&((h===2&&k!==2)||(h===3&&k!==1)))wall={z:-10,gap:p.x<0?5:-5,l:1.22}
 if(zone||boss&&(h===3||k===2)){
 sound('mine')
 for(let x of zone?[-5,0,5]:[0])mines.push({x:p.x+x,z:p.z,l:1.46})
 }
 if(dog)e.rush=.47
 if(guard||boss)e.open=guard?2.85:h===1?2.7:h===2?2.25:1.95
 for(let off of spread(e))balls.push({x:e.x,z:e.z,a:e.a+off,speed:dog?6:guard?10:boss?11:9,life:5,source:e})
 if(guard||boss&&h===3)balls.push({x:e.x,z:e.z,a:e.a,speed:6.1,life:5,source:e})
 e.wait=dog?3.25:boss?3.1:guard?3.7:zone?3.4:2.72;e.wave++
 }
}
function step(dt){
 if(atlas||paused||mode!=='fight')return
 elapsed+=dt;age+=dt;timer-=dt;p.energy=min(maxDash(),p.energy+dt/(has(7)?1.029:1.47));p.cd-=dt;p.inv-=dt
 p.block-=dt;p.recover-=dt
 let speed=(p.block>0?0:pace())*dt/max(1,hypot(dx,dz));p.x+=dx*speed;p.z+=dz*speed;clamp(p);if(walk(dt))return
 if(mouse)aim=dir(p,mouse)
 if(prep>0)prep-=dt;else for(let e of en)enemy(e,dt)
 if(wall){
 wall.l-=dt;if(wall.l<0)wall.z+=dt*9
 if(wall.z>=p.z&&!wall.done){wall.done=true;if(abs(wall.gap-p.x)>3.15)hurt()}
 if(wall.z>10)wall=null
 }
 for(let h of mines)if((h.l-=dt)<=0){effect(h,R,3.1);if(dist(h,p)<3.1)hurt()}
 mines=mines.filter(h=>h.l>0)
 mir=mir.filter(m=>(m.l-=dt)>0);fx=fx.filter(f=>(f.l-=dt)>0)
 for(let s of balls){
 s.life-=dt
 if(s.goal?.hp>0)s.a=dir(s,s.goal)
 let slow=has(5)&&!s.back&&dist(s,p)<4
 Object.assign(s,pt(s,s.speed*dt*(slow?.52:1),s.a))
 if(s.back){
 let e=en.find(v=>v.hp>0&&dist(v,s)<(v.type==='boss'?1.65:1))
 if(e){impact(s,e);s.life=0}
 }else{
 let m=mir.find(m=>dist(m,s)<1.75)
 let victim=en.find(v=>v.hp>0&&v!==s.source&&dist(s,v)<.95)
 if(p.block>0&&dist(p,s)<1.54)bounce(s,{goal:target(),a:aim,counter:true,l:0})
 else if(m)bounce(s,m)
 else if(victim){damage(victim,true);s.life=0;stats.cross++;sound('crash')}
 else if(dist(p,s)<.68){s.life=0;hurt()}
 }
 }
 balls=balls.filter(s=>s.life>0&&abs(s.x)<15&&abs(s.z)<11)
 en=en.filter(e=>e.hp>0)
 if(!en.length&&mode==='fight'&&!here.clear){
 here.clear=true;balls=[];mines=[];wall=null;mir=[]
 if(room===2){mode='win';sound('win')}
 else{sound('open');timer=2.2;if(rng()<.19){here.med=true;spawnMed()}if(milestones.includes(++clears)){here.spark=true;spawnSpark();sound('loot');effect({x:0,z:0},Y,3)}for(let d of gates)effect({x:d.x*13,z:d.z*9},C,2)}
 }
}
const X=q=>640+40*q.x,Z=q=>400+32*q.z
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function text(s,x,y,size=16,col=W,align='center'){g.fillStyle=col;g.font='bold '+size+'px Segoe UI, sans-serif';g.textAlign=align;g.fillText(s,x,y)}
function ring(q,r,col,w=2,height=0){
 g.beginPath();g.ellipse(X(q),Z(q)-height,r*40,r*32,0,0,tau)
 g.strokeStyle=g.fillStyle=col;g.lineWidth=w;w?g.stroke():g.fill()
}
function line(a,b,c,w=2,h=0){
 g.beginPath();g.moveTo(X(a),Z(a)-h);g.lineTo(X(b),Z(b)-h);g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function drawMap(small=false){
 let visible=rooms.filter(q=>q.seen||q.links.some(v=>v?.seen))
 let xx=visible.map(q=>q.x),yy=visible.map(q=>q.y)
 let w=max(...xx)-min(...xx)+1,h=max(...yy)-min(...yy)+1
 let pitch=small?min(27,178/w,127/h):min(138,980/w,480/h)
 let size=Math.floor(pitch*.75),cx=small?(p.x>8&&p.z<-3?118:1166):640,cy=small?147:381
 const pos=q=>[cx+(q.x-(min(...xx)+max(...xx))/2)*pitch,cy+(q.y-(min(...yy)+max(...yy))/2)*pitch]
 if(small)rect(cx-w*pitch/2-6,cy-h*pitch/2-6,w*pitch+12,h*pitch+12,'#060b1ce6')
 else{
 rect(0,0,1280,800,'#030718f7')
 text('SZINTTÉRKÉP    /    '+seed,640,80,26,C)
 text('ÉSZAK   ↑',640,118,14,W)
 }
 for(let q of visible){
 let [x,y]=pos(q)
 for(let v of q.links)if(v&&visible.includes(v)){
 let [a,b]=pos(v)
 g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=q.seen&&v.seen?C:'#687c9b';g.lineWidth=small?3:7;g.stroke()
 }}
 for(let q of visible){
 let [x,y]=pos(q),color=q===here?C:q.clear?'#a2dbc9':'#8395b1'
 let left=x-size/2,top=y-size/2,d=small?1.5:3
 rect(left,top,size,size,color);rect(left+d,top+d,size-2*d,size-2*d,q===here?'#116369':q.clear?'#172a3d':D)
 let glyph=q.type==='boss'?'☠':q.type==='start'?'S':q.clear?'✓':q.seen?'⚔':'?'
 text(glyph,x,y+(small?4:0),small?min(14,size*.75):size*.34,q.type==='boss'?R:W)
 if(!small)text(q===here?'ITT VAGY':q.type==='boss'?'NAPFALÓ':q.type==='start'?'ZSILIP':q.clear?'TISZTA':'ŐRSÉG',x,y+size*.28,min(13,size*.145),color)
 if(q.med)text('+',x-size*.42,y-size*.24,small?13:22,C)
 if(q.spark)text('◆',x+size*.41,y-size*.24,small?12:22,Y)
 }
 if(!small){
 text('S   Zsilip     ?   Őrség     ✓   Tiszta     ◆   Szikra     +   Javítás     ☠   Napfaló',640,674,18)
 text('L1 / Tab    Bezárás      •      A türkiz keretben vagy. A vonalak az átjárókat mutatják.',640,725,16,C)
 }
}
function gateLabels(){
 for(let {x,z,i,dest} of gates){
 let a=640+x*531,b=406+z*302
 let color=!here.clear?R:dest.type==='boss'?R:C
 rect(a-35,b-18,70,33,D)

 text((!here.clear?'×':['↑','→','↓','←'][i])+' '+(dest.clear?'✓':icons[dest.type]),a,b+6,20,color)
 }
 if(med)text(p.hp===maxHP()?'TELE':'+1',756,357,15,C)
 if(prize)text('◆   FEJLŐDÉSI SZIKRA',640,460,18,Y)
}
function render(){
 for(let d of gates){d.bar.visible=!here.clear;d.lights.visible=here.clear}
 if(prize){prize.rotation.y=age*1.8;prize.position.y=.14+.14*sin(age*3)}
 for(let q of [p,...en]){
 let n=q.node;n.visible=q===p||prep<=0;n.position.set(q.x,0,q.z);n.rotation.y=PI/2-(q===p?aim:dir(q,p))
 n.body.position.y=q===p?0:q.type==='hound'?.07*sin(age*14):.17*sin(age*3)
 if(n.crown)n.crown.rotation.y=age*.65
 if(n.legs)n.legs.forEach((v,i)=>v.rotation.x=(dx||dz)?.57*sin(age*17+i*PI):0)
 n.body.scale.setScalar(q.flash>0?1.09:1)
 }
 renderer.render(scene,cam)
 g.clearRect(0,0,1280,800)
 if(wall){
 let x=640+wall.gap*40,y=Z(wall)
 rect(x-126,80,252,640,'#50ffcd19')
 for(let k of [x-126,x+126])rect(k,80,2,640,C)
 for(let [left,w] of [[80,x-206],[x+126,1074-x]]){
 rect(left,y,w,9,V);rect(left,y-22,w,22,'#bc69ff44')
 }
 text('▼   ÁTJÁRÓ   ▼',x,y+23,17,C)
 }
 for(let h of mines){ring(h,3.1,'#ff315132',0);ring(h,3.1,R,3);ring(h,h.l*2,R,4)}
 for(let e of en){
 if(prep>0){ring(e,1.1+prep*.48,Y,3);text(titles[e.type],X(e),Z(e),17,Y);continue}
 if(shielded(e))ring(e,e.type==='boss'?2.5:1.45,V,5)
 if(e.type==='boss'&&e.wait<.85){
 let h=phase(e),k=e.wave%3
 let warn=(h===2&&k!==2||h===3&&k!==1?'HULLÁM   ':'')+(h===3||k===2?'AKNA   ':'')+'SORTŰZ'
 rect(475,73,330,30,D);text(warn,640,94,16,Y)
 }
 if(e.wait<.78){
 g.setLineDash([10,7]);for(let off of spread(e))line(e,pt(e,32,e.a+off),e.type==='hound'?Y:B,2,21);g.setLineDash([])
 ring(e,1+e.wait,R,3)
 }
 if(e.type!=='boss'){
 let x=X(e)-29,y=Z(e)-70;text(titles[e.type],x+29,y-7,14,W);rect(x-2,y-2,62,9,D);rect(x,y,58*e.hp/e.max,5,R)
 }
 }
 let goal=target()
 if(p.block>0)ring(p,1.54,Y,5)
 if(has(5))ring(p,4,'#8bdfff66')
 ring(p,.9,p.inv>0?W:C,2)
 g.setLineDash([7,6]);line(p,goal||pt(p,18,aim),goal?C:'#a4bbd5',2,22);g.setLineDash([])
 if(goal)ring(goal,goal.type==='boss'?2.25:1.23,C,2)
 for(let m of mir){
 g.globalAlpha=min(1,m.l*3);ring(m,1.75,'#41fff635',0);ring(m,1.75,C)
 line(pt(m,1.55,m.a+PI/2),pt(m,1.55,m.a-PI/2),C,6,17);g.globalAlpha=1
 }
 for(let s of balls){
 let col=s.back?C:B
 g.shadowColor=col;g.shadowBlur=15;line(s,pt(s,-.85,s.a),col,6,21);ring(s,.34,col,0,21);ring(s,.18,W,0,21);g.shadowBlur=0
 }
 for(let f of fx){g.globalAlpha=f.l/.38;if(f.end)line(f,f.end,f.color,6,18);ring(f,f.r*(1-f.l/.38),f.color,4);g.globalAlpha=1}
 if(p.inv>1)rect(0,0,1280,800,'#ff273021')
 gateLabels();rect(0,0,1280,63,D);rect(0,736,1280,64,D)
 text('UTÓFÉNY   /   0.6',32,39,20,C,'left')
 text(rooms.filter(q=>q.seen).length+' / 8'+'     '+(here.type==='start'?'ZSILIP':names[room]),640,29,19)
 if(room===2&&en[0]){rect(450,43,380,6,'#381b25');rect(450,43,380*en[0].hp/18,6,R)}
 else text(en.length?en.length+' ELLENFÉL':timer>0?'KAPUK NYITVA':'L1 / TAB    TÉRKÉP',640,51,13,Y)
 text(build.map(i=>cards[i][0]).join('   +   ')||'ALAPFELSZERELÉS',1248,38,16,Y,'right')
 for(let i=0;i<maxHP();i++)rect(34+i*35,756,31,13,i<p.hp?R:'#442032')
 for(let i=0;i<maxDash();i++){rect(1065+i*64,756,58,13,'#213748');rect(1065+i*64,756,58*min(1,max(0,p.energy-i)),13,C)}
 text(p.hp+' / '+maxHP(),190,768,15,W);text(p.recover>0?'R2   '+p.recover.toFixed(1)+' mp':'R2   HÁRÍTÁS KÉSZ',34,789,13,p.recover>0?Y:C,'left');text('TÜKÖR   '+Math.floor(p.energy)+' / '+maxDash(),1250,789,12,W,'right')
 if(here.type==='start'&&mode==='fight'&&!atlas){
 rect(307,143,666,136,'#050e20ed')
 text('GYAKORLÓZSILIP    /    PRÓBÁLD KI SZABADON',640,175,18,Y)
 text((lesson&1?'✓  ':'')+'R1 / Space    Kitérés és tükör a kiindulóponton',640,207,17,lesson&1?C:W)
 text((lesson&2?'✓  ':'')+'R2 / E    Rövid álló hárítás a becsapódás előtt',640,237,17,lesson&2?C:W)
 text('Sétálj ki jobbra. Harc után bármelyik nyitott ajtón átmehetsz.',640,263,15,W)
 }
 let tip=prep>0?'Érkeznek az őrök   •   '+prep.toFixed(1)+' mp':prize?(hypot(p.x,p.z)<=2.35?'✕ / F    Szikra felvétele    •    Válassz fejlesztést!':'Szikra középen! Felvétel   ✕ / F   •   Később is visszatérhetsz.'):!en.length?(gates.length>1?'Válassz kaput! A tiszta szobákba visszatérhetsz.':'Sétálj át a nyitott kapun!'):wall?'Lila hullám • Menj a türkiz sávba!':mines.length?'Hagyd el a vörös kört!':room===2?'Napfaló   /   '+phase(en[0])+'    •    '+(shielded(en[0])?'Pajzs aktív. Lövés után nyílik.':'Nyitott mag! Tükrözz most!'):en.some(e=>e.type==='guard')?'Lila pajzs • R2 áttöri, lövés után magától is nyílik.':en.some(e=>e.type==='hound')?'A sárga rohamot hárítsd, vagy vezesd egy másik őrnek!':'Célozz az őrre, majd a kék gömb előtt térj ki vagy háríts!'
 text(tip,640,764,16)
 text('Bal kar / WASD    mozgás     •    Jobb kar / egér    célzás     •    R1 / Space    tükör     •    R2 / E    hárítás',640,787,14,C)
 text('L1 / Tab   Térkép     •     '+(ac?.state==='running'?'SFX '+(mute?0:Math.round(vol*100))+'%':'Hanghoz kattints'),32,56,13,Y,'left')
 if(atlas){drawMap();return}
 if(mode==='fight'&&!paused)drawMap(true)
 if(mode==='fight'&&!paused)return
 rect(0,0,1280,800,'#04081a99')
 if(mode==='choice'){
 text('VÁLASSZ EGY FEJLESZTÉST',640,218,33)
 offers.forEach((id,i)=>{
 let x=110+i*354,c=sel===i?C:'#68849f'
 rect(x,260,340,268,c);rect(x+3,263,334,262,D)
 text('0'+(i+1)+'   /   '+['◇ ◇','↯','⋔','ϟ','✺','◷','»','▰','+'][id],x+170,321,29,c)
 text(cards[id][0],x+170,375,25,W)
 let s='',y=420
 for(let w of cards[id][1].split(' ')){if((s+w).length>31){text(s,x+170,y,16);s='';y+=24}s+=w+' '}
 text(s,x+170,y,16)
 })
 text('◀   ▶    Iránygombok     /     ✕ vagy Enter    elfogadás     /     1 – 3    gyorsválasztás',640,590,18,C)
 return
 }
 rect(205,246,870,316,'#070e20f7');rect(205,246,870,3,C)
 text('U T Ó F É N Y     /     0.6',640,297,18,C)
 text(paused?'SZÜNET':mode==='title'?'A MÉLYSÉG KAPUI':mode==='win'?'A KAPU MEGNYÍLT':'KIHUNYT A FÉNY',640,366,46)
 text(mode==='title'?'L1 / Tab   Térkép     •     ✓   Tiszta szoba     •     ☠   Napfaló':stats.kills+' legyőzött ellenfél   •   '+stats.returns+' visszaverés   •   '+Math.floor(elapsed)+' mp',640,412,20,Y)
 text('A hanghoz kattints vagy nyomj Space-t.   M / □   Némítás    •    – / +   Hangerő',640,449,17)
 rect(411,479,458,52,C);text((paused?'FOLYTATÁS':'ÚJ MENET')+'    /    R1  •  SPACE  •  KATT',640,512,18,D)
}
let prev=performance.now()
function frame(now){
 let d=min(.1,(now-prev)/1000);prev=now;input()
 while(d>0){step(min(.01,d));d-=.01}
 render();requestAnimationFrame(frame)
}
requestAnimationFrame(frame)


