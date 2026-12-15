const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const s=fs.readFileSync('game.js','utf8');
const noop=()=>{};
const graphics=new Proxy({}, {get:(_,p)=>{
 if(p==='getImageData'||p==='createImageData')return (w,h)=>({data:new Uint8ClampedArray(w*h*4)});
 if(p==='createLinearGradient'||p==='createRadialGradient')return ()=>({addColorStop:noop});
 return noop;
}});
for(const width of [390,1280]){
 const nodes=new Map(),events=new Map(),saved=new Map();
 const el=(id='')=>{
  if(!nodes.has(id))nodes.set(id,{dataset:{},style:{setProperty:noop},naturalWidth:0,hidden:false,value:0,textContent:'',
   append:noop,focus:noop,blur:noop,setAttribute:noop,removeAttribute:noop,querySelector:()=>el('child'),querySelectorAll:()=>[],
   getContext:()=>graphics,getBoundingClientRect:()=>({width:174,height:63}),close:noop,showModal:noop,
   addEventListener:(e,fn)=>events.set(id+e,fn)});
  return nodes.get(id);
 };
 const mobile=width===390;
 const engine=s.replace(/\}\)\(\);\s*$/,`globalThis.test={render,update,setStyle,setView,restart,jump, keys, stats:()=>({jumpHeight,playerMotion}), meshes:[skier,partnerSkier,greetingPose]};})();`);
 const ctx={window:{innerWidth:width,innerHeight:mobile?844:720,addEventListener:noop},document:{querySelector:el,createElement:()=>el('created'),documentElement:el('root')},localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)},performance:{now:()=>1000},requestAnimationFrame:noop,Path2D:class{moveTo(){} quadraticCurveTo(){} bezierCurveTo(){} closePath(){}},matchMedia:q=>({matches:mobile&&q.includes('orientation: portrait'),addEventListener:noop})};
 vm.runInNewContext(engine,ctx);
 const {test}=ctx;
 const [player,mira,wave]=test.meshes;
 assert.ok(player.faces.length>400);
 assert.equal(mira.vertices.length,wave.vertices.length);
 for(const mesh of test.meshes)assert.ok(mesh.vertices.flat().every(Number.isFinite));
 for(const art of ['starry','facets'])for(const view of ['slope','chase']){
  test.setStyle(art);test.setView(view);
  events.get('#story-startclick')();
  test.keys.add('ArrowRight');
  for(let i=0;i<45;i++)test.update(1/120);
  assert.ok(test.stats().playerMotion.edge>.4);
  test.keys.clear();
  test.render();
  test.jump();
  let peak=0, landed=false;
  for(let i=0;i<180;i++){
   test.update(1/120);
   const motion=test.stats();
   peak=Math.max(peak,motion.jumpHeight);
   if(motion.playerMotion.impact>.3)landed=true;
   if(i===65||i===135)test.render();
  }
  assert.ok(peak>1&&landed);
  const after=test.stats().playerMotion.impact;
  for(let i=0;i<120;i++)test.update(1/120);
  assert.ok(test.stats().playerMotion.impact<after);
 }
}
console.log('Both meshes, wave topology, eight rendering configurations, turn blend, jump, landing absorption and recovery passed.');
