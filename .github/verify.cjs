const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const script=fs.readFileSync('game.js','utf8');
const extract=name=>script.match(new RegExp('  function '+name+'\\([\\s\\S]+?\\n  }'))[0];
const ctx={clamp:(x,a,b)=>Math.max(a,Math.min(b,x)), speechCorner:[0,0,0], NEAR:.6};
vm.createContext(ctx);
vm.runInContext(['project','skierSpeechBounds','findBubblePosition'].map(extract).join('\n'),ctx);
const clear=(a,b)=>a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom;
let legal=0, rejected=0;
for(const [width,height] of [[390,844],[1280,720]])for(const axo of [true,false]){
 const mobile=width<500, halfWidth=width/2, sx=Math.min(1,width/900)*30;
 Object.assign(ctx,{axo,width,height,halfWidth,sx,sz:sx*.77,originY:-4,originZ:0,GRADE:.2,
  focal:mobile?width*.72:height*.94,eyeY:mobile?-9.5:-15,eyeZ:mobile?6.1:6.6,
  forwardY:.977,forwardZ:-.213,horizonY:height*.51,slopeAnchor:height*(mobile?.1:.06)});
 const area={left:8,right:width-8,top:68,bottom:height-(mobile?130:72)};
 for(let mx=-12;mx<=12;mx++)for(let lead=-4;lead<=10;lead+=.5)for(let px=-12;px<=12;px+=3)for(const lift of [0,1.5]){
  ctx.eyeX=mobile?px*.7:0;
  const head=ctx.project(mx,lead,-.2*lead+1.6);
  if(head[0]<4||head[0]>width-4||head[1]<0||head[1]>height)continue;
  const mira=ctx.skierSpeechBounds(mx,lead,-.2*lead,0);
  const player=ctx.skierSpeechBounds(px,0,0,lift);
  const box=ctx.findBubblePosition(head,mira,player,mobile?184:240,88,area,'left');
  if(!box){rejected++;continue;}
  assert.ok(clear(box,mira)&&clear(box,player));
  assert.ok(box.left>=area.left&&box.right<=area.right&&box.top>=area.top&&box.bottom<=area.bottom);
  legal++;
 }
}
assert.ok(legal>1000&&rejected>0);
console.log(legal+' clear placements across four viewport and camera combinations, '+rejected+' blocked placements hidden.');
