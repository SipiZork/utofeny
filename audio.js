'use strict'
// Linear chirps with filtered noise, transient and exponentially decaying tail.
const patches={parry:[.23,450,1420,.12,.25],crash:[.42,345,62,.72,.36],mine:[.44,132,797,.18,.2],
 step:[.105,114,47,.74,.16],dash:[.27,680,53,.86,.36],glass:[.32,1550,862,.05,.15],
 return:[.36,330,2040,.14,.27],shot:[.21,912,110,.18,.19],rush:[.39,195,61,.61,.26],
 hurt:[.38,178,39,.66,.45],hit:[.16,386,89,.48,.32],death:[.65,258,31,.76,.45],
 open:[.77,84,560,.38,.31],door:[.31,286,74,.36,.28],loot:[.8,430,1720,.04,.25],
 boss:[.78,70,262,.22,.35],win:[1.65,154,990,.18,.34],lock:[.25,122,41,.5,.38],map:[.09,505,670,.02,.16]}
function waveFile([duration,a,b,noise,amp]){
 let rate=24000,n=Math.ceil(rate*duration),buf=new ArrayBuffer(44+n*2),v=new DataView(buf)
 for(let [i,s] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])for(let c of s)v.setUint8(i++,c.charCodeAt(0))
 for(let [i,x] of [[4,36+n*2],[16,16],[24,rate],[28,rate*2],[40,2*n]])v.setUint32(i,x,true)
 for(let [i,x] of [[20,1],[22,1],[32,2],[34,16]])v.setUint16(i,x,true)
 let low=0,phase=0
 for(let i=0;i<n;i++){
 let t=i/rate,u=i/n
 phase+=2*Math.PI*(a+(b-a)*u)/rate
 low=low*.74+.26*(Math.random()*2-1)
 let s=(1-noise)*(.72*Math.sin(phase)+.22*Math.sin(phase*2.037))+noise*low*1.8
 let env=Math.min(1,t*260)*(1-u)**1.8
 v.setInt16(44+i*2,Math.tanh(s*amp*env*1.6)*32767,true)
 }
 return buf
}
let ac,bus,ready,vol=.68,mute=false,bank={},plays={}
function wake(){
 if(!window.AudioContext)return
 if(!ac){
 ac=new AudioContext();bus=ac.createGain();bus.gain.value=mute?0:vol
 let limiter=ac.createDynamicsCompressor();limiter.threshold.value=-13;limiter.ratio.value=6
 bus.connect(limiter);limiter.connect(ac.destination)
 ready=Promise.all(Object.entries(patches).map(async([k,p])=>bank[k]=await ac.decodeAudioData(waveFile(p))))
 }
 if(ac.state==='suspended')ac.resume()
}
function sound(k){
 if(!ac||mute)return
 if(!bank[k]){ready.then(()=>sound(k));return}
 let s=ac.createBufferSource();s.buffer=bank[k];s.connect(bus);s.start();plays[k]=(plays[k]||0)+1
}
function volume(d){
 if(!d)mute=!mute
 else{mute=false;vol=Math.min(1,Math.max(0,vol+d))}
 if(bus)bus.gain.setTargetAtTime(mute?0:vol,ac.currentTime,.015)
 sound('map')
}
addEventListener('pointerdown',wake);addEventListener('keydown',wake,true)

