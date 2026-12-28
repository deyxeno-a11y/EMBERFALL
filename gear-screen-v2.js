(()=>{'use strict';
const $=id=>document.getElementById(id),G=EmberGear,B=EmberBattle;
let selected='hero',slot='weapon',notice='';
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const button=(txt,fn,disabled=false,cls='ef-collection-btn')=>{const b=el('button',cls,txt);b.type='button';b.disabled=disabled;b.onclick=fn;return b};
const fmt=n=>Math.round(n).toLocaleString('ru-RU');
const statText=stats=>Object.entries(stats).filter(([,v])=>v).map(([k,v])=>G.STATS[k]+' +'+fmt(v)).join(' · ');
const itemTile=item=>{const n=el('div','gear-item');n.style.setProperty('--rarity',G.RARITIES[item.rarity].color);const icon=el('span','gear-icon',G.SLOTS.find(s=>s.id===item.slot).icon);const heading=el('div','gear-item-heading');heading.append(el('strong','',G.itemName(item)),el('small','',G.RARITIES[item.rarity].name+' · ранг '+item.tier),el('span','gear-stat',statText(G.stats(item))));n.append(icon,heading);return n};
function gearScreen(data){
 const {gear,owned,formation,levels,ranks,heroBonus,gold,change}=data;
 if(!owned.includes(selected)&&selected!=='hero')selected='hero';
 $('gear-gold').textContent=fmt(gold)+' золота';$('gear-count').textContent=gear.items.length+' / '+G.CAP;
 const ids=['hero',...formation,...owned.filter(id=>!formation.includes(id))];
 $('gear-heroes').replaceChildren(...ids.map(id=>{const t=B.ROSTER.find(t=>t.id===id),b=button(t.name,()=>{selected=id;notice='';gearScreen(data)},false,'gear-select');b.classList.toggle('selected',id===selected);b.setAttribute('aria-pressed',String(id===selected));return b}));
 const t=B.ROSTER.find(t=>t.id===selected),bon=G.bonuses(gear,selected),base=B.allyStats(t,levels[selected]||1,selected==='hero'?heroBonus:0,ranks[selected]||1),actual=B.allyStats(t,levels[selected]||1,selected==='hero'?heroBonus:0,ranks[selected]||1,bon);
 $('gear-character').textContent=t.name+' · Ур. '+actual.level;
 $('gear-total').replaceChildren(...Object.keys(G.STATS).map(k=>{const n=el('div','gear-summary-stat');n.append(el('small','',G.STATS[k]),el('strong','',fmt(actual[k])),el('small','gear-stat',actual[k]>base[k]?'+'+fmt(actual[k]-base[k]):'—'));return n}));
 $('gear-sets').replaceChildren(...G.SETS.map(s=>{const n=el('span','gear-set',s.name+' '+(bon.counts[s.id]||0)+'/6 · '+s.description);n.classList.toggle('active',(bon.counts[s.id]||0)>=2);n.style.setProperty('--set',s.color);return n}));
 const equipped=gear.equipped[selected]||{};
 $('gear-slots').replaceChildren(...G.SLOTS.map(s=>{const i=gear.items.find(i=>i.id===equipped[s.id]),b=button('',()=>{slot=s.id;notice='';gearScreen(data)},false,'gear-slot');b.classList.toggle('selected',s.id===slot);b.append(el('span','gear-slot-icon',s.icon),el('strong','',s.name),el('small','',i?G.itemName(i):'Пусто'));if(i)b.style.setProperty('--rarity',G.RARITIES[i.rarity].color);return b}));
 const chosen=gear.items.find(i=>i.id===equipped[slot]),detail=$('gear-equipped');detail.replaceChildren();
 const action=(type,id)=>{notice=change(type,selected,id,slot)||'';if(notice)$('gear-notice').textContent=notice};
 if(chosen){detail.append(itemTile(chosen));const actions=el('div','gear-actions');actions.append(button('Снять',()=>action('unequip',chosen.id)),button(chosen.level>=G.MAX?'Максимум +10':'Улучшить · '+fmt(G.upgradeCost(chosen))+' зол.',()=>action('upgrade',chosen.id),chosen.level>=G.MAX||gold<G.upgradeCost(chosen)));detail.append(actions)}
 else detail.append(el('p','sub','Слот свободен. Экипируй предмет из рюкзака.'));
 $('gear-notice').textContent=notice;
 $('gear-filter-title').textContent='Доступные предметы · '+G.SLOTS.find(s=>s.id===slot).name;
 const items=gear.items.filter(i=>i.slot===slot&&!G.owner(gear,i.id)).sort((a,b)=>b.tier-a.tier||b.rarity-a.rarity||b.level-a.level);
 $('gear-bag').replaceChildren(...(items.length?items.map(i=>{const n=el('article','gear-bag-card');n.append(itemTile(i));if(chosen){const a=G.stats(i),b=G.stats(chosen);n.append(el('small','gear-compare',Object.keys(G.STATS).map(k=>{const d=(a[k]||0)-(b[k]||0);return d?G.STATS[k]+' '+(d>0?'+':'')+d:null}).filter(Boolean).join(' · ')||'Параметры совпадают'))}const actions=el('div','gear-actions');actions.append(button('Надеть',()=>action('equip',i.id)),button('Продать · '+G.sellValue(i),()=>action('sell',i.id)));n.append(actions);return n}):[el('p','sub','Нет свободных предметов для этого слота. Побеждай в Атласе или подземельях.')]));
}
function dungeons(data){
 const {gear,cleared,start}=data;
 $('dungeon-list').replaceChildren(...G.SETS.map(s=>{const n=el('article','gear-dungeon');n.style.setProperty('--set',s.color);const head=el('div','gear-dungeon-head');head.append(el('span','gear-dungeon-icon',s.icon),el('h3','',s.dungeon));n.append(head,el('p','',s.description),el('small','sub','Босс: '+s.boss+' · 2 предмета комплекта за победу'));for(let floor=1;floor<=3;floor++){const d=G.dungeonInfo(s.id,floor),open=G.canDungeon(gear,cleared,s.id,floor),done=(gear.dungeons[s.id]||0)>=floor,line=el('div','gear-floor');const desc=el('div');desc.append(el('strong','', ['','I · Обычный','II · Сложный','III · Героический'][floor]+(done?' ✓':'')),el('small','sub',open?'Ранг добычи '+floor+' · '+d.gold+' зол.':'Нужно пройти '+d.unlock+' этапов Атласа'+(floor>1?' и предыдущий ранг':'')));line.append(desc,button(open?'В бой':'Закрыто',()=>start(s.id,floor),!open));n.append(line)}return n}));
}
let bagState={slot:'all',rarity:'all',status:'all',sort:'new',item:null,target:'hero',notice:''};
function bagScreen(data,fresh=false){
 const {gear,owned,formation,gold,change}=data;
 const ids=['hero',...formation,...owned.filter(id=>!formation.includes(id))],name=id=>B.ROSTER.find(t=>t.id===id)?.name||'Неизвестная карта';
 if(fresh){bagState={slot:'all',rarity:'all',status:'all',sort:'new',item:null,target:bagState.target,notice:''};}
 if(!ids.includes(bagState.target))bagState.target='hero';
 const select=(id,key,options)=>{const n=$(id);n.replaceChildren(...options.map(([value,label])=>{const o=el('option','',label);o.value=value;return o}));n.value=bagState[key];n.onchange=()=>{bagState[key]=n.value;bagState.notice='';bagScreen(data)};};
 select('bag-slot','slot',[['all','Все типы'],...G.SLOTS.map(s=>[s.id,s.name])]);
 select('bag-rarity','rarity',[['all','Любая'],...G.RARITIES.map((r,i)=>[String(i),r.name])]);
 select('bag-status','status',[['all','Все предметы'],['free','Свободные'],['worn','Надетые']]);
 select('bag-sort','sort',[['new','Сначала новые'],['rarity','По редкости'],['tier','По рангу'],['level','По заточке']]);
 const equippedCount=gear.items.filter(i=>G.owner(gear,i.id)).length;
 $('bag-gold').textContent=fmt(gold)+' золота';$('bag-capacity').textContent=gear.items.length+' / '+G.CAP;
 $('bag-equipped-count').textContent='Надето: '+equippedCount+' · Свободно: '+(gear.items.length-equippedCount);
 const num=i=>Number(i.id.slice(1));
 const items=gear.items.filter(i=>(bagState.slot==='all'||i.slot===bagState.slot)&&(bagState.rarity==='all'||String(i.rarity)===bagState.rarity)&&(bagState.status==='all'||(bagState.status==='worn')===!!G.owner(gear,i.id))).sort((a,b)=>({rarity:b.rarity-a.rarity,tier:b.tier-a.tier,level:b.level-a.level,new:0}[bagState.sort])||num(b)-num(a));
 $('bag-count').textContent='Предметы: '+items.length;
 if(!items.some(i=>i.id===bagState.item))bagState.item=items[0]?.id||null;
 $('bag-items').replaceChildren(...(items.length?items.map(i=>{const b=button('',()=>{bagState.item=i.id;bagState.notice='';bagScreen(data)},false,'bag-entry');b.classList.toggle('selected',i.id===bagState.item);b.setAttribute('aria-pressed',String(i.id===bagState.item));b.append(itemTile(i));const owner=G.owner(gear,i.id);if(owner)b.append(el('small','bag-owner','На карте: '+name(owner)));return b}):[el('p','bag-empty',gear.items.length?'Нет предметов по выбранным фильтрам.':'Рюкзак пуст. Пройди этап Атласа или подземелье, чтобы получить добычу.')]));
 const detail=$('bag-detail');detail.replaceChildren();
 const item=items.find(i=>i.id===bagState.item);$('bag-notice').textContent=bagState.notice;
 if(!item){detail.append(el('p','sub','Выбери предмет.'));return;}
 const owner=G.owner(gear,item.id),set=G.SETS.find(s=>s.id===item.set);
 detail.append(el('h3','','Предмет'),itemTile(item),el('p','gear-set active',set.description),el('small','sub',owner?'Надето на: '+name(owner):'Свободный предмет'));
 const action=(type,card)=>{bagState.notice=change(type,card,item.id,item.slot)||'';$('bag-notice').textContent=bagState.notice;};
 const actions=el('div','bag-actions');
 if(owner){actions.append(button('Снять',()=>action('unequip',owner)));}
 else{
  const label=el('label','bag-target','Надеть на карту'),sel=el('select');
  for(const id of ids){const o=el('option','',name(id));o.value=id;sel.append(o)}sel.value=bagState.target;
  sel.onchange=()=>{bagState.target=sel.value;bagState.notice='';bagScreen(data)};label.append(sel);detail.append(label);
  const old=gear.items.find(i=>i.id===gear.equipped[bagState.target]?.[item.slot]);
  if(old)detail.append(el('small','sub','Замена: '+G.itemName(old)+' вернётся в рюкзак'));
  actions.append(button(old?'Заменить':'Надеть',()=>action('equip',bagState.target)));
 }
 actions.append(button(item.level>=G.MAX?'Максимум +10':'Улучшить · '+fmt(G.upgradeCost(item))+' зол.',()=>action('upgrade',owner||bagState.target),item.level>=G.MAX||gold<G.upgradeCost(item)));
 if(!owner){const sell=button('Продать · '+fmt(G.sellValue(item))+' зол.',()=>{if(sell.dataset.confirm==='yes'){action('sell',bagState.target);return;}sell.dataset.confirm='yes';sell.textContent='Подтвердить продажу';});actions.append(sell);}
 detail.append(actions);
}
window.EmberGearUI={gearScreen,dungeons,itemTile,bagScreen};
})();

