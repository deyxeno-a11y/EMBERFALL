(()=>{'use strict';const $=id=>document.getElementById(id),base={lvl:1,wave:1,hp:100,xp:0,gold:0,dmg:12,kills:0},regions=[{name:'Пепельные пустоши',icon:'🌋',desc:'Пепел, лавовые трещины и древние руины.',stages:['Тлеющая тропа','Сгоревший лес','Пепельный овраг','Заброшенный алтарь','Пламенный перевал','Владыка пепла']},{name:'Храм затмения',icon:'🌘',desc:'Осквернённые святилища и стражи затмения.',stages:['Врата храма','Коридор теней','Зал печатей','Чёрный обелиск','Святилище','Хранитель затмения']},{name:'Лунная роща',icon:'🌙',desc:'Магический лес, древние духи и лунные руны.',stages:['Серебряная тропа','Сад духов','Туманная поляна','Корни древних','Лунный источник','Дух рощи']},{name:'Замороженный лес',icon:'❄️',desc:'Ледяные ветры и забытая крепость.',stages:['Снежная опушка','Хрустальный мост','Ледяная чаща','Зал метелей','Застывший трон','Ледяной владыка']},{name:'Багровая цитадель',icon:'🏰',desc:'Крепость на границе пепельных земель.',stages:['Нижние ворота','Стена стражей','Оружейная','Башня огня','Тронный зал','Багровый король']},{name:'Бездна',icon:'🕳️',desc:'Последний известный рубеж Атласа.',stages:['Край пропасти','Глубинные тоннели','Чертоги пустоты','Осколки мира','Сердце бездны','Владыка бездны']}];let s={...base},extra={chests:0,found:[],cleared:0},selectedRegion=0,selectedStage=0,active=null;extra.cleared=Math.min(36,Math.max(0,Number(extra.cleared)||0,Number(s.wave)-1||0));const maxHp=()=>100+s.lvl*10;function normalize(v){let out={...base};for(const k of Object.keys(base)){const n=Number(v?.[k]);out[k]=Number.isFinite(n)?Math.max(['lvl','wave','dmg'].includes(k)?1:0,Math.floor(n)):base[k]}return out}window.emberfallGetState=()=>({...s});window.emberfallSetState=v=>{window.EmberBattleUI.abort();s=normalize(v);active=null;render()};function log(msg){const el=document.createElement('div');el.textContent=new Date().toLocaleTimeString('ru-RU')+' · '+msg;$('combat-log').prepend(el);while($('combat-log').children.length>20)$('combat-log').lastChild.remove()}function current(){return selectedRegion*6+selectedStage}function atlas(){const unlocked=Math.min(36,Math.max(0,Number(extra.cleared)||0));$('atlas-regions').replaceChildren(...regions.map((r,i)=>{const el=document.createElement('button');el.className='region'+(i===selectedRegion?' selected':'')+(i*6>unlocked?' locked':'');const palettes=[['#ab5a39','#74382e'],['#7864b2','#383052'],['#699d9a','#244c51'],['#83c4e6','#344c71'],['#bd4c5d','#4d293d'],['#6d5292','#211c38']];el.style.setProperty('--glow',palettes[i][0]);el.style.setProperty('--top',palettes[i][1]);el.innerHTML='<span class="scene"></span><b></b><small></small>';el.querySelector('.scene').textContent=r.icon;el.querySelector('b').textContent=(i+1)+'. '+r.name;el.querySelector('small').textContent=i*6>unlocked?'🔒 Закрыто':Math.min(6,Math.max(0,unlocked-i*6))+'/6 этапов';el.onclick=()=>{selectedRegion=i;selectedStage=0;atlas()};return el}));const r=regions[selectedRegion];$('region-title').textContent=r.icon+' '+r.name;$('region-description').textContent=r.desc;$('region-progress').textContent=Math.min(6,Math.max(0,unlocked-selectedRegion*6))+'/6';$('atlas-stages').replaceChildren(...r.stages.map((name,i)=>{const index=selectedRegion*6+i,locked=index>unlocked,el=document.createElement('button');el.className='stage'+(selectedStage===i?' selected':'')+(i===5?' boss':'');const coords=[[10,72],[30,29],[52,70],[73,30],[88,72],[93,45]],mobile=[[25,13],[75,28],[25,43],[75,58],[25,73],[75,88]];el.style.setProperty('--x',coords[i][0]+'%');el.style.setProperty('--y',coords[i][1]+'%');el.style.setProperty('--mx',mobile[i][0]+'%');el.style.setProperty('--my',mobile[i][1]+'%');el.disabled=locked;el.innerHTML='<span class="node-icon"></span><small></small><b></b><small></small>';const reward=EmberGear.atlasReward(index);el.children[0].replaceChildren(EmberGear.atlasIcon(reward.slot));el.title=reward.name+(reward.unlock?' · открытие слота':' · материалы усиления');el.children[1].textContent=i===5?'БОСС':'ЭТАП '+(i+1);el.children[2].textContent=name;const prize=document.createElement('small');prize.textContent=reward.name+(reward.unlock?'':' · материалы');el.append(prize);el.children[3].textContent=locked?'🔒 Закрыто':index<unlocked?'✓ Пройден':'● Доступен';el.onclick=()=>{selectedStage=i;atlas()};return el}));$('start-stage').disabled=!window.emberOnline?.ready()||requesting||!!active||(!pending&&current()>unlocked);$('start-stage').textContent=active?'Прохождение...':pending?'Продолжить бой':!window.emberOnline?.ready()?'Войдите в аккаунт':'Пройти этап';$('stage-info').textContent=active?'⚔️ '+active.name:r.stages[selectedStage]+(current()<unlocked?' · пройден':'')}const finalId='winter_grimm';let finalOwner=null;
function normalizeCollection(){
 const valid=new Set(EmberBattle.ROSTER.filter(t=>t.id!=='hero').map(t=>t.id));
 extra.owned=[...new Set([...EmberBattle.STARTERS,...(Array.isArray(extra.owned)?extra.owned:[]).filter(id=>valid.has(id)&&id!==finalId)])];
 extra.formation=EmberBattle.validFormation((Array.isArray(extra.formation)?extra.formation:EmberBattle.STARTERS).filter(id=>extra.owned.includes(id)));
 if(!extra.cards||typeof extra.cards!=='object'||Array.isArray(extra.cards))extra.cards={};
 for(const id of extra.owned){const p=extra.cards[id]||{};extra.cards[id]={lvl:Math.max(1,Math.floor(Number(p.lvl)||1)),xp:Math.max(0,Math.floor(Number(p.xp)||0)),rank:Math.max(1,Math.min(5,Math.floor(Number(p.rank)||1))),shards:Math.max(0,Math.floor(Number(p.shards)||0))};}
 extra.cardDrops=Math.max(0,Math.floor(Number(extra.cardDrops)||0));
 extra.dropMisses=Math.max(0,Math.min(2,Math.floor(Number(extra.dropMisses)||0)));
 extra.winterProgress=Math.max(0,Math.min(2,Math.floor(Number(extra.winterProgress)||0)));
}
normalizeCollection();
extra.gear=EmberGear.normalize(extra.gear);
function cardLevels(){const out={hero:s.lvl};for(const id of extra.owned)out[id]=extra.cards[id]?.lvl||1;return out;}
function cardRanks(){return Object.fromEntries(extra.owned.map(id=>[id,extra.cards[id]?.rank||1]))}
function replaceCard(oldId,newId){if(active)return;void onlineCommand('formation',{oldId:oldId||null,newId:newId||null})}
function upgradeCard(id){if(active)return;void onlineCommand('star',{id})}
function gearBonuses(){EmberGear.setAtlasProgress(extra.cleared);return Object.fromEntries(['hero',...extra.owned].map(id=>[id,EmberGear.bonuses(extra.gear,id)]))}
function gearChange(type,card,id,slot){
 if(active||!window.emberOnline?.ready())return 'Войдите в аккаунт и дождитесь синхронизации';
 if(type!=='upgrade')return 'Действие недоступно';
 void onlineCommand('gear',{card,slot}).then(r=>{if(r)$('gear-notice').textContent=r.message||'Предмет улучшен!'}).catch(()=>{});
 return 'Проверка сервером…';
}
window.emberfallRenderGear=()=>EmberGearUI.gearScreen({gear:extra.gear,owned:extra.owned,formation:extra.formation,levels:cardLevels(),ranks:cardRanks(),heroBonus:Math.max(0,(s.dmg-12)*2),gold:s.gold,change:gearChange});
window.emberfallRenderBag=(fresh=false)=>EmberGearUI.bagScreen({gear:extra.gear,owned:extra.owned,formation:extra.formation,gold:s.gold,change:gearChange},fresh);
window.emberfallRenderDungeons=()=>EmberGearUI.dungeons({gear:extra.gear,cleared:extra.cleared,start:startDungeon});
window.emberfallRenderTeam=()=>EmberBattleUI.team(cardLevels(),Math.max(0,(s.dmg-12)*2),{...extra.cards,hero:{lvl:s.lvl,xp:s.xp}},extra.formation,gearBonuses(),extra.owned,replaceCard);
window.emberfallRenderCollection=()=>EmberBattleUI.collection({owned:extra.owned,formation:extra.formation,progress:extra.cards,replace:replaceCard,upgrade:upgradeCard,gear:gearBonuses(),winterProgress:extra.winterProgress});
function render(){for(const k of Object.keys(base))$(k).textContent=Math.floor(s[k]);const hero=EmberBattle.allyStats(EmberBattle.ROSTER[0],s.lvl,Math.max(0,(s.dmg-12)*2),1,gearBonuses().hero);$('hp').textContent=hero.hp;$('dmg').textContent=hero.atk;window.emberfallHomeState?.(s,extra);atlas();if(!$('team-view').hidden)window.emberfallRenderTeam();if(!$('collection-view').hidden)window.emberfallRenderCollection();if(!$('gear-view').hidden)window.emberfallRenderGear();if(!$('bag-view').hidden)window.emberfallRenderBag();if(!$('dungeons-view').hidden)window.emberfallRenderDungeons();}
function persistLocal(){} // Legacy storage is a read-only backup.
function seeded(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
let pending=null,requesting=false,storyStatus=null;
window.emberfallApplyOnline=(state,status)=>{storyStatus=status||null;s=normalize(state.s);extra=structuredClone(state.extra);pending=state.pending;extra.gear=EmberGear.normalize(extra.gear);render();window.emberfallOnboardingState?.(extra);window.emberfallRenderWinter?.();window.emberfallRenderStory?.();window.emberfallRenderSummon?.()};
window.emberfallClearOnline=()=>{EmberBattleUI.abort();active=null;pending=null;storyStatus=null;s={...base};extra={owned:[...EmberBattle.STARTERS],cards:Object.fromEntries(EmberBattle.STARTERS.map(id=>[id,{lvl:1,xp:0,rank:1,shards:0}])),formation:[...EmberBattle.STARTERS],gear:EmberGear.normalize(),cleared:0,cardDrops:0,dropMisses:0,winterProgress:0,summonTickets:0,summonChests:{common:0,rare:0,epic:0},chestFragments:{common:0,rare:0,epic:0}};render();window.emberfallRenderWinter?.();window.emberfallRenderStory?.()};
window.emberfallSummonAction=async(action,args)=>{if(active||requesting||!window.emberOnline?.ready())throw Error('Войдите в аккаунт и завершите бой');const r=await onlineCommand(action,args);if(!r)throw Error('Команда не выполнена');window.emberfallRenderSummon?.();return r;};
window.emberfallGetSummon=()=>({tickets:Math.max(0,Number(extra.summonTickets)||0),chests:extra.summonChests||{common:0,rare:0,epic:0},fragments:extra.chestFragments||{common:0,rare:0,epic:0}});
window.emberfallGetCollection=()=>structuredClone(extra);
window.emberfallGetStory=()=>({status:storyStatus?structuredClone(storyStatus):null,pending:pending?{story:pending.opts.story?.id||null}:null,busy:!!active||requesting});
window.emberfallStartStory=async chapter=>{if(active||requesting||!window.emberOnline?.ready())throw Error("Войдите и дождитесь синхронизации");if(pending){if(!pending.opts.story)throw Error("Сначала завершите текущий бой в Атласе");launchOnline(pending);return;}requesting=true;atlas();try{const r=await window.emberOnline.command("story_begin",{chapter});if(r?.battle)launchOnline(r.battle);else throw Error("Сервер не подтвердил бой");}finally{requesting=false;atlas();window.emberfallRenderStory?.();}};
window.emberfallOnlineBusy=()=>!!active||requesting;
window.emberfallFinalWinterEntitlement=()=>{}; // Server grants this from verified daily claims.
async function onlineCommand(action,args){
 if(requesting||!window.emberOnline?.ready())return null;
 requesting=true;atlas();try{return await window.emberOnline.command(action,args);}
 catch(e){log(e.message);$('stage-info').textContent=e.message;$('gear-notice').textContent=e.message;return null}
 finally{requesting=false;atlas()}
}
async function start(){
 if(active||requesting||!window.emberOnline?.ready())return;
 if(pending){launchOnline(pending);return}
 if(current()>Number(extra.cleared))return;
 const r=await onlineCommand('begin',{stage:current()});if(r?.battle)launchOnline(r.battle)
}
async function startDungeon(set,floor){
 if(active||requesting||!window.emberOnline?.ready())return;
 if(pending){launchOnline(pending);return}
 const r=await onlineCommand('begin',{set,floor});if(r?.battle)launchOnline(r.battle)
}
function launchOnline(p){
 if(active||!p)return;
 const {opts}=p,run={stage:opts.stage,name:opts.name};active=run;
 const opened=EmberBattleUI.start({...opts,rng:seeded(p.seed),
 async onFinish(result){
  if(active!==run)throw Error('Аккаунт изменился');
  const r=await window.emberOnline.command(result==='retreat'?'retreat':'finish',{id:p.id});
  if(!r)throw Error('Сервер не подтвердил награду');
  run.finished=true;return {...r.reward,serverResult:r.result};
 },
 onClose(){active=null;if(!opts.story&&!opts.dungeon&&run.finished&&extra.cleared>opts.stage){selectedRegion=Math.min(5,Math.floor(extra.cleared/6));selectedStage=Math.min(5,extra.cleared-selectedRegion*6)}render();if(opts.story){window.emberfallOpenStory?.();window.emberfallRenderStory?.();}window.scrollTo(0,0);}
 });
 if(!opened)active=null;atlas();
}
window.emberfallResumeBattle=()=>{if(pending&&!active)launchOnline(pending)};
$('start-stage').onclick=start;render();log('Атлас открыт. Постоянный автобой отключён. Выбирай этап самостоятельно.');persistLocal()})();



