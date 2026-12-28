(()=>{'use strict';const $=id=>document.getElementById(id),base={lvl:1,wave:1,hp:100,xp:0,gold:0,dmg:12,kills:0},regions=[{name:'Пепельные пустоши',icon:'🌋',desc:'Пепел, лавовые трещины и древние руины.',stages:['Тлеющая тропа','Сгоревший лес','Пепельный овраг','Заброшенный алтарь','Пламенный перевал','Владыка пепла']},{name:'Храм затмения',icon:'🌘',desc:'Осквернённые святилища и стражи затмения.',stages:['Врата храма','Коридор теней','Зал печатей','Чёрный обелиск','Святилище','Хранитель затмения']},{name:'Лунная роща',icon:'🌙',desc:'Магический лес, древние духи и лунные руны.',stages:['Серебряная тропа','Сад духов','Туманная поляна','Корни древних','Лунный источник','Дух рощи']},{name:'Замороженный лес',icon:'❄️',desc:'Ледяные ветры и забытая крепость.',stages:['Снежная опушка','Хрустальный мост','Ледяная чаща','Зал метелей','Застывший трон','Ледяной владыка']},{name:'Багровая цитадель',icon:'🏰',desc:'Крепость на границе пепельных земель.',stages:['Нижние ворота','Стена стражей','Оружейная','Башня огня','Тронный зал','Багровый король']},{name:'Бездна',icon:'🕳️',desc:'Последний известный рубеж Атласа.',stages:['Край пропасти','Глубинные тоннели','Чертоги пустоты','Осколки мира','Сердце бездны','Владыка бездны']}];let s={...base},extra={chests:0,found:[],cleared:0},selectedRegion=0,selectedStage=0,active=null;try{s={...base,...JSON.parse(localStorage.getItem('emberfall-v1')||'{}')};extra={...extra,...JSON.parse(localStorage.getItem('emberfall-cards-v1')||'{}')}}catch{}extra.cleared=Math.min(36,Math.max(0,Number(extra.cleared)||0,Number(s.wave)-1||0));const maxHp=()=>100+s.lvl*10;function normalize(v){let out={...base};for(const k of Object.keys(base)){const n=Number(v?.[k]);out[k]=Number.isFinite(n)?Math.max(['lvl','wave','dmg'].includes(k)?1:0,Math.floor(n)):base[k]}return out}window.emberfallGetState=()=>({...s});window.emberfallSetState=v=>{window.EmberBattleUI.abort();s=normalize(v);extra.cleared=Math.min(36,Math.max(0,s.wave-1));active=null;persistLocal();render()};function log(msg){const el=document.createElement('div');el.textContent=new Date().toLocaleTimeString('ru-RU')+' · '+msg;$('combat-log').prepend(el);while($('combat-log').children.length>20)$('combat-log').lastChild.remove()}function current(){return selectedRegion*6+selectedStage}function atlas(){const unlocked=Math.min(36,Math.max(0,Number(extra.cleared)||0));$('atlas-regions').replaceChildren(...regions.map((r,i)=>{const el=document.createElement('button');el.className='region'+(i===selectedRegion?' selected':'')+(i*6>unlocked?' locked':'');const palettes=[['#ab5a39','#74382e'],['#7864b2','#383052'],['#699d9a','#244c51'],['#83c4e6','#344c71'],['#bd4c5d','#4d293d'],['#6d5292','#211c38']];el.style.setProperty('--glow',palettes[i][0]);el.style.setProperty('--top',palettes[i][1]);el.innerHTML='<span class="scene"></span><b></b><small></small>';el.querySelector('.scene').textContent=r.icon;el.querySelector('b').textContent=(i+1)+'. '+r.name;el.querySelector('small').textContent=i*6>unlocked?'🔒 Закрыто':Math.min(6,Math.max(0,unlocked-i*6))+'/6 этапов';el.onclick=()=>{selectedRegion=i;selectedStage=0;atlas()};return el}));const r=regions[selectedRegion];$('region-title').textContent=r.icon+' '+r.name;$('region-description').textContent=r.desc;$('region-progress').textContent=Math.min(6,Math.max(0,unlocked-selectedRegion*6))+'/6';$('atlas-stages').replaceChildren(...r.stages.map((name,i)=>{const index=selectedRegion*6+i,locked=index>unlocked,el=document.createElement('button');el.className='stage'+(selectedStage===i?' selected':'')+(i===5?' boss':'');const coords=[[10,72],[30,29],[52,70],[73,30],[88,72],[93,45]],mobile=[[25,13],[75,28],[25,43],[75,58],[25,73],[75,88]];el.style.setProperty('--x',coords[i][0]+'%');el.style.setProperty('--y',coords[i][1]+'%');el.style.setProperty('--mx',mobile[i][0]+'%');el.style.setProperty('--my',mobile[i][1]+'%');el.disabled=locked;el.innerHTML='<span class="node-icon"></span><small></small><b></b><small></small>';const reward=EmberGear.atlasReward(index);el.children[0].replaceChildren(EmberGear.atlasIcon(reward.slot));el.title=reward.name+(reward.unlock?' · открытие слота':' · материалы усиления');el.children[1].textContent=i===5?'БОСС':'ЭТАП '+(i+1);el.children[2].textContent=name;const prize=document.createElement('small');prize.textContent=reward.name+(reward.unlock?'':' · материалы');el.append(prize);el.children[3].textContent=locked?'🔒 Закрыто':index<unlocked?'✓ Пройден':'● Доступен';el.onclick=()=>{selectedStage=i;atlas()};return el}));$('start-stage').disabled=current()>unlocked||!!active;$('start-stage').textContent=active?'Прохождение...':'Пройти этап';$('stage-info').textContent=active?'⚔️ '+active.name:r.stages[selectedStage]+(current()<unlocked?' · пройден':'')}const finalId='winter_grimm';let finalOwner=null;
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
// Save the former slot before stripping unverified ownership.
if(Array.isArray(extra.formation)&&extra.formation.includes(finalId)&&extra.finalWinterOwner)extra.finalWinterSlot=extra.formation.indexOf(finalId);
normalizeCollection();
window.emberfallFinalWinterEntitlement=(eligible,userId)=>{
 const owner=eligible&&userId?userId:null;
 if(owner===finalOwner)return;
 if(active&&finalOwner){EmberBattleUI.abort();active=null;}
 if(finalOwner){extra.finalWinterSlot=extra.formation.indexOf(finalId);extra.finalWinterOwner=finalOwner;}
 extra.owned=extra.owned.filter(id=>id!==finalId);
 extra.formation=extra.formation.filter(id=>id!==finalId);
 if(owner){
  if(extra.finalWinterOwner!==owner){extra.cards[finalId]={lvl:1,xp:0,rank:1,shards:0};extra.finalWinterSlot=-1;}
  extra.finalWinterOwner=owner;
  extra.cards[finalId] ||= {lvl:1,xp:0,rank:1,shards:0};
  extra.owned.push(finalId);
  if(extra.finalWinterSlot>=0&&extra.formation.length<5)extra.formation.splice(Math.min(extra.finalWinterSlot,extra.formation.length),0,finalId);
 }
 finalOwner=owner;persistLocal();render();window.emberfallRenderWinter?.();
};

extra.gear=EmberGear.normalize(extra.gear);
function cardLevels(){const out={hero:s.lvl};for(const id of extra.owned)out[id]=extra.cards[id]?.lvl||1;return out;}
function cardRanks(){return Object.fromEntries(extra.owned.map(id=>[id,extra.cards[id]?.rank||1]))}
function replaceCard(oldId,newId){
 if(active)return;if(oldId&&!extra.formation.includes(oldId))return;if(newId&&(!extra.owned.includes(newId)||extra.formation.includes(newId)))return;if(!oldId&&extra.formation.length>=5)return;
 extra.formation=oldId?extra.formation.flatMap(id=>id===oldId?(newId?[newId]:[]):[id]):[...extra.formation,newId];persist();render();
}
function upgradeCard(id){
 if(active||!extra.owned.includes(id)||id===finalId)return;const p=extra.cards[id];if(!p||p.rank>=5||p.shards<p.rank+1)return;
 p.shards-=p.rank+1;p.rank++;log('Возвышение: '+EmberBattle.ROSTER.find(t=>t.id===id).name+' '+p.rank+'★');persist();render();
}
function gearBonuses(){EmberGear.setAtlasProgress(extra.cleared);return Object.fromEntries(['hero',...extra.owned].map(id=>[id,EmberGear.bonuses(extra.gear,id)]))}
function gearChange(type,card,id,slot){
 if(active||!(card==='hero'||extra.owned.includes(card)))return 'Действие недоступно во время боя';
 const data=extra.gear;let msg='';
 if(type==='equip')msg=EmberGear.equip(data,card,id)?'Предмет надет.':'Невозможно надеть предмет.';
 else if(type==='unequip')msg=EmberGear.unequip(data,card,slot)?'Предмет снят.':'Слот пуст.';
 else if(type==='upgrade'){const cost=EmberGear.upgrade(data,id,s.gold);if(cost){s.gold-=cost;msg='Предмет улучшен!';}else msg='Недостаточно золота или достигнут максимум.';}
 else if(type==='sell'){const value=EmberGear.sell(data,id);if(value){s.gold+=value;msg='Продано за '+value+' золота.';}else msg='Сначала снимите предмет.';}
 persist();render();return msg;
}
window.emberfallRenderGear=()=>EmberGearUI.gearScreen({gear:extra.gear,owned:extra.owned,formation:extra.formation,levels:cardLevels(),ranks:cardRanks(),heroBonus:Math.max(0,(s.dmg-12)*2),gold:s.gold,change:gearChange});
window.emberfallRenderBag=(fresh=false)=>EmberGearUI.bagScreen({gear:extra.gear,owned:extra.owned,formation:extra.formation,gold:s.gold,change:gearChange},fresh);
window.emberfallRenderDungeons=()=>EmberGearUI.dungeons({gear:extra.gear,cleared:extra.cleared,start:startDungeon});
window.emberfallRenderTeam=()=>EmberBattleUI.team(cardLevels(),Math.max(0,(s.dmg-12)*2),{...extra.cards,hero:{lvl:s.lvl,xp:s.xp}},extra.formation,gearBonuses(),extra.owned,replaceCard);
window.emberfallRenderCollection=()=>EmberBattleUI.collection({owned:extra.owned,formation:extra.formation,progress:extra.cards,replace:replaceCard,upgrade:upgradeCard,gear:gearBonuses(),winterProgress:extra.winterProgress});
function render(){for(const k of Object.keys(base))$(k).textContent=Math.floor(s[k]);const hero=EmberBattle.allyStats(EmberBattle.ROSTER[0],s.lvl,Math.max(0,(s.dmg-12)*2),1,gearBonuses().hero);$('hp').textContent=hero.hp;$('dmg').textContent=hero.atk;atlas();if(!$('team-view').hidden)window.emberfallRenderTeam();if(!$('collection-view').hidden)window.emberfallRenderCollection();if(!$('gear-view').hidden)window.emberfallRenderGear();if(!$('bag-view').hidden)window.emberfallRenderBag();if(!$('dungeons-view').hidden)window.emberfallRenderDungeons();}
function persistLocal(){try{localStorage.setItem('emberfall-v1',JSON.stringify(s));localStorage.setItem('emberfall-cards-v1',JSON.stringify(extra))}catch{}}
function persist(){persistLocal();window.emberfallCloudSave?.({...s})}
function rewardCards(xp,formation){for(const id of formation){const p=extra.cards[id];if(!p)continue;p.xp+=xp;while(p.xp>=p.lvl*30){p.xp-=p.lvl*30;p.lvl++;}}}
function weighted(cards){const weights=cards.map(t=>t.rarity==='epic'?1:t.rarity==='rare'?3:4);let roll=Math.random()*weights.reduce((a,b)=>a+b,0);for(let i=0;i<cards.length;i++){roll-=weights[i];if(roll<0)return cards[i];}return cards[cards.length-1]}
function rollCard(boss){
 const pool=EmberBattle.ROSTER.filter(t=>t.id!=='hero'&&t.collection!=='winter'),missing=pool.filter(t=>!extra.owned.includes(t.id)),first=extra.cardDrops===0;
 if(!first&&!boss&&extra.dropMisses<2&&Math.random()>=.25){extra.dropMisses++;return null;}
 extra.dropMisses=0;extra.cardDrops++;
 const picked=weighted(missing.length&&(first||Math.random()<.7)?missing:pool);
 const isNew=!extra.owned.includes(picked.id);if(isNew){extra.owned.push(picked.id);extra.cards[picked.id]={lvl:1,xp:0,rank:1,shards:0};}else extra.cards[picked.id].shards++;
 log((isNew?'Новая карточка: ':'Осколок: ')+picked.name);return {id:picked.id,name:picked.name,isNew};
}
function rewardWinter(){
 const pool=EmberBattle.ROSTER.filter(t=>t.collection==='winter'&&!t.exclusive);
 const missing=pool.filter(t=>!extra.owned.includes(t.id));
 const eligible=missing.length?missing:pool.filter(t=>(extra.cards[t.id]?.rank||1)<5);
 if(!eligible.length){extra.winterProgress=0;return null;}
 extra.winterProgress++;
 if(extra.winterProgress<3)return {progress:extra.winterProgress};
 extra.winterProgress=0;
 const t=eligible[Math.floor(Math.random()*eligible.length)],isNew=!extra.owned.includes(t.id);
 if(isNew){extra.owned.push(t.id);extra.cards[t.id]={lvl:1,xp:0,rank:1,shards:0};}
 else extra.cards[t.id].shards++;
 log((isNew?'Новогодняя карта: ':'Новогодний осколок: ')+t.name);
 return {progress:0,drop:{id:t.id,name:t.name,isNew}};
}
function start(){
 if(active||current()>Number(extra.cleared))return;
 try{launch({stage:current(),name:regions[selectedRegion].stages[selectedStage],boss:selectedStage===5});}catch(e){console.error('Battle launch',e);active=null;try{EmberBattleUI.abort()}catch{}atlas();$('stage-info').textContent='Ошибка запуска: '+e.message;log('Ошибка запуска: '+e.message);}
}
function startDungeon(set,floor){
 if(active||!EmberGear.canDungeon(extra.gear,extra.cleared,set,floor))return;
 const d=EmberGear.dungeonInfo(set,floor);launch({stage:d.stage,name:d.dungeon+' · '+['','I','II','III'][floor],boss:true,dungeon:d});
}
function launch({stage,name,boss,dungeon=null}){
 if(active)return;
 const formation=[...extra.formation],run={stage,name};active=run;
 const opened=EmberBattleUI.start({stage,name,formation,ranks:cardRanks(),levels:cardLevels(),heroBonus:Math.max(0,(s.dmg-12)*2),gear:gearBonuses(),dungeon,
 onFinish(result){if(active!==run||run.finished)return {};run.finished=true;if(result!=='win'){log(result==='retreat'?'Отступление: '+name:'Поражение: '+name);return {};}
 let gold=dungeon?dungeon.gold:12+stage*3+(boss?80:0),xp=dungeon?dungeon.xp:14+stage*2+(boss?20:0);
 s.xp+=xp;s.kills++;rewardCards(xp,formation);const drop=dungeon?null:rollCard(boss),winter=rewardWinter();
 const items=[];for(let i=0;i<(dungeon||boss?2:1);i++){const entry=EmberGear.roll(extra.gear,{set:dungeon?.id,tier:dungeon?.floor||Math.min(3,1+Math.floor(stage/12)),boss});items.push(entry);gold+=entry.sold;}
 s.gold+=gold;
 while(s.xp>=s.lvl*30){s.xp-=s.lvl*30;s.lvl++;s.hp=Math.min(maxHp(),s.hp+40);log('Новый уровень: '+s.lvl);}
 if(dungeon){extra.gear.dungeons[dungeon.id]=Math.max(extra.gear.dungeons[dungeon.id]||0,dungeon.floor);}
 else if(stage===Number(extra.cleared)){const reward=EmberGear.atlasReward(stage);if(reward.unlock){items.push({item:{atlas:reward},sold:0});log('Открыта экипировка: '+reward.name);}else{const stones=reward.rank*3;extra.gear.stones+=stones;items.push({item:{atlas:reward,stones},sold:0});}extra.cleared=Math.min(36,stage+1);s.wave=Math.max(s.wave,extra.cleared+1);}
 log('«'+name+'» пройдено! +'+gold+' золота · '+items.length+' предм.');persist();render();return {gold,xp,drop,items,winter};},
 onClose(){active=null;if(!dungeon&&run.finished&&extra.cleared>stage){selectedRegion=Math.min(5,Math.floor(extra.cleared/6));selectedStage=Math.min(5,extra.cleared-selectedRegion*6);}render();window.scrollTo(0,0);}});
 if(!opened){active=null;EmberBattleUI.abort();$('stage-info').textContent='Бой сброшен. Нажмите повторно.';}atlas();
}
$('start-stage').onclick=start;render();log('Атлас открыт. Постоянный автобой отключён. Выбирай этап самостоятельно.');persistLocal();setInterval(persist,5000)})();


