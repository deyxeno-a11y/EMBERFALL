(()=>{'use strict';
const $=id=>document.getElementById(id);
const ui={fight:null,timer:null,paused:false,speed:2,result:null,onFinish:null,onClose:null};
let cards=new Map(),animToken=0;
const fmt=n=>Math.round(n).toLocaleString('ru-RU');
function node(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
function showView(view){
 $('atlas-view').hidden=view!=='atlas';$('team-view').hidden=view!=='team';$('battle-view').hidden=view!=='battle';
 for(const [name,id] of [['atlas','nav-atlas'],['team','nav-team']]){$(id).setAttribute('aria-pressed',String(name===view));$(id).disabled=view==='battle';}
}
function makeCard(c,combat){
 const el=node('article','ef-card '+(c.side||'ally')+(c.type==='boss'?' is-boss':'')+(c.id==='hero'?' is-hero':''));el.style.setProperty('--accent',c.color);
 const portrait=node('div','ef-portrait');
 const portraitSlots={hero:[0,0],tank:[50,0],mage:[100,0],rogue:[0,100],heal:[50,100],buff:[100,100]};
 const slot=portraitSlots[c.id];
 if(slot&&c.side!=='enemy'){
  portrait.classList.add('has-art','portrait-'+c.id);
  const art=node('div','ef-art');art.style.setProperty('--cell-x',slot[0]+'%');art.style.setProperty('--cell-y',slot[1]+'%');
  art.setAttribute('role','img');art.setAttribute('aria-label','Портрет: '+c.name);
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
  el.append(node('small','ef-level','Ур. '+c.level),node('div','ef-statline','HP '+fmt(c.hp)+' · АТК '+fmt(c.atk)),node('div','ef-statline','ЗАЩ '+fmt(c.def)+' · СКР '+c.speed),node('small','ef-skills',c.basic+' · '+c.special));
 }
 return el;
}
function refresh(){
 if(!ui.fight)return;
 for(const c of [...ui.fight.allies,...ui.fight.enemies]){
  const x=cards.get(c.id);if(!x)continue;
  x.fill.style.width=(c.hp/c.maxHp*100)+'%';x.hptext.textContent=fmt(c.hp)+' / '+fmt(c.maxHp);
  x.mf.style.width=Math.min(100,c.meter)+'%';x.el.classList.toggle('dead',c.hp<=0);
  x.status.textContent=c.hp<=0?'Побеждён':[c.shield?'Щит '+fmt(c.shield):'',c.buff?'АТК ↑':'',c.phase?'Ярость':''].filter(Boolean).join(' · ')||('Навык '+(c.cd===0?'готов':c.cd));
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
function action(e){
 const a=cards.get(e.actor);if(a){a.el.classList.remove('acting','cast');void a.el.offsetWidth;a.el.classList.add('acting');if(e.special)a.el.classList.add('cast');}
 const character=[...ui.fight.allies,...ui.fight.enemies].find(c=>c.id===e.actor);
 $('ef-action').textContent=character.name+' · '+e.skill;
 $('ef-action').classList.toggle('special',e.special);
 addLog(character.name+' — '+e.skill);
 const grouped=new Map();
 for(const hit of e.effects){const arr=grouped.get(hit.id)||[];arr.push(hit);grouped.set(hit.id,arr);}
 for(const [id,hits] of grouped){
  const x=cards.get(id);if(!x)continue;const first=hits[0],isDamage=first.kind==='damage';
  x.el.classList.remove('impact','recover');void x.el.offsetWidth;x.el.classList.add(isDamage?'impact':'recover');
  const label=node('b','ef-float '+first.kind+(hits.some(h=>h.crit)?' crit':''),hits.length===1?first.text:'−'+hits.reduce((sum,h)=>sum+h.amount,0)+' ×'+hits.length);
  x.floats.replaceChildren(label);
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
 $('ef-action').textContent=result==='win'?'Враг разгромлен!':'Бой завершён';
 addLog($('ef-result-title').textContent);
 $('ef-return').focus({preventScroll:true});
}
function close(){clearTimeout(ui.timer);animToken++;ui.fight=null;ui.result=null;showView('atlas');ui.onClose?.();$('start-stage').focus({preventScroll:true});}
function start(opts){
 if(ui.fight)return false;
 ui.fight=window.EmberBattle.makeBattle(opts);ui.onFinish=opts.onFinish;ui.onClose=opts.onClose;
 ui.result=null;ui.paused=false;animToken++;$('ef-title').textContent=opts.name;$('ef-result').hidden=true;
 $('ef-log').replaceChildren();$('ef-action').textContent='Бой начинается';$('ef-pause').disabled=false;$('ef-pause').textContent='Пауза';$('ef-retreat').disabled=false;$('ef-retreat').textContent='Отступить';$('ef-speed').textContent='×'+ui.speed;showView('battle');mount();window.scrollTo(0,0);schedule(650);return true;
}
function team(levels,heroBonus=0,progress={}){
 $('ef-team-cards').replaceChildren(...window.EmberBattle.ROSTER.map(t=>{
  const data=window.EmberBattle.allyStats(t,levels[t.id]||1,t.id==='hero'?heroBonus:0),card=makeCard(data,false);const xp=Math.max(0,Number(progress[t.id]?.xp)||0),max=data.level*30,bar=node('div','ef-meter'),fill=node('span');fill.style.width=Math.min(100,xp/max*100)+'%';bar.append(fill);card.append(bar,node('small','ef-hptext','Опыт '+fmt(xp)+' / '+fmt(max)));return card;
 }));}
$('nav-atlas').onclick=()=>{if(!ui.fight)showView('atlas')};$('nav-team').onclick=()=>{if(!ui.fight){window.emberfallRenderTeam?.();showView('team')}};
$('ef-pause').onclick=()=>{if(!ui.fight||ui.result)return;ui.paused=!ui.paused;$('ef-pause').textContent=ui.paused?'Продолжить':'Пауза';if(ui.paused)clearTimeout(ui.timer);else schedule(80)};
$('ef-speed').onclick=()=>{ui.speed=ui.speed===1?2:ui.speed===2?4:1;$('ef-speed').textContent='×'+ui.speed;};
$('ef-retreat').onclick=()=>{if(!ui.fight||ui.result)return;if($('ef-retreat').textContent==='Подтвердить'){finish('retreat');return;}$('ef-retreat').textContent='Подтвердить';const token=animToken;setTimeout(()=>{if(token===animToken&&!ui.result)$('ef-retreat').textContent='Отступить'},3000)};
$('ef-return').onclick=close;
window.EmberBattleUI={start,team,abort(){if(ui.fight){clearTimeout(ui.timer);animToken++;ui.fight=null;ui.result=null;showView('atlas');}},showView};
})();
