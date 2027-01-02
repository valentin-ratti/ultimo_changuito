export const names=['Pan','Leche','Manzanas','Queso','Galletitas','Huevos','Yerba','Carne','Bananas','Fideos','Gaseosa','Helado','Zanahorias','Tomate','Café','Jugo'];
export const levels=[
 {name:'Compra rápida',items:[0,1,2],time:36,rows:3,rivals:1,deals:1},
 {name:'La merienda',items:[4,6,0,15],time:33,rows:3,rivals:2,deals:2},
 {name:'Asado del finde',items:[7,13,0,10,11],time:31,rows:4,rivals:3,deals:2},
 {name:'Compra del mes',items:[5,1,6,9,12,14],time:29,rows:4,rivals:4,deals:2},
 {name:'Fin de año',items:[7,3,15,2,11,8],time:25,rows:4,rivals:5,deals:3},
 {name:'Supervivencia',time:28,rows:4,rivals:3,deals:2}
];
export const clamp=(n,l,h)=>Math.min(h,Math.max(l,n));
export const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
export function shuffle(a,rand){
 const result=a.slice();
 for(let i=a.length-1;i>0;i--){
   const j=Math.floor(rand()*(i+1));[result[i],result[j]]=[result[j],result[i]];
 }
 return result;
}
const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const cell=(x,y)=>y*7+x,coords=i=>({x:i%7,y:Math.floor(i/7)});
const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
export const CAJA=-1;
function shopper(x,y,id,speed){
 return {x,y,id,speed,path:[],target:null,angle:0,aim:0,pause:0,phase:0,cart:[],manual:false};
}
export class Market {
 constructor(index=0,seed){
   this.index=index;this.level=levels[index];this.endless=index===5;
   this.random=rng(seed??Math.floor(Math.random()*4294967296));
   this.rows=this.level.rows;this.height=this.rows*2;this.exit={x:3,y:this.height};
   this.state='playing';this.left=this.level.time;this.time=0;this.score=0;
   this.lists=0;this.total=0;this.bargains=0;this.events=[];this.layout=0;this.wait=0;
   this.nodes=new Map();
   for(let y=0;y<=this.height;y++)for(let x=0;x<=6;x++){
     if(!this.valid(x,y))continue;
     this.nodes.set(cell(x,y),dirs.map(([u,v])=>[x+u,y+v]).filter(([a,b])=>this.valid(a,b)).map(([a,b])=>cell(a,b)));
   }
   this.player=shopper(3,this.height,0,3.04);
   this.populate();
 }
 valid(x,y){return x>=0&&y>=0&&x<=6&&y<=this.height&&(!(x%2)||!(y%2))}
 get complete(){return this.player.cart.length===this.list.length}
 get rush(){return this.endless?Math.min(5,this.lists):0}
 populate(){
   const rand=this.random,all=names.map((_,i)=>i);
   this.layout++;
   if(this.endless){
     const previous=this.list||[],size=3+Math.min(3,Math.floor(this.lists/2));
     const products=shuffle(all,rand);
     const fresh=products.filter(id=>!previous.includes(id)).slice(0,2);
     const rest=products.filter(id=>!fresh.includes(id)).slice(0,size-2);
     this.list=shuffle([...fresh,...rest],rand);
   }else this.list=[...this.level.items];
   const deals=shuffle(this.list,rand).slice(0,this.level.deals);
   const others=shuffle(all.filter(i=>!this.list.includes(i)),rand).slice(0,this.rows*3-this.list.length);
   const products=shuffle([...this.list,...others],rand);
   this.shelves=products.map((item,i)=>{
     const offer=deals.includes(item);
     const stock=offer?1:2+(rand()<.56?1:0);
     return {x:1+2*(i%3),y:1+2*Math.floor(i/3),id:i,item,offer,stock,refill:0,restocked:false};
   });
   const starts=[[0,0],[6,0],[0,this.height],[6,this.height],[2,2],[4,2]];
   this.others=Array.from({length:Math.min(6,this.level.rivals+Math.floor(this.rush/2))},(_,i)=>{
     const [x,y]=starts[i],b=shopper(x,y,i+1,1.08+.19*this.index+rand()*.23+.08*this.rush);
     b.pause=(this.index===0?4.2:1.4)+i*.64;b.angle=b.aim=y===0?Math.PI:0;return b;
   });
 }
 near(s){return dirs.map(([u,v])=>cell(s.x+u,s.y+v))}
 // Breadth-first walks on aisle centerlines. A reroute may start at either
 // endpoint of the current segment, so it cannot cut through a shelf.
 route(p,targets){
   const ends=new Set(targets),x=Math.round(p.x),y=Math.round(p.y);
   const starts=Number.isInteger(p.x)?
      [cell(x,Math.floor(p.y)),cell(x,Math.ceil(p.y))]:
      [cell(Math.floor(p.x),y),cell(Math.ceil(p.x),y)];
   let shortest=Infinity,path=[];
   for(const a of new Set(starts)){
     const q=[a],prev=new Map([[a,null]]);
     for(let j=0;j<q.length;j++){
       const u=q[j];
       if(ends.has(u)){
         const seq=[];let v=u;
         while(v!==null){seq.unshift(coords(v));v=prev.get(v)}
         const first=dist(p,seq[0]),cost=seq.length-1+first;
         if(cost<shortest){if(first<1e-7)seq.shift();path=seq;shortest=cost}
         break;
       }
       for(const v of this.nodes.get(u)||[])if(!prev.has(v)){q.push(v);prev.set(v,u)}
     }
   }
   return path;
 }
 nearest(x,y){
   let id=0,d=Infinity;
   for(const k of this.nodes.keys()){
     const p=coords(k),r=(x-p.x)**2+(y-p.y)**2;
     if(r<d){id=k;d=r}
   }
   return id;
 }
 send(p,id){
   p.target=id;p.manual=false;
   const s=this.shelves[id];
   p.path=this.route(p,id===CAJA?[cell(3,this.height)]:this.near(s));
 }
 choose(id){
   if(this.state!=='playing'||this.wait>0)return;
   const p=this.player;
   if(id===CAJA){
     if(!this.complete){this.notice('Todavía faltan productos',null,'bad');return}
   }else{
     const s=this.shelves[id];if(!s)return;
     if(p.cart.includes(s.item)){this.notice('Ya llevás '+names[s.item].toLowerCase(),s);return}
     if(!this.list.includes(s.item)){
       this.left=Math.max(0,this.left-1);
       this.notice('No está en la lista · −1 s',s,'bad');
       if(this.left<=0)this.state='lost';return;
     }
     if(!s.stock)this.notice('Reponen en '+Math.ceil(s.refill)+' s',s,'wait');
   }
   this.send(p,id);
   if(!p.path.length)this.arrive(p);
 }
 floor(x,y){
   if(this.state!=='playing'||this.wait>0)return;
   const p=this.player;p.target=null;p.manual=true;p.path=this.route(p,[this.nearest(x,y)]);
   if(!p.path.length)this.arrive(p);
 }
 walk(dx,dy){
   const p=this.player;
   if(this.state!=='playing'||this.wait>0||p.manual&&p.path.length)return;
   const x=Math.round(p.x)+dx,y=Math.round(p.y)+dy;
   if(this.valid(x,y))this.floor(x,y);
   else{
     const s=this.shelves.find(s=>s.x===x&&s.y===y);
     if(s&&this.list.includes(s.item)&&!p.cart.includes(s.item))this.choose(s.id);
   }
 }
 notice(text,s,tone='ok'){this.events.push({text,s,tone})}
 take(p,s){
   const own=p.id===0,deal=s.offer;
   if(!s.stock||own&&p.cart.includes(s.item))return;
   p.cart.push(s.item);s.stock--;s.offer=false;
   if(s.stock===0)s.refill=own?6:3.7+this.index*.21;
   if(own){
     this.total++;this.score+=deal?200:100;
     if(deal){this.left+=2;this.bargains++}
     this.notice(deal?'¡Oferta! +200 y +2 s':names[s.item]+'  +100',s,deal?'deal':'got');
   }else{
     if(!s.stock&&this.list.includes(s.item)&&!this.player.cart.includes(s.item)){
       this.notice('Se agotó · '+names[s.item],s,'out');
     }
     if(p.cart.length>=4)p.cart.shift();
   }
 }
 arrive(p){
   if(p.id===0&&p.manual){
     p.manual=false;
     if(this.complete&&dist(p,this.exit)<.01){this.checkout();return}
     const item=this.shelves.find(s=>dist(s,p)<1.001&&this.list.includes(s.item)&&!p.cart.includes(s.item)&&s.stock>0);
     if(item)this.take(p,item);
     return;
   }
   if(p.target===null)return;
   if(p.target===CAJA){this.checkout();return}
   const s=this.shelves[p.target];
   p.aim=Math.atan2(s.x-p.x,p.y-s.y);
   if(!p.id&&!s.stock)return;
   if(s.stock)this.take(p,s);
   p.target=null;
   if(p.id)p.pause=.8+this.random()*1.3;
 }
 checkout(){
   if(!this.complete||this.state!=='playing'||this.wait>0)return;
   this.lists++;this.player.target=null;this.player.manual=false;this.player.path=[];
   this.player.aim=0;
   if(this.endless){
     const bonus=Math.min(10,Math.max(0,42-Math.ceil(this.left)));
     this.left+=bonus;this.score+=150;this.wait=1.05;
     this.notice('¡Lista completa! '+(bonus?'+'+bonus+' s':'+150 pts'),null,'round');
   }else{this.score+=Math.ceil(this.left)*10;this.state='won'}
 }
 rival(b){
   const choice=this.shelves.filter(s=>s.stock&&(!s.restocked||!this.list.includes(s.item))&&
     dist(b,s)>1.01&&!this.others.some(c=>c.target===s.id));
   if(!choice.length){b.pause=.6;return}
   const ranked=choice.map(s=>({s,cost:dist(s,b)+this.random()*5-(s.offer?4.6:0)}));
   const pick=ranked.sort((a,b)=>a.cost-b.cost)[0].s;
   this.send(b,pick.id);
 }
 move(p,dt){
   if(p.pause>0){p.pause-=dt;return}
   if(p.id&&p.target===null)this.rival(p);
   let amount=dt*p.speed;
   while(p.path.length&&amount>0){
     const v=p.path[0],d=dist(v,p);
     if(d>0)p.aim=Math.atan2(v.x-p.x,p.y-v.y);
     p.phase+=Math.min(d,amount)*.89;
     if(amount>=d){
       p.x=v.x;p.y=v.y;p.path.shift();amount-=d;
     }else{
       p.x+=(v.x-p.x)*amount/d;p.y+=(v.y-p.y)*amount/d;
       amount=0;
     }
   }
   if(!p.path.length&&(p.manual||p.target!==null))this.arrive(p);
   const a=p.aim-p.angle;
   p.angle+=Math.atan2(Math.sin(a),Math.cos(a))*(1-Math.exp(-dt*19));
 }
 step(dt){
   if(this.state!=='playing')return;
   if(this.wait>0){
     this.wait=Math.max(0,this.wait-dt);
     if(this.wait===0){this.player.cart=[];this.populate()}
     return;
   }
   this.time+=dt;this.left=Math.max(0,this.left-dt);
   if(!this.left){this.state='lost';return}
   for(const s of this.shelves)if(s.stock===0){
     s.refill=Math.max(0,s.refill-dt);
     if(!s.refill){s.stock=2;s.restocked=true}
   }
   this.move(this.player,dt);
   if(this.state!=='playing'||this.wait)return;
   for(const b of this.others)this.move(b,dt);
 }
}
