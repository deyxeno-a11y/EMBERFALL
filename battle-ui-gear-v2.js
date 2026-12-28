(()=>{'use strict';
const $=id=>document.getElementById(id);
const ui={fight:null,timer:null,paused:false,speed:1,result:null,onFinish:null,onClose:null,returnView:'atlas'};
let cards=new Map(),animToken=0,impactTimer=0,nextTickAt=0;
const fmt=n=>Math.round(n).toLocaleString('ru-RU');
function node(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
function showView(view){
 $('atlas-view').hidden=view!=='atlas';$('team-view').hidden=view!=='team';$('battle-view').hidden=view!=='battle';$('collection-view').hidden=view!=='collection';$('gear-view').hidden=view!=='gear';$('bag-view').hidden=view!=='bag';$('dungeons-view').hidden=view!=='dungeons';$('winter-view').hidden=view!=='winter';
 for(const [name,id] of [['atlas','nav-atlas'],['team','nav-team'],['collection','nav-collection'],['gear','nav-gear'],['bag','nav-bag'],['dungeons','nav-dungeons'],['winter','nav-winter']]){$(id).setAttribute('aria-pressed',String(name===view));$(id).disabled=view==='battle';}
}
function makeCard(c,combat){
 const el=node('article','ef-card '+(c.side||'ally')+(c.type==='boss'||c.storyBoss?' is-boss':'')+(c.id==='hero'?' is-hero':''));el.style.setProperty('--accent',c.color);if(c.side!=='enemy'&&c.id!=='hero')el.dataset.rarity=c.rarity||'common';if(c.collection==='winter')el.dataset.collection='winter';
 const portrait=node('div','ef-portrait');
 const portraitSlots={hero:[0,0],tank:[50,0],mage:[100,0],rogue:[0,100],heal:[50,100],buff:[100,100],necro:[0,0,2],berserk:[50,0,2],frost:[100,0,2],ranger:[0,100,2],ward:[50,100,2],venom:[100,100,2],storm:[0,0,3],sand:[50,0,3],duelist:[100,0,3],alch:[0,100,3],moon:[50,100,3],voidknight:[100,100,3],phoenix:[0,0,4],inquisitor:[50,0,4],druid:[100,0,4],runesmith:[0,100,4],specter:[50,100,4],oracle:[100,100,4],squire:[0,0,5],sentinel:[50,0,5],ember:[100,0,5],scout:[0,100,5],medic:[50,100,5],bard:[100,100,5],blade:[0,0,6],hunter:[50,0,6],ice:[100,0,6],monk:[0,100,6],raider:[50,100,6],herbalist:[100,100,6],smith:[0,0,7],witch:[100,0,7],winter_frostfather:[0,0,8],winter_maiden:[50,0,8],winter_nutcracker:[100,0,8],winter_stag:[0,100,8],winter_ginger:[50,100,8],winter_fairy:[100,100,8],winter_grimm:[0,0,9]};
 const slot=portraitSlots[c.id];
 if(slot&&c.side!=='enemy'){
  portrait.classList.add('has-art','portrait-'+c.id);
  const art=node('div','ef-art');art.style.setProperty('--cell-x',slot[0]+'%');art.style.setProperty('--cell-y',slot[1]+'%');
  if(slot[2]===2)art.classList.add('ef-art-new');if(slot[2]===3)art.classList.add('ef-art-third');if(slot[2]===4)art.classList.add('ef-art-fourth');if(slot[2]>=5&&slot[2]<=7)art.classList.add('ef-art-common-'+slot[2]);if(slot[2]===8)art.classList.add('ef-art-winter');if(slot[2]===9)art.classList.add('ef-art-finalwinter');art.setAttribute('role','img');art.setAttribute('aria-label','Портрет: '+c.name);
  const aura=node('div','ef-aura');aura.setAttribute('aria-hidden','true');
  const motes=node('div','ef-motes');motes.setAttribute('aria-hidden','true');for(let i=0;i<4;i++)motes.append(node('i'));
  portrait.append(art,aura,motes);if(c.collection==='winter'){const mark=node('span','ef-winter-mark','❄');mark.setAttribute('aria-label','Новогодняя карта');portrait.append(mark);}
 }else if(c.storyArt!==undefined){portrait.classList.add('has-art','story-enemy-portrait');const art=node('div','ef-art story-boss-art');art.style.setProperty('--story-x',(c.storyArt%3)*50+'%');art.style.setProperty('--story-y',Math.floor(c.storyArt/3)*100+'%');art.style.setProperty('--accent',c.color);art.setAttribute('role','img');art.setAttribute('aria-label',c.name);portrait.append(art,node('span','story-enemy-sigil',c.icon));}else portrait.append(node('i','ef-emblem',c.icon));
 if(c.id==='hero')portrait.append(node('span','ef-hero-label','Главный герой'));portrait.append(node('small','ef-role',c.role));el.append(portrait,node('strong','ef-name',c.name));
 if(combat){
  const hp=node('div','ef-hp'),fill=node('span'),shieldFill=node('i','ef-shield-fill');hp.append(fill,shieldFill);
  const hptext=node('small','ef-hptext');const meter=node('div','ef-meter'),mf=node('span');meter.append(mf);
  const status=node('small','ef-status');const floats=node('div','ef-floats');
  el.append(hp,hptext,meter,status,floats);
  cards.set(c.id,{el,fill,shieldFill,hptext,mf,status,floats,portrait});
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
  x.shieldFill.style.width=Math.min(100,c.shield/c.maxHp*100)+'%';
  const statuses=c.hp<=0?[]:[
    [c.shield,'shield','⛨','Щит '+fmt(c.shield)], [c.buff,'buff','↑','Атака ↑'], [c.fortify,'buff','⛨','Защита ↑'], [c.focus,'buff','✦','Крит ↑'], [c.regen,'heal','✚','Регенерация '+c.regen], [c.taunt,'shield','◎','Провокация'], [c.phase,'debuff','!','Ярость'], [c.poison,'debuff','☣','Яд '+c.poison], [c.slow,'debuff','↓','Скорость ↓'], [c.armorBreak,'debuff','⇩','Защита ↓'], [c.weaken,'debuff','↓','Атака −20% · '+c.weaken]
  ].filter(s=>s[0]);
  x.el.classList.toggle('has-shield',c.hp>0&&c.shield>0);x.el.classList.toggle('has-buff',statuses.some(s=>s[1]==='buff'||s[1]==='heal'));x.el.classList.toggle('has-debuff',statuses.some(s=>s[1]==='debuff'));
  const key=c.hp<=0?'dead':statuses.map(s=>s[3]).join('|')||'cd'+c.cd;
  if(x.status.dataset.key!==key){x.status.dataset.key=key;x.status.replaceChildren();if(c.hp<=0)x.status.textContent='Побеждён';else if(!statuses.length)x.status.textContent=c.cd===0?'Навык готов':'Навык '+c.cd;else for(const s of statuses){const p=node('span','ef-status-chip '+s[1],s[2]+' '+s[3]);p.title=s[3];x.status.append(p);}}
 }
 $('ef-wave').textContent='Волна '+ui.fight.wave+' / '+ui.fight.maxWaves;
 $('ef-turn').textContent='Ход '+ui.fight.turn;
}
function mount(){
 clearFX();cards.clear();$('ef-enemies').replaceChildren(...ui.fight.enemies.map(c=>makeCard(c,true)));
 $('ef-allies').replaceChildren(...ui.fight.allies.map(c=>makeCard(c,true)));refresh();
}
function addLog(str){
 const e=node('div','',str);$('ef-log').prepend(e);while($('ef-log').children.length>30)$('ef-log').lastChild.remove();
}
const motionReduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const SKILL_COLORS={sweep:'#ffbc63',guard:'#a8d9ff',fire:'#ff7138',assassin:'#c69aff',heal:'#9cffb9',buff:'#75eaff',revive:'#61e8a2',berserk:'#ff465c',frost:'#a8eaff',volley:'#b8ef79',ward:'#ffe49a',venom:'#bc72f5',boss:'#ff6550',storm:'#8ceeff',sand:'#ffcc83',duelist:'#ff567a',alch:'#7dffad',moon:'#d5b6ff',voidknight:'#9168ff',phoenix:'#ffab42',inquisitor:'#d7b9ff',druid:'#86f9a3',runesmith:'#70d8ff',specter:'#cbb0ff',oracle:'#ffe38d',winter_guardian:'#9ce1ff',winter_witch:'#c6a4ff',winter_knight:'#8cacc7',winter_dragon:'#6ae5ff',winter_queen:'#e1f5ff'};
const EFFECT_COLORS={damage:'#ff694f',crit:'#ffcf63',heal:'#6cff9b',shield:'#75d9ff',buff:'#f7d576',debuff:'#c68aff'};
const MELEE=new Set(['sweep','guard','assassin','berserk','boss','duelist','sand','voidknight','phoenix','inquisitor','runesmith','specter']);
function clearFX(){window.EmberCombatFX?.clear();clearTimeout(impactTimer);impactTimer=0;const a=$('battle-view');a.querySelectorAll('.ef-fx-layer,.ef-contact').forEach(n=>n.remove());}
function resetAction(){for(const x of cards.values()){x.el.classList.remove('acting','cast','impact','recover','fx-target');x.floats.replaceChildren();x.portrait.querySelectorAll('.ef-contact').forEach(n=>n.remove());}}
function effectKind(hits){return hits.some(h=>h.kind==='damage'&&(h.amount>0||!h.blocked))?(hits.some(h=>h.crit)?'crit':'damage'):hits.some(h=>h.kind==='damage'&&h.blocked)||hits.some(h=>h.kind==='shield')?'shield':hits.some(h=>h.kind==='heal')?'heal':hits.some(h=>h.kind==='debuff')?'debuff':'buff';}
function travelFX(e,character,grouped,timing){
 if(motionReduced())return;
 const arena=$('battle-view'),source=cards.get(e.actor)?.portrait;if(!source)return;
 const r=arena.getBoundingClientRect(),rect=source.getBoundingClientRect(),ax=rect.left-r.left+rect.width/2,ay=rect.top-r.top+rect.height/2;
 const layer=node('div','ef-fx-layer ef-travel-layer');arena.append(layer);
 const type=character.type||'sweep';
 for(const [id,hits] of grouped){const x=cards.get(id);if(!x||id===e.actor)continue;
  const dest=x.portrait.getBoundingClientRect(),tx=dest.left-r.left+dest.width/2,ty=dest.top-r.top+dest.height/2,category=effectKind(hits);
  const support=!hits.some(h=>h.kind==='damage');const holiday=character.collection==='winter';const color=holiday&&e.special?character.color:support?EFFECT_COLORS[category]:SKILL_COLORS[type]||EFFECT_COLORS[category];
  const beam=node('i','ef-trail '+(support?'support':'attack')+' fx-'+type+(holiday&&e.special?' fx-winter':''));
  beam.style.cssText='left:'+ax+'px;top:'+ay+'px;width:'+Math.hypot(tx-ax,ty-ay)+'px;--angle:'+Math.atan2(ty-ay,tx-ax)+'rad;--fx:'+color+';--flight:'+timing+'ms';layer.append(beam);
  const bolt=node('i','ef-flight-bolt '+(support?'support':'attack')+' fx-'+type+(holiday&&e.special?' fx-winter':''));
  bolt.style.cssText='left:'+ax+'px;top:'+ay+'px;--travel-x:'+(tx-ax)+'px;--travel-y:'+(ty-ay)+'px;--fx:'+color+';--flight:'+timing+'ms';layer.append(bolt);
 }
 setTimeout(()=>layer.remove(),timing+100);
}
function animateAttacker(e,character,target,timing){
 const attacker=cards.get(e.actor)?.el;if(!attacker)return;attacker.classList.add('acting');if(e.special)attacker.classList.add('cast');
 if(motionReduced()||!attacker.animate)return;
 const a=attacker.getBoundingClientRect(),b=target?.getBoundingClientRect(),dx=b?b.left+b.width/2-a.left-a.width/2:0,dy=b?b.top+b.height/2-a.top-a.height/2:0,dist=Math.hypot(dx,dy)||1;
 const melee=MELEE.has(character.type)&&!!b,reach=melee?Math.min(dist*.34,72):b?9:0,vx=dx/dist*reach,vy=dy/dist*reach;
 attacker.getAnimations().filter(an=>an.id==='ef-strike').forEach(an=>an.cancel());
 const motion=attacker.animate([{transform:'translate(0,0) scale(1)'},{transform:'translate('+(-vx*.26)+'px,'+(-vy*.26)+'px) scale(.96)',offset:.16},{transform:'translate('+vx+'px,'+vy+'px) scale('+(e.special?1.12:1.06)+')',offset:.44},{transform:'translate('+vx*.21+'px,'+vy*.21+'px) scale(1.02)',offset:.68},{transform:'translate(0,0) scale(1)'}],{duration:timing,easing:'ease-in-out'});motion.id='ef-strike';
}
function contact(x,kind,type,special,duration){
 if(motionReduced())return;
 const ring=node('div','ef-contact '+kind+' fx-'+type+(special?' special':''));ring.style.setProperty('--feedback',EFFECT_COLORS[kind]);ring.style.setProperty('--contact-time',duration+'ms');
 const halo=node('i','ef-contact-ring'),symbol=node('i','ef-contact-symbol',kind==='heal'?'✚':kind==='shield'?'⛨':kind==='buff'?'↑':kind==='debuff'?'↓':kind==='crit'?'✦':'');ring.append(halo,symbol);
 if(kind==='damage'||kind==='crit'){const slash=node('i','ef-contact-slash');ring.append(slash);if(special){const s=node('i','ef-contact-slash second');ring.append(s);}}
 x.portrait.append(ring);setTimeout(()=>ring.remove(),duration+80);
 if(x.portrait.animate){const damage=kind==='damage'||kind==='crit',key=damage?[{transform:'translateX(0)',filter:'brightness(1)'},{transform:'translateX(-4px)',filter:'brightness(1.7)'},{transform:'translateX(4px)',filter:'brightness(.8)'},{transform:'translateX(0)',filter:'brightness(1)'}]:[{filter:'brightness(1)'},{filter:'brightness(1.45)'},{filter:'brightness(1)'}];x.portrait.animate(key,{duration:Math.min(400,duration),easing:'ease-out'});}
}
function showFeedback(x,hits,type,special,duration,cinematic=false){
 const kind=effectKind(hits),damage=hits.filter(h=>h.kind==='damage'),heal=hits.filter(h=>h.kind==='heal'),shield=hits.filter(h=>h.kind==='shield');
 const parts=[],sum=(arr,k)=>arr.reduce((n,h)=>n+(h[k]||0),0),critical=damage.some(h=>h.crit);
 if(damage.length){const n=sum(damage,'amount');if(n>0||!sum(damage,'blocked'))parts.push([critical?'crit':'damage',(critical?'КРИТ ':'')+'−'+fmt(n)+(damage.length>1?' ×'+damage.length:'')]);if(sum(damage,'blocked'))parts.push(['shield','БЛОК '+fmt(sum(damage,'blocked'))]);}
 if(heal.length){const n=sum(heal,'amount');if(n>0||heal.some(h=>h.tag==='revive'))parts.push(['heal',(heal.some(h=>h.tag==='revive')?'ВОСКРЕШЕНИЕ +':'+')+fmt(n)]);}
 if(shield.length&&sum(shield,'amount')>0)parts.push(['shield','ЩИТ +'+fmt(sum(shield,'amount'))]);
 for(const h of hits.filter(h=>h.kind==='buff'||h.kind==='debuff'))parts.push([h.kind,h.text]);
 if(!parts.length)return;
 x.el.classList.add('fx-target');x.floats.replaceChildren();const stack=node('div','ef-feedback-stack');stack.style.setProperty('--feedback-time',duration+'ms');
 for(const [k,label] of parts){const p=node('b','ef-feedback '+k,label);stack.append(p);}
 x.floats.append(stack);if(!cinematic){contact(x,kind,type,special,duration);if(parts.some(p=>p[0]==='debuff')&&kind!=='debuff')contact(x,'debuff',type,special,duration);}else if(x.portrait.animate&&!motionReduced()){const damage=kind==='damage'||kind==='crit';x.portrait.animate(damage?[{transform:'translate(0,0)'},{transform:'translate(-4px,1px)'},{transform:'translate(4px,-2px)'},{transform:'translate(0,0)'}]:[{filter:'brightness(1)'},{filter:'brightness(1.35)'},{filter:'brightness(1)'}],{duration:Math.min(240,duration),easing:'ease-out'});}
}
function action(e){
 resetAction();const character=[...ui.fight.allies,...ui.fight.enemies].find(c=>c.id===e.actor);if(!character)return 300;
 const grouped=new Map();for(const h of e.effects){const arr=grouped.get(h.id)||[];arr.push(h);grouped.set(h.id,arr);}
 const speed=ui.speed,span=Math.max(300,Math.round((e.special?1120:760)/speed)),impact=Math.max(70,Math.round(span*.52)),visible=Math.max(300,span-impact+100);
 const target=cards.get(e.effects.find(h=>h.kind==='damage'&&h.id!==e.actor)?.id)?.el;
 const selfOnly=e.skill==='Яд';if(!selfOnly)animateAttacker(e,character,target,span);const cinematic=window.EmberCombatFX?.play($('battle-view'),e,character,grouped,cards,selfOnly?0:impact,span);if(!cinematic&&!selfOnly)travelFX(e,character,grouped,impact);
 $('ef-action').textContent=character.name+' · '+e.skill;$('ef-action').classList.toggle('special',e.special);
 addLog(character.name+' — '+e.skill);
 const token=animToken;clearTimeout(impactTimer);
 const apply=()=>{impactTimer=0;if(token!==animToken||!ui.fight||ui.result)return;for(const [id,hits] of grouped){const x=cards.get(id);if(x)showFeedback(x,hits,character.type,e.special,visible,cinematic);}refresh();};
 if(motionReduced())apply();else impactTimer=setTimeout(apply,selfOnly?0:impact);
 return span;
}
function schedule(delay){
 clearTimeout(ui.timer);if(ui.paused||!ui.fight||ui.result)return;
 nextTickAt=performance.now()+delay;const token=animToken;ui.timer=setTimeout(()=>{if(token===animToken)tick();},delay);
}
function tick(){
 if(ui.paused||!ui.fight||ui.result)return;
 const e=ui.fight.step();
 if(e.kind==='end'){finish(e.result,e.reason);return;}
 if(e.kind==='wave'){mount();$('ef-action').textContent='Следующая волна!';addLog('Волна '+e.wave);schedule(850/ui.speed);return;}
 const span=action(e);schedule(span);
}
async function finish(result,reason=''){
 if(ui.result)return;
 clearTimeout(ui.timer);clearFX();refresh();ui.result=result;ui.paused=false;
 const token=animToken;let reward={};
 $('ef-pause').disabled=true;$('ef-retreat').disabled=true;$('ef-action').textContent='Сервер проверяет бой…';
 try{reward=await ui.onFinish?.(result)||{};if(token!==animToken||!ui.fight)return;result=reward.serverResult||result;ui.result=result;}
 catch(e){if(token!==animToken||!ui.fight)return;result='error';ui.result=result;reason=e.message+' · вернитесь в предыдущий раздел и продолжите бой.';}

 $('ef-pause').disabled=true;$('ef-retreat').disabled=true;
 $('ef-result').hidden=false;$('ef-result-title').textContent=result==='win'?'Победа':result==='retreat'?'Отступление':result==='error'?'Связь с сервером':'Поражение';
 $('ef-result-title').className=result==='win'?'win':'loss';
 $('ef-result-text').textContent=result==='win'?(reward.story?'❄ +'+fmt(reward.story.snow)+' снежинок · '+(reward.story.first?'Глава пройдена впервые':'Повторная победа'):'+'+fmt(reward.gold||0)+' золота · +'+fmt(reward.xp||0)+' опыта герою и картам'):reason||'Награды не получены. Можно повторить этап.';
 const loot=$('ef-drop');loot.replaceChildren();loot.hidden=!(result==='win'&&(reward.drop||reward.fragments));
 if(!loot.hidden&&reward.fragments){const f=reward.fragments;loot.append(node('div','ef-fragment-reward','🧩 Части сундука: +'+f.count+' ('+({common:'обычный',rare:'редкий',epic:'эпический'}[f.tier]||f.tier)+')'));}
 if(!loot.hidden&&reward.drop?.chest){const tier=reward.drop.chest;loot.append(node('strong','ef-drop-title','🎁 Получен сундук призыва!'),node('span','ef-drop-name',({common:'Обычный',rare:'Редкий',epic:'Эпический'}[tier]||'')+' сундук'));const go=node('button','btn','Открыть в разделе «Призыв»');go.onclick=()=>{close();window.emberCardsSection='summon';window.emberfallRenderCollection?.();showView('collection');};loot.append(go);}else if(!loot.hidden&&reward.drop){const d=reward.drop;loot.append(node('strong','ef-drop-title',d.isNew?'Новая карточка!':'Осколок карточки +1'),node('span','ef-drop-name',d.name));if(d.isNew){const t=window.EmberBattle.ROSTER.find(x=>x.id===d.id);if(t)loot.append(makeCard(window.EmberBattle.allyStats(t,1,0,1),false));}const go=node('button','btn','Открыть коллекцию');go.onclick=()=>{close();window.emberfallRenderCollection?.();showView('collection')};loot.append(go);}
 const seasonal=$('ef-winter-drop');if(seasonal){seasonal.replaceChildren();seasonal.hidden=!(result==='win'&&reward.winter);if(!seasonal.hidden){const w=reward.winter;seasonal.append(node('strong','ef-drop-title',w.drop?(w.drop.isNew?'❄ Новогодняя карта!':'❄ Новогодний осколок +1'):'❄ Зимняя коллекция'));if(w.drop){const t=window.EmberBattle.ROSTER.find(x=>x.id===w.drop.id);seasonal.append(node('span','ef-drop-name',w.drop.name));if(w.drop.isNew&&t)seasonal.append(makeCard(window.EmberBattle.allyStats(t,1,0,1),false));}seasonal.append(node('small','ef-winter-progress-text',w.done?'Все карты улучшены':'Победы: '+w.progress+' / 3'));const go=node('button','btn','Новогодняя коллекция');go.type='button';go.onclick=()=>{close();collectionFilter='winter';window.emberfallRenderCollection?.();showView('collection')};seasonal.append(go);}}
 const storyLoot=$('ef-story-drop');if(storyLoot){storyLoot.replaceChildren();storyLoot.hidden=!(result==='win'&&reward.story);if(!storyLoot.hidden){const r=reward.story,c=window.EmberWinterStory?.chapters[r.chapter-1];if(c){storyLoot.append(node('strong','ef-drop-title',r.first?(r.cleared===5?'Проклятие снято!':'Глава завершена'): 'Повторная победа'));if(r.first){for(const [speaker,line] of c.after){const item=node('div','story-battle-dialogue');item.append(node('b','',speaker),node('p','',line));storyLoot.append(item)}}else storyLoot.append(node('p','','Снежинки начислены в событийный кошелёк.'));}}}
 const gearLoot=$('ef-gear-drop');gearLoot.replaceChildren();gearLoot.hidden=!(result==='win'&&reward.items?.length);
 if(!gearLoot.hidden){gearLoot.append(node('strong','ef-drop-title','Добыча'));for(const entry of reward.items){gearLoot.append(EmberGearUI.itemTile(entry.item));if(entry.sold)gearLoot.append(node('small','sub','Рюкзак полон · продано за '+entry.sold+' зол.'));}const go=node('button','btn','В рюкзак');go.onclick=()=>{close();window.emberfallRenderBag?.(true);showView('bag')};gearLoot.append(go);}
 $('ef-action').textContent=result==='win'?'Враг разгромлен!':'Бой завершён';
 addLog($('ef-result-title').textContent);
 $('ef-return').focus({preventScroll:true});
}
function close(){clearTimeout(ui.timer);clearFX();animToken++;ui.fight=null;ui.result=null;showView(ui.returnView);ui.onClose?.();$(ui.returnView==='winter'?'story-start':ui.returnView==='dungeons'?'nav-dungeons':'start-stage').focus({preventScroll:true});}
function start(opts){
 if(ui.fight)return false;
 ui.fight=window.EmberBattle.makeBattle(opts);ui.onFinish=opts.onFinish;ui.onClose=opts.onClose;ui.returnView=opts.story?'winter':opts.dungeon?'dungeons':'atlas';$('battle-view').classList.toggle('winter-story-battle',!!opts.story);$('ef-return').textContent=opts.story?'К сюжету':opts.dungeon?'В подземелья':'В Атлас';
 ui.result=null;ui.paused=false;animToken++;$('ef-title').textContent=opts.name;$('ef-result').hidden=true;
 $('ef-log').replaceChildren();$('ef-action').textContent='Бой начинается';$('ef-pause').disabled=false;$('ef-pause').textContent='Пауза';$('ef-retreat').disabled=false;$('ef-retreat').textContent='Отступить';$('ef-speed').textContent='×'+ui.speed;showView('battle');mount();window.scrollTo(0,0);schedule(650);return true;
}
function chooseAlly(title,ids,select){const dialog=document.createElement('dialog');dialog.className='ef-ally-dialog';const head=node('h2','',title),grid=node('div','ef-ally-options');for(const id of ids){const t=EmberBattle.ROSTER.find(c=>c.id===id);if(!t)continue;const b=node('button','ef-collection-btn');b.type='button';b.append(makeCard(EmberBattle.allyStats(t,1,0,1),false));b.onclick=()=>{dialog.close();select(id)};grid.append(b)}const cancel=node('button','btn','Отмена');cancel.onclick=()=>dialog.close();if(!ids.length)grid.append(node('p','','Нет свободных полученных героев. Новых героев можно получить в боях или снять с другого места в отряде.'));dialog.append(head,grid,cancel);dialog.addEventListener('close',()=>dialog.remove());document.body.append(dialog);dialog.showModal();}
function team(levels,heroBonus=0,progress={},formation=window.EmberBattle.STARTERS,gear={},owned=[],replace=()=>{}){
 $('ef-team-cards').replaceChildren(...['hero',...window.EmberBattle.validFormation(formation)].map(id=>window.EmberBattle.ROSTER.find(t=>t.id===id)).map(t=>{
  const data=window.EmberBattle.allyStats(t,levels[t.id]||1,t.id==='hero'?heroBonus:0,progress[t.id]?.rank||1,gear[t.id]),card=makeCard(data,false);const xp=Math.max(0,Number(progress[t.id]?.xp)||0),max=data.level*30,bar=node('div','ef-meter'),fill=node('span');fill.style.width=Math.min(100,xp/max*100)+'%';bar.append(fill);card.append(bar,node('small','ef-hptext','Опыт '+fmt(xp)+' / '+fmt(max)));if(t.id!=='hero'){const choices=owned.filter(id=>!formation.includes(id));const change=node('button','ef-collection-btn','Заменить');change.onclick=()=>chooseAlly('Кого поставить вместо '+t.name+'?',choices,id=>replace(t.id,id));const remove=node('button','ef-collection-btn','Снять');remove.onclick=()=>replace(t.id,null);card.append(change,remove);}return card;
 }));const grid=$('ef-team-cards');for(let i=formation.length;i<5;i++){const empty=node('article','ef-card ef-empty-slot');empty.append(node('strong','','Свободное место'));const add=node('button','ef-collection-btn','Поставить героя');add.onclick=()=>chooseAlly('Выбери героя',owned.filter(id=>!formation.includes(id)),id=>replace(null,id));empty.append(add);grid.append(empty);}}
let collectionFilter='all',collectionQuery='',collectionSort='default';
function collection(data){
 const {owned,formation,progress,replace,upgrade,gear={},winterProgress=0}=data,cat=window.EmberBattle.ROSTER.filter(t=>t.id!=='hero');
 $('ef-collection-count').textContent=owned.length+' / '+cat.length;
 const filters=$('ef-collection-filters');if(filters){filters.replaceChildren(...[['all','Все'],['owned','Полученные'],['common','Обычные'],['rare','Редкие'],['epic','Эпические'],['legendary','Легендарные'],['winter','❄ Новогодние']].map(([id,label])=>{const b=node('button','ef-collection-filter',label);b.type='button';b.setAttribute('aria-pressed',String(collectionFilter===id));b.onclick=()=>{collectionFilter=id;collection(data);};return b;}));}
 const filtersHost=$('ef-collection-filters');
 let toolsPanel=$('ef-collection-tools');
 if(!toolsPanel&&filtersHost){toolsPanel=document.createElement('div');toolsPanel.id='ef-collection-tools';toolsPanel.style.cssText='display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:12px 0';filtersHost.after(toolsPanel);const search=document.createElement('input');search.type='search';search.placeholder='Поиск карты…';search.setAttribute('aria-label','Поиск по названию карты');search.style.cssText='flex:1;min-width:150px;max-width:340px';search.addEventListener('input',()=>{collectionQuery=search.value;collection(data);});const sort=document.createElement('select');sort.setAttribute('aria-label','Сортировка карт');for(const [v,label] of [['default','По порядку'],['name','По имени'],['rarity','По редкости'],['level','По уровню'],['missing','Сначала не полученные']]){const o=document.createElement('option');o.value=v;o.textContent=label;sort.append(o)}sort.addEventListener('change',()=>{collectionSort=sort.value;collection(data)});toolsPanel.append(search,sort)}
 const query=collectionQuery.trim().toLocaleLowerCase('ru');
 const shown=cat.filter(t=>(collectionFilter==='all'||(collectionFilter==='owned'?owned.includes(t.id):collectionFilter==='winter'?t.collection==='winter':(t.rarity||'common')===collectionFilter))&&(!query||t.name.toLocaleLowerCase('ru').includes(query))).sort((a,b)=>{if(collectionSort==='name')return a.name.localeCompare(b.name,'ru');if(collectionSort==='rarity')return ({legendary:0,epic:1,rare:2,common:3}[a.rarity||'common']-({legendary:0,epic:1,rare:2,common:3}[b.rarity||'common']))||a.name.localeCompare(b.name,'ru');if(collectionSort==='level')return (progress[b.id]?.lvl||0)-(progress[a.id]?.lvl||0);if(collectionSort==='missing')return Number(owned.includes(a.id))-Number(owned.includes(b.id));return 0});
 let resultCount=$('ef-collection-results');if(!resultCount&&toolsPanel){resultCount=document.createElement('small');resultCount.id='ef-collection-results';resultCount.style.cssText='display:block;margin:4px 0 10px;color:#d7bdaf';toolsPanel.after(resultCount)}if(resultCount)resultCount.textContent='Показано: '+shown.length+' из '+cat.length;
 const winterPanel=$('ef-winter-panel');if(winterPanel){winterPanel.hidden=collectionFilter!=='winter';const wt=cat.filter(t=>t.collection==='winter'),count=wt.filter(t=>owned.includes(t.id)).length,regular=wt.filter(t=>!t.exclusive),done=regular.every(t=>(progress[t.id]?.rank||0)>=5&&owned.includes(t.id));$('ef-winter-count').textContent=count+' / '+wt.length;$('ef-winter-progress').textContent=done?'Обычные праздничные карты улучшены':'Победы: '+winterProgress+' / 3';$('ef-winter-bar').style.width=(done?100:winterProgress/3*100)+'%';$('ef-winter-rule').textContent=done?'Гримм выдаётся отдельно за вход 20 января.':regular.some(t=>!owned.includes(t.id))?'Побеждай в любом бою. Каждые 3 победы дают одну из 6 праздничных карт без повторов. Гримм — награда 20 января.':'Каждые 3 победы дают осколок праздничного героя, которого ещё можно улучшить.';}
 const regular=cat.filter(t=>t.collection!=='winter'),winter=cat.filter(t=>t.collection==='winter');
 const groups=[{id:'winter',name:'❄ Зимняя сказка',members:winter.filter(t=>!t.exclusive),note:'Праздничные карты доступны через зимние награды.'},...['common','rare','epic','legendary'].map(id=>({id,name:({common:'⚔ Обычные герои',rare:'💠 Редкие герои',epic:'✦ Эпические герои',legendary:'♛ Легендарные герои'})[id],members:regular.filter(t=>(t.rarity||'common')===id),note:'Герои этой редкости пополняют общую коллекцию.'})).filter(g=>g.members.length),...(winter.some(t=>t.exclusive)?[{id:'exclusive',name:'♛ Особые награды',members:winter.filter(t=>t.exclusive),note:'Эксклюзивные герои выдаются только за особые события.'}]:[])];
 let sets=$('ef-collection-sets');if(!sets){sets=document.createElement('section');sets.id='ef-collection-sets';$('ef-collection-cards').before(sets)}
 sets.classList.add('ef-sets-v2');sets.replaceChildren();
 const summary=node('div','ef-sets-summary');summary.append(node('strong','','Собрано карт: '+owned.length+' / '+cat.length),node('small','','Цветные — получены · серые — ещё не найдены. Нажми на карточку, чтобы узнать подробности.'));sets.append(summary);
 for(const group of groups){const count=group.members.filter(t=>owned.includes(t.id)).length;const wrap=node('article','ef-set-card ef-set-group'),head=node('div','ef-set-group-head'),heading=node('strong','',group.name),counter=node('span','ef-set-counter',count+' / '+group.members.length),meter=node('div','ef-set-meter'),fill=node('span','');fill.style.width=(group.members.length?count/group.members.length*100:0)+'%';meter.append(fill);head.append(heading,counter);const cards=node('div','ef-set-cards');for(const t of group.members){const has=owned.includes(t.id),p=progress[t.id]||{},card=node('button','ef-set-hero'+(has?' is-owned':' is-missing')+' rarity-'+(t.rarity||'common'));card.type='button';card.title=t.name+' · '+(has?'Получена':'Не получена');card.setAttribute('aria-label',t.name+' — '+(has?'получена':'не получена'));const art=node('span','ef-set-hero-art');art.style.setProperty('--hero-color',t.color||'#b4a4c4');const source=makeCard(window.EmberBattle.allyStats(t,p.lvl||1,0,p.rank||1,gear[t.id]),false);const portrait=source.querySelector('.ef-portrait');if(portrait){portrait.classList.add('ef-set-portrait');const picture=portrait.querySelector('.ef-art');if(picture){const slots={hero:[0,0,0],tank:[50,0,0],mage:[100,0,0],rogue:[0,100,0],heal:[50,100,0],buff:[100,100,0],necro:[0,0,2],berserk:[50,0,2],frost:[100,0,2],ranger:[0,100,2],ward:[50,100,2],venom:[100,100,2],storm:[0,0,3],sand:[50,0,3],duelist:[100,0,3],alch:[0,100,3],moon:[50,100,3],voidknight:[100,100,3],phoenix:[0,0,4],inquisitor:[50,0,4],druid:[100,0,4],runesmith:[0,100,4],specter:[50,100,4],oracle:[100,100,4],squire:[0,0,5],sentinel:[50,0,5],ember:[100,0,5],scout:[0,100,5],medic:[50,100,5],bard:[100,100,5],blade:[0,0,6],hunter:[50,0,6],ice:[100,0,6],monk:[0,100,6],raider:[50,100,6],herbalist:[100,100,6],smith:[0,0,7],witch:[100,0,7],winter_frostfather:[0,0,8],winter_maiden:[50,0,8],winter_nutcracker:[100,0,8],winter_stag:[0,100,8],winter_ginger:[50,100,8],winter_fairy:[100,100,8],winter_grimm:[0,0,9]};const slot=slots[t.id];if(slot){const sheets=['portraits.webp','','portraits-2.webp','portraits-3.webp','portraits-4.webp','portraits-common-1.webp','portraits-common-2.webp','portraits-common-3.webp','portraits-winter.webp','portraits-winter-final.webp'];picture.style.backgroundImage="url('"+sheets[slot[2]]+"')";picture.style.backgroundPosition=slot[0]+'% '+slot[1]+'%';picture.style.backgroundSize=slot[2]===7||slot[2]===9?'200% 100%':'300% 200%';picture.style.opacity='1';}}art.append(portrait)}else art.append(node('span','ef-set-hero-icon',t.icon||'✦'));const mark=node('span','ef-set-hero-mark',has?'✓':'🔒');art.append(mark);const name=node('span','ef-set-hero-name',t.name);const meta=node('span','ef-set-hero-meta',has?'★ '+Math.max(1,Number(p.rank)||1)+' · Ур. '+Math.max(1,Number(p.lvl)||1):'Не получена');card.append(art,name,meta);card.onclick=()=>{const old=wrap.querySelector('.ef-set-detail');if(old&&old.dataset.id===t.id){old.remove();return}old?.remove();const detail=node('div','ef-set-detail');detail.dataset.id=t.id;detail.append(node('strong','',t.name+' · '+(has?'В коллекции':'Не получена')),node('p','',t.description||t.role||'Герой коллекции'));detail.append(node('small','',has?'Звёзды: '+(p.rank||1)+' · Осколки: '+(p.shards||0):t.exclusive?'Особая награда события':t.collection==='winter'?'Праздничная награда':'Ищи героя в призывах'));wrap.append(detail)};cards.append(card)}wrap.append(head,meter,cards,node('small','ef-set-foot',count===group.members.length?'✓ Все карты подгруппы получены':group.note));sets.append(wrap)}
 let section=window.emberCardsSection||'cards';const tabCards=$('ef-cards-tab-cards'),tabSets=$('ef-cards-tab-sets'),tabSummon=$('ef-cards-tab-summon');function selectSection(next){window.emberCardsSection=next;section=next;for(const [el,key] of [[tabCards,'cards'],[tabSets,'sets'],[tabSummon,'summon']]){if(!el)continue;el.setAttribute('aria-selected',String(next===key));el.tabIndex=next===key?0:-1}for(const el of [filters,toolsPanel,resultCount,$('ef-collection-cards'),$('ef-collection-picker'),winterPanel,document.querySelector('.ef-collection-help')])if(el)el.hidden=next!=='cards';sets.hidden=next!=='sets';const summon=$('ef-summon-panel');if(summon)summon.hidden=next!=='summon';if(next==='summon')window.emberfallRenderSummon?.()}tabCards.onclick=()=>selectSection('cards');tabSets.onclick=()=>selectSection('sets');if(tabSummon)tabSummon.onclick=()=>selectSection('summon');
 const picker=$('ef-collection-picker');picker.hidden=true;picker.replaceChildren();
 selectSection(section);
 $('ef-collection-cards').replaceChildren(...shown.map(t=>{
  const has=owned.includes(t.id),inTeam=formation.includes(t.id),p=progress[t.id]||{lvl:1,xp:0,rank:1,shards:0};
  const card=makeCard(window.EmberBattle.allyStats(t,p.lvl,0,p.rank,gear[t.id]),false);
  card.classList.add('ef-collect-card');if(!has)card.classList.add('unowned');
  const rarity=node('small','ef-rarity '+(t.rarity||'common'),t.rarity==='legendary'?'Легендарная':t.rarity==='epic'?'Эпическая':t.rarity==='rare'?'Редкая':'Обычная');card.append(rarity);
  if(t.collection==='winter')card.append(node('small','ef-winter-label',t.exclusive?'Награда 20 января':'Зимняя коллекция'));
  if(t.description)card.append(node('small','ef-description',t.description));
  if(has){const stars=Math.max(1,Math.min(5,Number(p.rank)||1));card.append(node('small','ef-description','Бонус звёзд: +'+((stars-1)*10)+'% к базовым HP, атаке и защите'));}
  if(!has){card.append(node('div','ef-locked-label',t.exclusive?'За вход 20 января':'Не получена'));return card;}
  if(inTeam){card.append(node('div','ef-inteam','В отряде'));const remove=node('button','ef-collection-btn','Снять');remove.onclick=()=>replace(t.id,null);card.append(remove);}
  else {const add=node('button','ef-collection-btn','В отряд');add.onclick=()=>{
   if(formation.length<5)replace(null,t.id);else chooseAlly('Кого заменить на '+t.name+'?',formation,id=>replace(id,t.id));};card.append(add);}
  if(t.exclusive){card.append(node('small','ef-shards','Эксклюзивная награда · звёзды позже'));return card;}
  const rank=p.rank||1,shards=p.shards||0;card.append(node('small','ef-shards','Осколки: '+shards+(rank<5?' / '+(rank+1):'')));
  if(rank<5){const up=node('button','ef-collection-btn upgrade-card','Повысить звезду');up.disabled=shards<rank+1;up.onclick=()=>upgrade(t.id);card.append(up);}
  else card.append(node('small','ef-inteam','Максимум звёзд'));
  return card;
 }));
 if(!shown.length)$('ef-collection-cards').append(node('p','ef-empty-collection','В этом разделе пока нет карт.'));
}
$('nav-atlas').onclick=()=>{if(!ui.fight)showView('atlas')};$('nav-team').onclick=()=>{if(!ui.fight){window.emberfallRenderTeam?.();showView('team')}};
$('nav-collection').onclick=()=>{if(!ui.fight){window.emberfallRenderCollection?.();showView('collection')}};
$('nav-gear').onclick=()=>{if(!ui.fight){window.emberfallRenderGear?.();showView('gear')}};
$('nav-bag').onclick=()=>{if(!ui.fight){window.emberfallRenderBag?.();showView('bag')}};
$('nav-dungeons').onclick=()=>{if(!ui.fight){window.emberfallRenderDungeons?.();showView('dungeons')}};
$('ef-pause').onclick=()=>{if(!ui.fight||ui.result)return;ui.paused=!ui.paused;$('ef-pause').textContent=ui.paused?'Продолжить':'Пауза';if(ui.paused)clearTimeout(ui.timer);else schedule(Math.max(80,nextTickAt-performance.now()))};
$('ef-speed').onclick=()=>{ui.speed=ui.speed===1?2:ui.speed===2?4:1;$('ef-speed').textContent='×'+ui.speed;};
$('ef-retreat').onclick=()=>{if(!ui.fight||ui.result)return;if($('ef-retreat').textContent==='Подтвердить'){finish('retreat');return;}$('ef-retreat').textContent='Подтвердить';const token=animToken;setTimeout(()=>{if(token===animToken&&!ui.result)$('ef-retreat').textContent='Отступить'},3000)};
$('ef-return').onclick=close;
window.EmberBattleUI={start,team,collection,abort(){if(ui.fight){clearTimeout(ui.timer);clearFX();animToken++;ui.fight=null;ui.result=null;showView('atlas');}},showView};
})();




