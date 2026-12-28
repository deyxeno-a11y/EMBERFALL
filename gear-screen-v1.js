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
 $('gear-filter-title').textContent='Рюкзак · '+G.SLOTS.find(s=>s.id===slot).name;
 const items=gear.items.filter(i=>i.slot===slot&&!G.owner(gear,i.id)).sort((a,b)=>b.tier-a.tier||b.rarity-a.rarity||b.level-a.level);
 $('gear-bag').replaceChildren(...(items.length?items.map(i=>{const n=el('article','gear-bag-card');n.append(itemTile(i));if(chosen){const a=G.stats(i),b=G.stats(chosen);n.append(el('small','gear-compare',Object.keys(G.STATS).map(k=>{const d=(a[k]||0)-(b[k]||0);return d?G.STATS[k]+' '+(d>0?'+':'')+d:null}).filter(Boolean).join(' · ')||'Параметры совпадают'))}const actions=el('div','gear-actions');actions.append(button('Надеть',()=>action('equip',i.id)),button('Продать · '+G.sellValue(i),()=>action('sell',i.id)));n.append(actions);return n}):[el('p','sub','Нет свободных предметов для этого слота. Побеждай в Атласе или подземельях.')]));
}
function dungeons(data){
 const {gear,cleared,start}=data;
 $('dungeon-list').replaceChildren(...G.SETS.map(s=>{const n=el('article','gear-dungeon');n.style.setProperty('--set',s.color);const head=el('div','gear-dungeon-head');head.append(el('span','gear-dungeon-icon',s.icon),el('h3','',s.dungeon));n.append(head,el('p','',s.description),el('small','sub','Босс: '+s.boss+' · 2 предмета комплекта за победу'));for(let floor=1;floor<=3;floor++){const d=G.dungeonInfo(s.id,floor),open=G.canDungeon(gear,cleared,s.id,floor),done=(gear.dungeons[s.id]||0)>=floor,line=el('div','gear-floor');const desc=el('div');desc.append(el('strong','', ['','I · Обычный','II · Сложный','III · Героический'][floor]+(done?' ✓':'')),el('small','sub',open?'Ранг добычи '+floor+' · '+d.gold+' зол.':'Нужно пройти '+d.unlock+' этапов Атласа'+(floor>1?' и предыдущий ранг':'')));line.append(desc,button(open?'В бой':'Закрыто',()=>start(s.id,floor),!open));n.append(line)}return n}));
}
window.EmberGearUI={gearScreen,dungeons,itemTile};
})();
