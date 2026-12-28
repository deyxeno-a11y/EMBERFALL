(()=>{'use strict';
const $=id=>document.getElementById(id);
const ui={fight:null,timer:null,paused:false,speed:2,result:null,onFinish:null,onClose:null,returnView:'atlas'};
let cards=new Map(),animToken=0;
const fmt=n=>Math.round(n).toLocaleString('ru-RU');
function node(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
function showView(view){
 $('atlas-view').hidden=view!=='atlas';$('team-view').hidden=view!=='team';$('battle-view').hidden=view!=='battle';$('collection-view').hidden=view!=='collection';$('gear-view').hidden=view!=='gear';$('bag-view').hidden=view!=='bag';$('dungeons-view').hidden=view!=='dungeons';
 for(const [name,id] of [['atlas','nav-atlas'],['team','nav-team'],['collection','nav-collection'],['gear','nav-gear'],['bag','nav-bag'],['dungeons','nav-dungeons']]){$(id).setAttribute('aria-pressed',String(name===view));$(id).disabled=view==='battle';}
}
function makeCard(c,combat){
 const el=node('article','ef-card '+(c.side||'ally')+(c.type==='boss'?' is-boss':'')+(c.id==='hero'?' is-hero':''));el.style.setProperty('--accent',c.color);
 const portrait=node('div','ef-portrait');
 const portraitSlots={hero:[0,0],tank:[50,0],mage:[100,0],rogue:[0,100],heal:[50,100],buff:[100,100],necro:[0,0,2],berserk:[50,0,2],frost:[100,0,2],ranger:[0,100,2],ward:[50,100,2],venom:[100,100,2],storm:[0,0,3],sand:[50,0,3],duelist:[100,0,3],alch:[0,100,3],moon:[50,100,3],voidknight:[100,100,3]};
 const slot=portraitSlots[c.id];
 if(slot&&c.side!=='enemy'){
  portrait.classList.add('has-art','portrait-'+c.id);
  const art=node('div','ef-art');art.style.setProperty('--cell-x',slot[0]+'%');art.style.setProperty('--cell-y',slot[1]+'%');
  if(slot[2]===2)art.classList.add('ef-art-new');if(slot[2]===3)art.classList.add('ef-art-third');art.setAttribute('role','img');art.setAttribute('aria-label','Портрет: '+c.name);
  const aura=node('div','ef-aura');aura.setAttribute('aria-hidden','true');
  const motes=node('div','ef-motes');motes.setAttribute('aria-hidden','true');for(let i=0;i<4;i++)motes.append(node('i'));
  portrait.append(art,aura,motes);
 }else portrait.append(node('i','ef-emblem',c.icon));
 if(c.id==='hero')portrait.append(node('span','ef-hero-label','Главный герой'));portrait.append(node('small','ef-role',c.role));el.append(portrait,node('strong','ef-name',c.name));
 if(combat){
  const hp=node('div','ef-hp'),fill=node('span');hp.append(fill);
  const hptext=node('small','ef-hptext');const meter=node('div','ef-meter'),mf=node('span');meter.append(mf);
  const status=node('small','ef-status');const floats=node('div','ef-floats');
  el.append(hp,hptext,meter,status,floats);
  cards.set(c.id,{el,fill,hptext,mf,status,floats});
 }else{
  el.append(node('small','ef-level','Ур. '+c.level+(c.id!=='hero'?' · '+('★'.repeat(c.rank||1)):'')),node('div','ef-statline','HP '+fmt(c.hp)+' · АТК '+fmt(c.atk)),node('div','ef-statline','ЗАЩ '+fmt(c.def)+' · СКР '+c.speed),node('small','ef-skills',c.basic+' · '+c.special));
 }
 return el;
}
function refresh(){
 if(!ui.fight)return;
 for(const c of [...ui.fight.allies,...ui.fight.enemies]){
  const x=cards.get(c.id);if(!x)continue;
  x.fill.style.width=(c.hp/c.maxHp*100)+'%';x.hptext.textContent=fmt(c.hp)+' / '+fmt(c.maxHp);
  x.mf.style.width=Math.min(100,c.meter)+'%';x.el.classList.toggle('dead',c.hp<=0);
  x.status.textContent=c.hp<=0?'Побеждён':[c.shield?'Щит '+fmt(c.shield):'',c.buff?'АТК ↑':'',c.phase?'Ярость':'',c.poison?'Яд '+c.poison:'',c.taunt?'Провокация':'',c.armorBreak?'ЗАЩ ↓':''].filter(Boolean).join(' · ')||('Навык '+(c.cd===0?'готов':c.cd));
 }
 $('ef-wave').textContent='Волна '+ui.fight.wave+' / '+ui.fight.maxWaves;
 $('ef-turn').textContent='Ход '+ui.fight.turn;
}
function mount(){
 cards.clear();$('ef-enemies').replaceChildren(...ui.fight.enemies.map(c=>makeCard(c,true)));
 $('ef-allies').replaceChildren(...ui.fight.allies.map(c=>makeCard(c,true)));refresh();
}
function addLog(str){
 const e=node('div','',str);$('ef-log').prepend(e);while($('ef-log').children.length>30)$('ef-log').lastChild.remove();
}
function skillFX(e,actor){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const arena=$('battle-view'),origin=cards.get(e.actor)?.el;if(!origin)return;const rect=arena.getBoundingClientRect(),a=origin.getBoundingClientRect(),type=e.skill==='Яд'?'venom':actor.type||'sweep';const palette={sweep:'#ffbc63',guard:'#a8d9ff',fire:'#ff7138',assassin:'#c69aff',heal:'#9cffb9',buff:'#75eaff',revive:'#61e8a2',berserk:'#ff465c',frost:'#a8eaff',volley:'#b8ef79',ward:'#ffe49a',venom:'#bc72f5',boss:'#ff6550',storm:'#8ceeff',sand:'#ffcc83',duelist:'#ff567a',alch:'#7dffad',moon:'#d5b6ff',voidknight:'#9168ff'};const color=palette[type]||'#ffcf88';const layer=node('div','ef-fx-layer');layer.style.setProperty('--fx',color);layer.style.setProperty('--duration',Math.max(180,650/ui.speed)+'ms');arena.append(layer);const center=r=>[r.left-rect.left+r.width/2,r.top-rect.top+r.height/2];const [ax,ay]=center(a);const targets=[...new Set(e.effects.map(h=>h.id))];for(const id of targets){const target=cards.get(id)?.el;if(!target)continue;const [tx,ty]=center(target.getBoundingClientRect());const support=e.effects.some(h=>h.id===id&&['heal','shield'].includes(h.kind))||['buff','moon','alch'].includes(type);const impact=node('div','ef-fx-impact fx-'+type+(e.special?' fx-special':'')+(support?' fx-support':''));impact.style.left=tx+'px';impact.style.top=ty+'px';layer.append(impact);if(e.special){const sigil=node('div','ef-fx-sigil fx-'+type);sigil.style.left=tx+'px';sigil.style.top=ty+'px';for(let j=0;j<3;j++){const ring=node('i','');ring.style.setProperty('--i',j);sigil.append(ring)}layer.append(sigil);if(['assassin','volley','fire','frost','storm','duelist','voidknight'].includes(type)){for(let j=0;j<3;j++){const shard=node('i','ef-fx-shard fx-'+type);shard.style.left=tx+'px';shard.style.top=ty+'px';shard.style.setProperty('--rot',(j*65-65)+'deg');shard.style.animationDelay=j*55+'ms';layer.append(shard)}}}const count=e.special?9:4;for(let i=0;i<count;i++){const p=node('i','ef-fx-particle');const angle=i/count*Math.PI*2;p.style.setProperty('--dx',Math.cos(angle)*(e.special?65:32)+'px');p.style.setProperty('--dy',Math.sin(angle)*(e.special?65:32)+'px');p.style.left=tx+'px';p.style.top=ty+'px';p.style.animationDelay=(i%3)*25+'ms';layer.append(p)}if(id!==e.actor){const beam=node('div','ef-fx-beam fx-'+type);beam.style.left=ax+'px';beam.style.top=ay+'px';beam.style.width=Math.hypot(tx-ax,ty-ay)+'px';beam.style.setProperty('--angle',Math.atan2(ty-ay,tx-ax)+'rad');layer.append(beam);if(['fire','frost','volley','venom','revive','buff','heal','storm','alch','moon'].includes(type)){const bolt=node('i','ef-fx-bolt fx-'+type);bolt.style.left=ax+'px';bolt.style.top=ay+'px';bolt.style.setProperty('--travel-x',(tx-ax)+'px');bolt.style.setProperty('--travel-y',(ty-ay)+'px');layer.append(bolt)}}}setTimeout(()=>layer.remove(),850)}
function action(e){
 const a=cards.get(e.actor);if(a){a.el.classList.remove('acting','cast');void a.el.offsetWidth;a.el.classList.add('acting');if(e.special)a.el.classList.add('cast');}
 const character=[...ui.fight.allies,...ui.fight.enemies].find(c=>c.id===e.actor);
 const attacker=cards.get(e.actor)?.el;const target=cards.get(e.effects.find(h=>h.kind==='damage'&&h.id!==e.actor)?.id)?.el;
 if(attacker&&typeof attacker.animate==='function'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const a=attacker.getBoundingClientRect(),b=target?.getBoundingClientRect();const dx=b?b.left+b.width/2-a.left-a.width/2:0,dy=b?b.top+b.height/2-a.top-a.height/2:0;const distance=Math.hypot(dx,dy)||1,melee=['sweep','guard','assassin','berserk','boss','duelist','sand','voidknight'].includes(character.type)&&!!target,reach=melee?Math.min(distance*.23,46):8;const vx=dx/distance*reach,vy=dy/distance*reach;attacker.getAnimations().filter(an=>an.id==='ef-strike').forEach(an=>an.cancel());const motion=attacker.animate([{transform:'translate(0,0) scale(1)',offset:0},{transform:'translate('+(-vx*.22)+'px,'+(-vy*.22)+'px) scale(.97)',offset:.19},{transform:'translate('+vx+'px,'+vy+'px) scale('+(e.special?1.09:1.045)+')',offset:.43},{transform:'translate('+vx*.3+'px,'+vy*.3+'px) scale(1.015)',offset:.65},{transform:'translate(0,0) scale(1)',offset:1}],{duration:Math.max(180,(e.special?760:510)/ui.speed),easing:'ease-in-out'});motion.id='ef-strike';}
 skillFX(e,character);
 $('ef-action').textContent=character.name+' · '+e.skill;
 $('ef-action').classList.toggle('special',e.special);
 addLog(character.name+' — '+e.skill);
 const grouped=new Map();
 for(const hit of e.effects){const arr=grouped.get(hit.id)||[];arr.push(hit);grouped.set(hit.id,arr);}
 for(const [id,hits] of grouped){
  const x=cards.get(id);if(!x)continue;const first=hits[0],isDamage=first.kind==='damage';
  x.el.classList.remove('impact','recover');void x.el.offsetWidth;x.el.classList.add(isDamage?'impact':'recover');
  const damage=hits.filter(h=>h.kind==='damage'),heal=hits.filter(h=>h.kind==='heal'),others=hits.filter(h=>h.kind!=='damage'&&h.kind!=='heal');const parts=[];if(damage.length)parts.push(damage.length===1?damage[0].text:'−'+damage.reduce((sum,h)=>sum+h.amount,0)+' ×'+damage.length);if(heal.length)parts.push(heal.length===1?heal[0].text:'+'+heal.reduce((sum,h)=>sum+h.amount,0));parts.push(...others.map(h=>h.text));const label=node('b','ef-float '+first.kind+(hits.some(h=>h.crit)?' crit':''),parts.join(' · '));
  x.floats.replaceChildren(label);if(isDamage&&x.el.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const p=x.el.querySelector('.ef-portrait');if(p)p.animate([{transform:'translateX(0)',filter:'brightness(1)'},{transform:'translateX(-3px)',filter:'brightness(1.65)'},{transform:'translateX(3px)',filter:'brightness(.85)'},{transform:'translateX(0)',filter:'brightness(1)'}],{duration:Math.max(130,320/ui.speed),delay:Math.max(40,140/ui.speed)});}
 }
 refresh();
}
function schedule(delay){
 clearTimeout(ui.timer);if(ui.paused||!ui.fight||ui.result)return;
 const token=animToken;ui.timer=setTimeout(()=>{if(token===animToken)tick();},delay);
}
function tick(){
 if(ui.paused||!ui.fight||ui.result)return;
 const e=ui.fight.step();
 if(e.kind==='end'){finish(e.result,e.reason);return;}
 if(e.kind==='wave'){mount();$('ef-action').textContent='Следующая волна!';addLog('Волна '+e.wave);schedule(850/ui.speed);return;}
 action(e);schedule((e.special?850:560)/ui.speed);
}
function finish(result,reason=''){
 if(ui.result)return;
 clearTimeout(ui.timer);ui.result=result;ui.paused=false;
 const reward=ui.onFinish?.(result)||{};
 $('ef-pause').disabled=true;$('ef-retreat').disabled=true;
 $('ef-result').hidden=false;$('ef-result-title').textContent=result==='win'?'Победа':result==='retreat'?'Отступление':'Поражение';
 $('ef-result-title').className=result==='win'?'win':'loss';
 $('ef-result-text').textContent=result==='win'?'+'+fmt(reward.gold||0)+' золота · +'+fmt(reward.xp||0)+' опыта герою и картам':reason||'Награды не получены. Можно повторить этап.';
 const loot=$('ef-drop');loot.replaceChildren();loot.hidden=!(result==='win'&&reward.drop);
 if(!loot.hidden){const d=reward.drop;loot.append(node('strong','ef-drop-title',d.isNew?'Новая карточка!':'Осколок карточки +1'),node('span','ef-drop-name',d.name));if(d.isNew){const t=window.EmberBattle.ROSTER.find(x=>x.id===d.id);if(t)loot.append(makeCard(window.EmberBattle.allyStats(t,1,0,1),false));}const go=node('button','btn','Открыть коллекцию');go.onclick=()=>{close();window.emberfallRenderCollection?.();showView('collection')};loot.append(go);}
 const gearLoot=$('ef-gear-drop');gearLoot.replaceChildren();gearLoot.hidden=!(result==='win'&&reward.items?.length);
 if(!gearLoot.hidden){gearLoot.append(node('strong','ef-drop-title','Добыча'));for(const entry of reward.items){gearLoot.append(EmberGearUI.itemTile(entry.item));if(entry.sold)gearLoot.append(node('small','sub','Рюкзак полон · продано за '+entry.sold+' зол.'));}const go=node('button','btn','В рюкзак');go.onclick=()=>{close();window.emberfallRenderBag?.(true);showView('bag')};gearLoot.append(go);}
 $('ef-action').textContent=result==='win'?'Враг разгромлен!':'Бой завершён';
 addLog($('ef-result-title').textContent);
 $('ef-return').focus({preventScroll:true});
}
function close(){clearTimeout(ui.timer);animToken++;ui.fight=null;ui.result=null;showView(ui.returnView);ui.onClose?.();$(ui.returnView==='dungeons'?'nav-dungeons':'start-stage').focus({preventScroll:true});}
function start(opts){
 if(ui.fight)return false;
 ui.fight=window.EmberBattle.makeBattle(opts);ui.onFinish=opts.onFinish;ui.onClose=opts.onClose;ui.returnView=opts.dungeon?'dungeons':'atlas';$('ef-return').textContent=opts.dungeon?'В подземелья':'В Атлас';
 ui.result=null;ui.paused=false;animToken++;$('ef-title').textContent=opts.name;$('ef-result').hidden=true;
 $('ef-log').replaceChildren();$('ef-action').textContent='Бой начинается';$('ef-pause').disabled=false;$('ef-pause').textContent='Пауза';$('ef-retreat').disabled=false;$('ef-retreat').textContent='Отступить';$('ef-speed').textContent='×'+ui.speed;showView('battle');mount();window.scrollTo(0,0);schedule(650);return true;
}
function chooseAlly(title,ids,select){const dialog=document.createElement('dialog');dialog.className='ef-ally-dialog';const head=node('h2','',title),grid=node('div','ef-ally-options');for(const id of ids){const t=EmberBattle.ROSTER.find(c=>c.id===id);if(!t)continue;const b=node('button','ef-collection-btn');b.type='button';b.append(makeCard(EmberBattle.allyStats(t,1,0,1),false));b.onclick=()=>{dialog.close();select(id)};grid.append(b)}const cancel=node('button','btn','Отмена');cancel.onclick=()=>dialog.close();if(!ids.length)grid.append(node('p','','Нет свободных полученных героев. Новых героев можно получить в боях или снять с другого места в отряде.'));dialog.append(head,grid,cancel);dialog.addEventListener('close',()=>dialog.remove());document.body.append(dialog);dialog.showModal();}
function team(levels,heroBonus=0,progress={},formation=window.EmberBattle.STARTERS,gear={},owned=[],replace=()=>{}){
 $('ef-team-cards').replaceChildren(...['hero',...window.EmberBattle.validFormation(formation)].map(id=>window.EmberBattle.ROSTER.find(t=>t.id===id)).map(t=>{
  const data=window.EmberBattle.allyStats(t,levels[t.id]||1,t.id==='hero'?heroBonus:0,progress[t.id]?.rank||1,gear[t.id]),card=makeCard(data,false);const xp=Math.max(0,Number(progress[t.id]?.xp)||0),max=data.level*30,bar=node('div','ef-meter'),fill=node('span');fill.style.width=Math.min(100,xp/max*100)+'%';bar.append(fill);card.append(bar,node('small','ef-hptext','Опыт '+fmt(xp)+' / '+fmt(max)));if(t.id!=='hero'){const choices=owned.filter(id=>!formation.includes(id));const change=node('button','ef-collection-btn','Заменить');change.onclick=()=>chooseAlly('Кого поставить вместо '+t.name+'?',choices,id=>replace(t.id,id));const remove=node('button','ef-collection-btn','Снять');remove.onclick=()=>replace(t.id,null);card.append(change,remove);}return card;
 }));const grid=$('ef-team-cards');for(let i=formation.length;i<5;i++){const empty=node('article','ef-card ef-empty-slot');empty.append(node('strong','','Свободное место'));const add=node('button','ef-collection-btn','Поставить героя');add.onclick=()=>chooseAlly('Выбери героя',owned.filter(id=>!formation.includes(id)),id=>replace(null,id));empty.append(add);grid.append(empty);}}
function collection(data){
 const {owned,formation,progress,replace,upgrade,gear={}}=data,cat=window.EmberBattle.ROSTER.filter(t=>t.id!=='hero');
 $('ef-collection-count').textContent=owned.length+' / '+cat.length;
 const picker=$('ef-collection-picker');picker.hidden=true;picker.replaceChildren();
 $('ef-collection-cards').replaceChildren(...cat.map(t=>{
  const has=owned.includes(t.id),inTeam=formation.includes(t.id),p=progress[t.id]||{lvl:1,xp:0,rank:1,shards:0};
  const card=makeCard(window.EmberBattle.allyStats(t,p.lvl,0,p.rank,gear[t.id]),false);
  card.classList.add('ef-collect-card');if(!has)card.classList.add('unowned');
  const rarity=node('small','ef-rarity '+(t.rarity||'starter'),t.rarity==='epic'?'Эпическая':t.rarity==='rare'?'Редкая':'Стартовая');card.append(rarity);
  if(t.description)card.append(node('small','ef-description',t.description));
  if(!has){card.append(node('div','ef-locked-label','Не получена'));return card;}
  if(inTeam){card.append(node('div','ef-inteam','В отряде'));const remove=node('button','ef-collection-btn','Снять');remove.onclick=()=>replace(t.id,null);card.append(remove);}
  else {const add=node('button','ef-collection-btn','В отряд');add.onclick=()=>{
   if(formation.length<5)replace(null,t.id);else chooseAlly('Кого заменить на '+t.name+'?',formation,id=>replace(id,t.id));};card.append(add);}
  const rank=p.rank||1,shards=p.shards||0;card.append(node('small','ef-shards','Осколки: '+shards+(rank<5?' / '+(rank+1):'')));
  if(rank<5){const up=node('button','ef-collection-btn upgrade-card','Повысить звезду');up.disabled=shards<rank+1;up.onclick=()=>upgrade(t.id);card.append(up);}
  else card.append(node('small','ef-inteam','Максимум звёзд'));
  return card;
 }));
}
$('nav-atlas').onclick=()=>{if(!ui.fight)showView('atlas')};$('nav-team').onclick=()=>{if(!ui.fight){window.emberfallRenderTeam?.();showView('team')}};
$('nav-collection').onclick=()=>{if(!ui.fight){window.emberfallRenderCollection?.();showView('collection')}};
$('nav-gear').onclick=()=>{if(!ui.fight){window.emberfallRenderGear?.();showView('gear')}};
$('nav-bag').onclick=()=>{if(!ui.fight){window.emberfallRenderBag?.();showView('bag')}};
$('nav-dungeons').onclick=()=>{if(!ui.fight){window.emberfallRenderDungeons?.();showView('dungeons')}};
$('ef-pause').onclick=()=>{if(!ui.fight||ui.result)return;ui.paused=!ui.paused;$('ef-pause').textContent=ui.paused?'Продолжить':'Пауза';if(ui.paused)clearTimeout(ui.timer);else schedule(80)};
$('ef-speed').onclick=()=>{ui.speed=ui.speed===1?2:ui.speed===2?4:1;$('ef-speed').textContent='×'+ui.speed;};
$('ef-retreat').onclick=()=>{if(!ui.fight||ui.result)return;if($('ef-retreat').textContent==='Подтвердить'){finish('retreat');return;}$('ef-retreat').textContent='Подтвердить';const token=animToken;setTimeout(()=>{if(token===animToken&&!ui.result)$('ef-retreat').textContent='Отступить'},3000)};
$('ef-return').onclick=close;
window.EmberBattleUI={start,team,collection,abort(){if(ui.fight){clearTimeout(ui.timer);animToken++;ui.fight=null;ui.result=null;showView('atlas');}},showView};
})();


