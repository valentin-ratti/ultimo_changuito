import {Market,CAJA,levels,names} from '../dist/market.mjs';
import assert from 'node:assert/strict';
const run=(g,t)=>{for(let n=0;n<Math.round(t*60);n++)g.step(1/60)};
const chooseBest=g=>{
 const cards=g.shelves.filter(s=>g.list.includes(s.item)&&!g.player.cart.includes(s.item));
 const cost=s=>g.route(g.player,g.near(s)).length+(s.stock?0:8)-(s.offer?1.5:0);
 const s=cards.sort((a,b)=>cost(a)-cost(b))[0];g.choose(s?s.id:CAJA);
};
for(let i=0;i<5;i++){
 let won=0,min=100,mean=0,depleted=0;
 for(let seed=1;seed<=100;seed++){
   const g=new Market(i,seed*2081);
   assert.equal(new Set(g.shelves.map(s=>s.item)).size,3*g.rows);
   assert.ok(g.list.every(t=>g.shelves.some(s=>s.item===t)));
   for(let n=0;n<5600&&g.state==='playing';n++){
     if(n%48===0&&g.player.target===null)chooseBest(g);
     g.step(1/60);
     for(const b of g.others.concat(g.player)){
       assert.ok(Number.isInteger(b.x)||Number.isInteger(b.y));
       assert.ok(g.valid(Math.round(b.x),Math.round(b.y)));
     }
     if(g.events.some(a=>a.tone==='out'))depleted++;
     g.events.length=0;
   }
   if(g.state==='won')won++;
   min=Math.min(g.left,min);mean+=g.left;
   assert.equal(g.complete,true);
   assert.equal(g.state,'won');
 }
 console.log(i+1,won,'/100, avg spare',mean/100,'min spare',min,'sold out',depleted);
}
const end=new Market(5,8);
for(let n=0;n<7500&&end.state==='playing';n++){
 if(n%26===0&&end.player.target===null&&!end.wait)chooseBest(end);
 end.step(1/60);
}
assert.ok(end.lists>=3);
console.log('Endless lists:',end.lists,end.score,end.time);
const idle=new Market(0,13);
idle.choose(CAJA);assert.equal(idle.state,'playing');
const s=idle.shelves.find(s=>!idle.list.includes(s.item));idle.choose(s.id);
assert.equal(idle.left,35);run(idle,36);assert.equal(idle.state,'lost');
const retry=new Market(0,88);
const shelf=retry.shelves.find(s=>s.offer);retry.choose(shelf.id);run(retry,.111);
const other=retry.shelves.find(s=>s.item!==shelf.item&&retry.list.includes(s.item));
retry.choose(other.id);run(retry,4);
assert.ok(retry.player.cart.includes(other.item));
console.log('Timeout, checkout lock and rerouting OK');
const variety=new Market(5,77911);
for(let i=1;i<=1000;i++){
  const prior=variety.list;
  variety.lists=i;
  variety.populate();
  assert.ok(variety.list.filter(item=>!prior.includes(item)).length>=2);
  assert.equal(new Set(variety.list).size,variety.list.length);
  assert.ok(variety.list.every(item=>variety.shelves.some(s=>s.item===item)));
  assert.equal(variety.list.length,3+Math.min(3,Math.floor(i/2)));
}
console.log('1000 consecutive lists contain at least two new products each');
const competition=new Market(3,802);
const last=competition.shelves.find(s=>s.offer);
competition.take(competition.others[0],last);
assert.equal(last.stock,0);
competition.choose(last.id);run(competition,5.5);
assert.ok(competition.player.cart.includes(last.item));
assert.equal(competition.bargains,0);
assert.equal(competition.score,100);
competition.choose(last.id);run(competition,.25);
assert.equal(competition.score,100);
console.log('A shopper took the final unit, then the player waited for a restock and collected it once');
