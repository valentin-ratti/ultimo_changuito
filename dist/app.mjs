import {Market,levels,names,CAJA,clamp} from './market.mjs';
import {Shop,load} from './store.mjs';
const $=id=>document.getElementById(id);
const icon=(id,c='')=>'<svg class="ico '+c+'" aria-hidden="true"><use href="#'+id+'"/></svg>';
const put=(id,text)=>{const el=$(id);if(el.textContent!==String(text))el.textContent=text};
const saved='ultimo-changuito-v1';
let record={unlocked:0,scores:[0,0,0,0,0,0],sound:true,lists:0};
try{
 const value=JSON.parse(localStorage.getItem(saved));
 if(value&&Array.isArray(value.scores)&&value.scores.length===6){
   record.scores=value.scores.map(n=>Math.max(0,Number(n)||0));
   record.unlocked=clamp(value.unlocked|0,0,4);
   record.sound=value.sound!==false;record.lists=value.lists|0;
 }
}catch{}
function save(){try{localStorage.setItem(saved,JSON.stringify(record))}catch{}}
let audio;
function wake(){
 if(!record.sound)return;
 try{
   audio??=new (window.AudioContext||window.webkitAudioContext)();
   if(audio.state==='suspended')audio.resume().catch(()=>{});
 }catch{}
}
function sfx(type){
 if(!audio||!record.sound)return;
 const config={click:[460,730,.061,.041],got:[870,1400,.115,.056],deal:[1070,2070,.205,.056],bad:[216,102,.15,.047],out:[202,153,.086,.025],wait:[314,360,.078,.035],won:[960,2240,.28,.056],round:[870,2100,.24,.051],lost:[336,70,.43,.052],tick:[860,695,.052,.024]};
 const [from,to,len,amp]=config[type]||config.click;
 const now=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain();
 osc.type=['bad','lost','out'].includes(type)?'triangle':'sine';
 osc.frequency.setValueAtTime(from,now);osc.frequency.exponentialRampToValueAtTime(to,now+len*.72);
 gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(amp,now+.008);gain.gain.exponentialRampToValueAtTime(.0001,now+len);
 osc.connect(gain);gain.connect(audio.destination);osc.start(now);osc.stop(now+len+.01);
 osc.onended=()=>{osc.disconnect();gain.disconnect()};
}
function showSound(){
 $('sound').innerHTML=icon(record.sound?'audio':'silent');
 $('sound').setAttribute('aria-label',record.sound?'Desactivar sonido':'Activar sonido');
}
function toggle(){record.sound=!record.sound;save();showSound();wake();sfx('click')}
const shop=new Shop($('shop'),$('arena'));
let game=null,ready=false,modal='',backTo=null,buttons=[],listEls=[],layout=-1,loaded=false;
let clock=0,last=0,bank=0,toast=null,held=[],lastSecond=0,frameTime=-1;
const lowMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
function bar(active){
 for(const id of ['title','record','help'])$(id).hidden=active;
 for(const id of ['game','hud','pauseBtn'])$(id).hidden=!active;
 $('bar').classList.toggle('run',active);
}
function home(){
 close(false);game=null;layout=-1;ready=false;held=[];bar(false);
 put('best',Math.max(...record.scores)+' pts');
 $('goods').replaceChildren();$('stands').replaceChildren();
 buttons=[];listEls=[];shop.resize(null);shop.draw(0);
}
function start(index){
 close(false);game=new Market(index);ready=true;last=0;bank=0;clock=0;held=[];toast=null;lastSecond=game.level.time;
 bar(true);
 $('number').innerHTML=game.endless?icon('infinite'):String(game.index+1);
 put('zone',game.level.name);
 build();renderUI();shop.draw(0);
}
function food(i){
 const node=document.createElement('i');
 node.className='food';node.setAttribute('aria-hidden','true');
 node.style.setProperty('--px',(i%4)*100/3+'%');node.style.setProperty('--py',Math.floor(i/4)*100/3+'%');
 return node;
}
function build(){
 const g=game;layout=g.layout;shop.fx=[];
 $('receipt').style.setProperty('--n',g.list.length);
 $('receipt').classList.toggle('full',g.list.length>=5);
 put('listName',g.endless?'Lista '+(g.lists+1):'Lista de compras');
 listEls=g.list.map(id=>{
   const li=document.createElement('li');li.append(food(id),document.createTextNode(names[id]));return li;
 });
 $('goods').replaceChildren(...listEls);
 buttons=g.shelves.map(s=>{
   const b=document.createElement('button');b.className='badge';
   const qty=document.createElement('span'),promo=document.createElement('span');
   qty.className='stock';promo.className='promo';promo.textContent='%';
   b.append(food(s.item),qty,promo);
   b.onclick=()=>choose(s.id);
   return {b,qty,promo,stamp:''};
 });
 $('stands').replaceChildren(...buttons.map(n=>n.b));resize();
}
function locate(node,p){node.style.left=p.x+'px';node.style.top=p.y+'px'}
function resize(){
 if(!loaded)return;
 shop.resize(game);
 if(game){
   $('game').style.setProperty('--unit',shop.unit+'px');
   for(const s of game.shelves)locate(buttons[s.id].b,shop.at(s.x,s.y));
   locate($('cash'),shop.cash);
 }
 shop.draw(clock);
}
function message(text,tone='ok'){
 if(!text){$('hint').hidden=true;return}
 $('hint').hidden=false;put('hint',text);
 if($('hint').dataset.tone!==tone)$('hint').dataset.tone=tone;
}
function tip(){
 const g=game;
 if(ready){message('Tocá en las góndolas lo que te pide la lista');return}
 if(toast&&toast.until>clock){message(toast.text,toast.tone);return}
 toast=null;
 if(g.complete){message('¡Lista completa! Tocá CAJA para pagar','done');return}
 const s=g.shelves[g.player.target];
 if(s&&!s.stock&&!g.player.path.length){message('Esperá '+Math.ceil(s.refill)+' s o elegí otro producto','wait');return}
 message('');
}
function renderUI(){
 const g=game;
 if(layout!==g.layout)build();
 put('score',g.score+' pts');
 const sec=Math.ceil(g.left);
 if(lastSecond!==sec&&sec<6&&lastSecond>sec&&sec)sfx('tick');
 lastSecond=sec;
 put('time',sec+' s');$('time').parentNode.classList.toggle('rush',sec<=6&&sec>0);
 put('count',g.player.cart.length+'/'+g.list.length);
 for(const s of g.shelves){
   const node=buttons[s.id],taken=g.player.cart.includes(s.item),chosen=g.player.target===s.id;
   const info=s.stock?'×'+s.stock:Math.ceil(s.refill)+' s';
   const stamp=Number(taken)+'-'+Number(chosen)+'-'+Number(s.offer)+'-'+info;
   if(node.stamp===stamp)continue;
   node.stamp=stamp;
   node.b.className='badge'+(chosen?' chosen':'')+(taken?' taken':s.offer?' offer':!s.stock?' out':'');
   node.qty.textContent=info;node.qty.hidden=taken;node.promo.hidden=!s.offer;
   const label=names[s.item]+(taken?', en el changuito':(s.offer?', oferta':'')+(s.stock?', '+s.stock+(s.stock>1?' unidades':' unidad'):', reposición en '+info));
   node.b.setAttribute('aria-label',label);
   node.b.title=label;
 }
 g.list.forEach((id,i)=>{
   const taken=g.player.cart.includes(id);
   if(taken!==listEls[i].classList.contains('done')){
     listEls[i].classList.toggle('done',taken);
     listEls[i].setAttribute('aria-label',names[id]+(taken?', listo':', falta'));
   }
 });
 $('cash').classList.toggle('open',g.complete);
 const tillName=g.complete?'Caja, pagar':'Caja, faltan productos';
 if($('cash').getAttribute('aria-label')!==tillName)$('cash').setAttribute('aria-label',tillName);
 for(const e of g.events){
   if(e.tone==='got'||e.tone==='deal')shop.pop(e.s,true,clock);
   else if(e.tone==='bad'||e.tone==='out')shop.pop(e.s,false,clock);
   sfx(e.tone);
   const duration=e.tone==='round'?1:e.tone==='deal'?1.23:e.tone==='got'?.78:1.27;
   toast={...e,until:clock+duration};
 }
 g.events.length=0;tip();
}
function activate(){
 if(!game||modal||game.state!=='playing'||game.wait>0)return false;
 if(ready){ready=false;last=performance.now();bank=0}
 wake();return true;
}
function choose(id){
 if(!activate())return;
 held=[];sfx('click');game.choose(id);renderUI();if(game.state!=='playing')finish();
}
function move(dx,dy){
 if(shop.side)game.walk(-dy,dx);else game.walk(dx,dy);
}
function touch(e){
 if(!game||modal||!e.isPrimary||e.button!==0)return;
 const {x,y}=shop.lookup(e.clientX,e.clientY);
 if(Math.abs(x-3)<1.21&&y>game.height+.44&&y<game.height+1.86){choose(CAJA);return}
 if(x<-.58||x>6.58||y<-.54||y>game.height+.55)return;
 const s=game.shelves.find(s=>Math.abs(s.x-x)<.725&&Math.abs(s.y-y)<.58);
 if(s){choose(s.id);return}
 if(activate()){held=[];game.floor(x,y);renderUI();if(game.state!=='playing')finish()}
}
const arrows={ArrowUp:[0,-1],ArrowRight:[1,0],ArrowDown:[0,1],ArrowLeft:[-1,0],w:[0,-1],d:[1,0],s:[0,1],a:[-1,0]};
function keydown(e){
 if(e.ctrlKey||e.altKey||e.metaKey||!loaded)return;
 const key=e.key.length===1?e.key.toLowerCase():e.key;
 if(modal){
   if(key==='Tab'){
     const options=[...$('panel').querySelectorAll('button:enabled')];
     if(e.shiftKey&&document.activeElement===options[0]){e.preventDefault();options.at(-1)?.focus()}
     else if(!e.shiftKey&&document.activeElement===options.at(-1)){e.preventDefault();options[0]?.focus()}
   }
   if(!e.repeat&&(key==='Escape'||(key==='p'&&modal==='pause'))){e.preventDefault();dismiss()}
   return;
 }
 if(key==='m'&&!e.repeat){toggle();return}
 if(!game){
   if(key==='Enter'&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();wake();start(record.unlocked)}
   return;
 }
 if((key==='Escape'||key==='p')&&!e.repeat){e.preventDefault();pause();return}
 if(arrows[key]){
   e.preventDefault();
   if(e.repeat||!activate())return;
   held=held.filter(k=>k!==key);held.push(key);move(...arrows[key]);
 }else if((key===' '||key==='Enter')&&game.complete&&!e.repeat&&document.activeElement.tagName!=='BUTTON'){
   e.preventDefault();choose(CAJA);
 }
}
function loop(now){
 const dt=last?Math.max(0,Math.min(.5,(now-last)/1000)):0;last=now;
 if(!modal&&!document.hidden){
   if(!game){
     if(!lowMotion&&now-frameTime>32){shop.draw(now*.001);frameTime=now}
   }else if(game.state==='playing'&&!ready){
     bank+=dt;
     while(bank>=1/60&&game.state==='playing'){
       if(held.length)move(...arrows[held.at(-1)]);
       game.step(1/60);clock+=1/60;bank-=1/60;
     }
     renderUI();
     shop.draw(clock);
     if(game.state!=='playing')finish();
   }
 }
 requestAnimationFrame(loop);
}
function action(id,label,ico,style='primary'){
 return '<button data-cmd="'+id+'" class="'+style+'">'+(ico?icon(ico):'')+label+'</button>';
}
function dialog(type,html,x=false){
 if(!modal)backTo=document.activeElement;
 modal=type;held=[];$('scene').inert=true;$('overlay').hidden=false;
 const p=$('panel');p.className='';
 p.innerHTML=(x?'<button class="round" data-cmd="close" aria-label="Cerrar">'+icon('close')+'</button>':'')+html;
 p.scrollTop=0;void p.offsetHeight;p.className='reveal';
 (p.querySelector('.primary,.levels button:enabled')||p.querySelector('button'))?.focus({preventScroll:true});
}
function close(focus=true){
 $('overlay').hidden=true;$('scene').inert=false;modal='';
 if(focus&&backTo?.isConnected)backTo.focus({preventScroll:true});
 backTo=null;last=performance.now();
}
function dismiss(){
 if(modal==='help'&&game){pause();return}
 if(modal==='result'){home();return}
 close();
}
function actionMenu(){
 let html='<div class="eyebrow">Último changuito</div><h2 id="panelTitle">Niveles</h2><div class="levels">';
 levels.forEach((l,i)=>{
   const bonus=i===5,locked=!bonus&&i>record.unlocked;
   const pts=record.scores[i];
   const right=locked?icon('lock'):pts?pts+' pts':l.time+' s';
   html+='<button '+(locked?'disabled ':'')+'data-cmd="level'+i+'" class="'+(bonus?'bonus':'')+'"><span>'+(bonus?icon('infinite'):i+1)+'</span>'+l.name+'<small>'+right+'</small></button>';
 });
 dialog('levels',html+'</div><p class="fine">Pasá por caja a tiempo para desbloquear el siguiente nivel.</p>',true);
}
function help(){
 dialog('help','<div class="eyebrow">Último changuito</div><h2 id="panelTitle">Cómo jugar</h2>'+
 '<div class="helpRows"><p><span class="num">1</span>Buscá los productos de la lista y <b>tocá su dibujo en la góndola</b>. El changuito rojo va solo. Si elegís mal, perdés 1 segundo.</p>'+
 '<p><span class="num sale">%</span><b>Ganales las ofertas</b> a los otros clientes. Valen 200 puntos y 2 segundos extra. Si se agota algo, podés esperar la reposición o seguir comprando.</p>'+
 '<p><span class="num till">'+icon('check')+'</span>Cuando tengas todo, <b>tocá Caja</b> antes del cierre. En Supervivencia, cada lista te da hasta 10 segundos más.</p></div>'+
 '<p class="footnote">También podés tocar el piso o moverte con las flechas. Con P ponés pausa.</p>'+
 action('close','Entendido','check'),true);
}
const goHome=()=>action('home','Volver al inicio','home','textlink');
function pause(){
 if(!game||game.state!=='playing')return;
 dialog('pause','<div class="eyebrow">'+game.level.name+'</div><h2 id="panelTitle">Pausa</h2>'+
 '<p>Te quedan <b>'+Math.ceil(game.left)+' segundos</b>. Llevás '+game.player.cart.length+' de '+game.list.length+' productos.</p>'+
 action('resume','Seguir','play')+action('again','Reiniciar','retry','secondary')+action('help','Cómo jugar','question','secondary')+
 action('mute',record.sound?'Desactivar sonido':'Activar sonido',record.sound?'audio':'silent','textlink')+goHome(),true);
}
const stat=(n,word)=>'<span><b>'+n+'</b><small>'+word+'</small></span>';
function finish(){
 if(!game||modal)return;
 const g=game,won=g.state==='won',end=g.endless,best=g.score>record.scores[g.index];
 const final=g.index===4&&won;
 if(won)record.unlocked=Math.max(record.unlocked,Math.min(4,g.index+1));
 if((end||won)&&best)record.scores[g.index]=g.score;
 if(end)record.lists=Math.max(record.lists,g.lists);
 save();sfx(won?'won':'lost');
 const heading=final?'¡Ganaste los 5 niveles!':won?'¡Llegaste a tiempo!':end?'¡Se terminó el tiempo!':'¡Cerró el súper!';
 const lead=won?'Pagaste con <b>'+Math.ceil(g.left)+' s</b> de sobra. '+(final?'¿Cuántas listas aguantás en Supervivencia?':'') :
 end?'Aguantaste <b>'+Math.floor(g.time)+' segundos</b>. Tu mejor marca es de '+record.lists+(record.lists===1?' lista.':' listas.') :
 g.complete?'Ya tenías todo. La próxima, <b>tocá Caja</b> para pagar antes del cierre.':'Juntaste <b>'+g.player.cart.length+' de '+g.list.length+' productos</b>. Probá ir primero por las ofertas.';
 const metrics='<div class="stats">'+stat(g.score,'Puntos')+stat(end?g.lists:g.total,end?'Listas':'Productos')+stat(g.bargains,'Ofertas')+'</div>';
 const ctas=won?action('next',final?'Supervivencia':'Siguiente nivel',final?'infinite':'play')+action('again','Volver a jugar','retry','secondary'):
 action('again','Reintentar','retry')+action('levels','Niveles','grid','secondary');
 dialog('result',icon(won?'trophy':'timer','win')+'<div class="eyebrow">'+g.level.name+((end||won)&&best?' · Récord':'')+'</div><h2 id="panelTitle">'+heading+'</h2><p>'+lead+'</p>'+metrics+ctas+goHome());
}
function handle(e){
 const btn=e.target.closest('button[data-cmd]');if(!btn||btn.disabled)return;
 const cmd=btn.dataset.cmd;
 wake();sfx('click');
 if(cmd==='close')dismiss();
 else if(cmd==='resume')close();
 else if(cmd==='next')start(game.index+1);
 else if(cmd==='again')start(game.index);
 else if(cmd==='home')home();
 else if(cmd==='help')help();
 else if(cmd==='levels'){home();actionMenu()}
 else if(cmd==='mute'){toggle();pause()}
 else if(cmd.startsWith('level'))start(Number(cmd.slice(5)));
}
async function init(){
 showSound();
 try{await Promise.all([load(),document.fonts.ready])}
 catch{put('start','Reintentar');$('start').disabled=false;$('start').onclick=()=>location.reload();return}
 loaded=true;home();
 for(const [id,fn] of Object.entries({help,choose:actionMenu,start:()=>start(record.unlocked),survive:()=>start(5),pauseBtn:pause})){
   $(id).disabled=false;$(id).onclick=()=>{wake();sfx('click');fn()};
 }
 $('cash').onclick=()=>choose(CAJA);$('sound').onclick=toggle;
 $('panel').onclick=handle;
 $('overlay').onclick=e=>{if(e.target===$('overlay')&&modal!=='result')dismiss()};
 $('shop').addEventListener('pointerdown',touch);
 window.addEventListener('keydown',keydown);
 window.addEventListener('keyup',e=>{held=held.filter(k=>k!==(e.key.length===1?e.key.toLowerCase():e.key))});
 window.addEventListener('blur',()=>{held=[]});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&game&&!modal&&!ready)pause()});
 let pending;
 new ResizeObserver(()=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(resize)}).observe($('app'));
 requestAnimationFrame(loop);
}
init();
