const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('index.html','utf8');
const blocks=[...source.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)];
assert.equal(blocks.length,2);
for(const b of blocks)new vm.Script(b[1]);
const game=vm.runInNewContext(blocks[0][1]+'\n;({LEVELS,scene,step,win,MOVES})');
const {LEVELS,scene,step,win,MOVES}=game;
const intro=scene(0);
const first=step(intro,intro.start,'right');
assert.equal(first.p,intro.start.p+1);assert.equal(first.s,intro.start.s);
const second=step(intro,first,'wait');assert.equal(second.s,intro.start.s+1);assert.equal(second.p,first.p);
assert.equal(step(intro,intro.start,'up'),intro.start);
LEVELS.forEach((_,i)=>{
 const l=scene(i), q=[[l.start,[]]], seen=new Set();
 assert(l.rows.every(row=>row.length===l.w));
 assert.equal(l.tiles.split('E').length,2);assert.equal(l.tiles.split('T').length,2);
 for(let j=0;j<q.length;j++){
   const [s,h]=q[j],k=[s.p,s.s,s.last].join();
   if(seen.has(k))continue;seen.add(k);
   if (win(l,s)){console.log(l.name+': '+h.length+' beats: '+h.join(', '));return;}
   for(const d of Object.keys(MOVES)){const n=step(l,s,d);if(n!==s)q.push([n,[...h,d]]);}
 }
 throw Error('Unsolvable: '+l.name);
});
const hold=scene(1);
let s=hold.start;for(const m of ['right','right','right'])s=step(hold,s,m);
assert.equal(step(hold,s,'right'),s,'closed door should block without spending a beat');
s=step(hold,s,'wait');assert.equal(hold.tiles[s.s],'o');
s=step(hold,s,'right');assert.equal(hold.tiles[s.p],'D','shadow plate opened the door');
console.log('Delay, wait, blocked moves and gated crossing pass');
