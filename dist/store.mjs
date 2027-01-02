import {rng,clamp} from './market.mjs';
const PI=Math.PI,turn=PI/2,TAU=PI*2;
const sheets=[],stock=[0,1,2,3,4,7,5,6,3,3,6,6,0,2,4,3];
const canvas=(w,h)=>{const el=document.createElement('canvas');el.width=Math.round(w);el.height=Math.round(h);return el};
export async function load(){
 await Promise.all(['super','productos','people'].map(async(name,id)=>{
   const a=new Image();a.src='art/'+name+'.webp';await a.decode();
   const n=id===2?16:4,shadow=canvas(a.width/2,a.height/2),c=shadow.getContext('2d');
   c.filter='blur(2.2px)';c.drawImage(a,0,0,shadow.width,shadow.height);c.filter='none';
   c.globalCompositeOperation='source-in';c.fillStyle='#221120';c.fillRect(0,0,shadow.width,shadow.height);
   sheets[id]={a,n,shadow};
 }));
}
function rect(c,x,y,w,h,col,r){
 c.fillStyle=col;
 if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}else c.fillRect(x,y,w,h);
}
function disk(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function piece(c,sheet,id,x,y,d,rot=0,shift=.055){
 const {a,n,shadow}=sheets[sheet],i=id%n,j=id/n|0;
 function tile(src,offset){
   const b=src.width/n;
   c.save();c.translate(x+offset*d*.72,y+offset*d);c.rotate(rot);
   c.drawImage(src,i*b+.65,j*b+.65,b-1.3,b-1.3,-d/2,-d/2,d,d);c.restore();
 }
 if(shift){const alpha=c.globalAlpha;c.globalAlpha*=.33;tile(shadow,shift);c.globalAlpha=alpha}
 tile(a,0);
}
function floor(c,w,h,u,x0,y0,rotation=0){
 const rand=rng(53897),m=Math.ceil(Math.hypot(w,h)/u);
 c.save();c.translate(x0,y0);c.rotate(rotation);
 rect(c,-m*u,-m*u,m*u*2,m*u*2,'#c0b59d');
 for(let i=-m;i<=m;i++)for(let j=-m;j<=m;j++){
   const x=(i-.5)*u,y=(j-.5)*u;
   const base=['#f0e8d5','#e9e2cf','#ede4d1','#eee7d4','#f4ecdb','#e9e2cf'][rand()*6|0];
   rect(c,x,y,u-.23,u-.23,'#fffcf0');
   rect(c,x+1.25,y+1.45,u-1.6,u-1.55,base,1.5);
   for(let k=0;k<10;k++)rect(c,x+rand()*u,y+rand()*u,.5+rand()*1.8,.25+rand()*1.1,k%2?'#72563f12':'#ffffff5c',1);
 }
 c.restore();
}
function promo(c,x,y,u,txt,ang){
 c.save();c.translate(x,y);c.rotate(ang);
 const w=u*(txt.length===1?1.12:1.85);
 rect(c,-w*.5,.46*u-u*.73,w*1.05,u*.93,'#1014244c',u*.15);
 rect(c,-w*.53,-u*.5,w*1.06,u,'#a3241d',u*.16);
 rect(c,-w*.53,-u*.59,w*1.06,u,'#fff7dc',u*.16);
 rect(c,-w*.48,-u*.53,w*.96,u*.86,'#f53622',u*.13);
 c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fffcd9';
 c.font='900 '+(u*.68)+'px Poppins, sans-serif';c.fillText(txt,0,-u*.041);
 c.restore();
}
function shopper(c,p,x,y,u,angle,t,marker=false){
 const hero=p.id===0;
 const cart=hero?8:9+(p.id-1)%3,face=[1,3,4,6,8,10].includes(p.id)?PI:0;
 if(marker){
   disk(c,x,y,.50*u,'#fffdf0df');
   c.beginPath();c.arc(x,y,.50*u,0,TAU);c.lineWidth=Math.max(2.3,u*.05);c.strokeStyle='#fc7116';c.stroke();
 }
 c.save();c.translate(x,y);c.rotate(angle);
 piece(c,0,cart,0,-.174*u,.606*u,0,.062);
 const goods=p.cart.slice(-4);
 for(let i=0;i<goods.length;i++){
   const centered=goods.length===1;
   piece(c,1,goods[i],centered?0:((i%2)-.5)*.14*u,(centered?-.22:-.299+Math.floor(i/2)*.16)*u,(centered?.253:.183)*u,(i%2?1:-1)*.25,.022);
 }
 const stride=Math.floor(p.phase*16)%16;
 piece(c,2,p.id*16+stride,0,.246*u,.536*u,face,.081);
 c.restore();
 if(marker){
   c.save();c.translate(x,y-(.571+.04*Math.sin(t*6))*u);c.scale(u,u);
   c.beginPath();c.moveTo(-.128,-.143);c.lineTo(.128,-.143);c.lineTo(0,.013);c.closePath();
   c.lineWidth=.083;c.lineJoin='round';c.strokeStyle='#172333';c.stroke();c.fillStyle='#ff9a12';c.fill();c.restore();
 }
}
function frame(c,w,h){
 const a=c.createRadialGradient(w/2,h*.425,h*.15,w/2,h*.448,Math.hypot(w,h)*.56);
 a.addColorStop(0,'#fffbd500');a.addColorStop(.64,'#b2782c00');a.addColorStop(1,'#391f2437');rect(c,0,0,w,h,a);
}
function menu(c,w,h){
 const m=Math.min(h,w*1.45),mobile=w/h<.85,mid=w/2,rot=-.108;
 const width=mobile?.319*m:Math.min(w*.41,m*.38);
 floor(c,w,h,m*.078,mid,h*.48,rot);
 const units=mobile?m*.20:m*.234;
 const area=Math.ceil(w/m/.26);
 c.save();c.translate(mid,h*.49);c.rotate(rot);
 for(const s of [-1,1]){
   const x=width*s;
   rect(c,x-m*.006,-h,m*.012,h*2,'#58ae9b');
   rect(c,x+s*m*.012-m*.002,-h,m*.004,h*2,'#58ae9b');
   for(let j=-1;j<area;j++){
     const z=x+s*units*(.6+(j+1)*1.63);
     for(let i=-Math.ceil(h/m*3.5);i<Math.ceil(h/m*3.5);i++){
       const p=i*units*.84+(s===1?.07:-.25)*units;
       let k=Math.abs(i+40+7*j+(s+1)*2)%8;
       if(i===-1&&j===-1&&s===1||i===2&&j===-1&&s===-1)k=13;
       if(i===2&&s===1&&j===-1)k=12;
       piece(c,0,k,z,p,units,.004,.044);
       if(k===2||k===4||k===7)promo(c,z-s*units*.37,p+units*.25,units*.19,k===4?'2×1':'%',s*.15);
     }
   }
 }
 if(!mobile){
   for(const s of [-1,1]){
     const z=s*m*.253;
     piece(c,0,12,z,h*.52,.226*m,.026);
     piece(c,0,15,s*m*.372,h*.428,.098*m,.33);
     piece(c,0,13,z,-h*.505,.224*m);
     piece(c,0,15,s*m*.356,-h*.421,.113*m);
   }
 }else{
   for(const s of [-1,1]){
     piece(c,0,s===1?12:13,s*m*.174,h*.52,.202*m,.02);
     piece(c,0,s===1?14:15,s*m*.214,-h*.389,.112*m,.33);
     piece(c,0,13,s*m*.096,-h*.534,.18*m);
   }
 }
 c.restore();
 const light=c.createRadialGradient(mid,h*.43,m*.034,mid,h*.45,m*.45);
 light.addColorStop(0,'#fff6d760');light.addColorStop(1,'#fff6d700');rect(c,0,0,w,h,light);
 frame(c,w,h);
 return {m,mobile,width};
}
export class Shop {
 constructor(el,arena){
   this.el=el;this.c=el.getContext('2d');this.arena=arena;this.base=document.getElementById('tiles');
   this.fx=[];this.game=null;
 }
 at(x,y){
   return this.side?{x:this.x0+y*this.ux,y:this.y0+(6-x)*this.uy}:{x:this.x0+x*this.ux,y:this.y0+y*this.uy};
 }
 lookup(x,y){
   const i=(x-this.x0)/this.ux,j=(y-this.y0)/this.uy;
   return this.side?{x:6-j,y:i}:{x:i,y:j};
 }
 position(g){
   const b=this.arena.getBoundingClientRect();
   this.side=b.width/b.height>1.045;
   const nx=this.side?g.height+2.27:7.24,ny=this.side?7.24:g.height+2.27;
   let ux=b.width/nx,uy=b.height/ny;
   ux=Math.min(ux,uy*1.565);uy=Math.min(uy,ux*1.48);
   this.x0=b.left+(b.width-(nx-1.24)*ux)*.5;
   this.y0=b.top+(b.height-(ny-1.24)*uy)*.5;
   this.ux=ux;this.uy=uy;this.unit=Math.min(ux,uy);
   this.cash=this.at(3,g.height+1.018);
   this.area=b;
 }
 resize(game){
   this.game=game;
   const b=this.el.getBoundingClientRect(),w=this.w=b.width,h=this.h=b.height;
   const ratio=Math.min(2.25,devicePixelRatio||1,Math.sqrt(3900000/(w*h)));
   this.el.width=Math.round(w*ratio);this.el.height=Math.round(h*ratio);
   this.base.width=this.el.width;this.base.height=this.el.height;const c=this.base.getContext('2d',{alpha:false});
   c.scale(this.el.width/w,this.el.height/h);this.c.setTransform(this.el.width/w,0,0,this.el.height/h,0,0);
   if(!game){this.home=menu(c,w,h);this.fx.length=0;return}
   this.position(game);
   const g=game,{ux,uy,unit:u,x0,y0,side}=this;
   const cols=side?g.height:6,rows=side?6:g.height;
   floor(c,w,h,u*.756,w/2,h/2);
   const L=x0-ux*.61,R=x0+ux*(cols+.61),T=y0-uy*.61,B=y0+uy*(rows+.61);
   // Painted aisle border and additional produce stands just outside the playable area.
   const line=Math.max(3,u*.065);
   c.lineWidth=line;c.strokeStyle='#68ae9a';c.beginPath();c.roundRect(L,T,R-L,B-T,u*.32);c.stroke();
   rect(c,this.cash.x-(side?.36:1.15)*u,this.cash.y-(side?1.15:.36)*u,(side?.78:2.3)*u,(side?2.3:.78)*u,'#f0e8d5',u*.1);
   for(let k=0;k<Math.ceil(h/u/1.5)+1;k++){
     const y=T+.76*u+k*1.575*u;
     for(let x=L-.65*u;x>-u;x-=1.36*u)piece(c,0,(k%4===0?13:(k%7)),x,y,1.48*u,turn);
     for(let x=R+u*(side?1.68:.65);x<w+u;x+=1.36*u)piece(c,0,(k%3===0?13:7-k%6),x,y,1.48*u,turn);
   }
   for(let k=0;k<(R-L)/u/1.57-.45;k++){
     const x=L+.76*u+k*1.57*u;
     for(let y=T-u*.68;y>-u;y-=u*1.2)piece(c,0,k%2?13:5,x,y,1.44*u);
     for(let y=B+u*(side?.68:1.65);y<h+u;y+=u*1.2)piece(c,0,k%3===0?13:3,x,y,1.44*u);
   }
   for(const s of g.shelves){
     const {x,y}=this.at(s.x,s.y),size=Math.min(ux*1.47,uy*1.89);
     rect(c,x-size*.49,y-size*.319,size*.98,size*.655,'#74655d',size*.054);
     piece(c,0,stock[s.item],x,y,size,0,.041);
   }
   const {x,y}=this.cash;
   piece(c,0,12,x,y,u*1.92,side?turn:0,.05);
   for(const k of [-1,1]){
      const z=this.at(3+k*2.58,g.height+1.17);
      piece(c,0,k<0?15:14,z.x,z.y,u*.79,k*.12);
   }
   frame(c,w,h);
 }
 pop(s,good,t){if(s)this.fx.push({s,good,t})}
 draw(t){
   const c=this.c,w=this.w,h=this.h,g=this.game;
   c.clearRect(0,0,w,h);
   if(!g){
     const {m,mobile,width}=this.home;
     c.save();c.translate(w/2,h*.49);c.rotate(-.108);
     for(const k of [-1,1]){
       const y=((t*.042*m+h*(k<0?.66:.93))%(h*1.34)-h*.67)*k;
       const x=(width+(mobile?.28:.32)*m)*k;
       if(!mobile)shopper(c,{id:k>0?4:7,cart:k>0?[5,6]:[2,11],phase:t*.51},x,y,m*.117,k>0?PI:0,t);
     }
     c.restore();
     const f=mobile?.166:.133;
     const off=Math.sin(t*.52)*.033*m;
     shopper(c,{id:0,phase:t*.6,cart:[0,6,2,1]},w/2+off,h*(mobile?.807:.851)+Math.sin(t*3)*m*.002,m*f,.18*Math.cos(t*.52)-.12,t);
     if(mobile){
       const q=((t*.064*m+h*.28)%(h*1.23)-h*.615);
       if(Math.abs(q)>.297*h)shopper(c,{id:3,phase:t*.56,cart:[13,9]},w/2-m*.192+q*.10,h*.5+q,m*.103,PI-.11,t);
     }
     return;
   }
   const u=this.unit,p=g.player,a=this.at(p.x,p.y),dest=p.path.at(-1);
   if(dest){
     c.save();c.lineWidth=Math.max(3.3,u*.089);c.strokeStyle='#008974';c.lineCap='round';
     c.setLineDash([.1,u*.215]);c.lineDashOffset=-t*u*.7;c.beginPath();c.moveTo(a.x,a.y);
     for(const n of p.path){
       const v=this.at(n.x,n.y);c.lineTo(v.x,v.y);
     }
     c.stroke();c.restore();
     const d=this.at(dest.x,dest.y);disk(c,d.x,d.y,u*.145,'#008974');disk(c,d.x,d.y,u*.072,'#fff');
   }
   for(const b of [...g.others,p]){
     const {x,y}=this.at(b.x,b.y),alpha=clamp((Math.hypot(x-a.x,y-a.y)/u-.24)*1.5,.33,1);
     c.globalAlpha=b.id?alpha:1;
     shopper(c,b,x,y,u*(b.id?.836:1.013),b.angle-(this.side?turn:0),t,!b.id);
   }
   for(const fx of this.fx){
     const {x,y}=this.at(fx.s.x,fx.s.y),age=(t-fx.t)/.64;
     if(age>1||age<0)continue;
     c.globalAlpha=1-age;
     for(let j=0;j<14;j++){
       const a=TAU*j/14,r=u*(.49+age*(.35+.55*(j%3)));
       rect(c,x+Math.sin(a)*r,y+Math.cos(a)*r+age*age*u*.72,u*.058,u*.105,fx.good?['#00896c','#ff8916','#ffca1c'][j%3]:'#d4382a',2);
     }
   }
   c.globalAlpha=1;
   if(this.fx.length)this.fx=this.fx.filter(fx=>t-fx.t<.66);
 }
}
