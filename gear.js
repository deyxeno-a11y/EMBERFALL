(function(root){
'use strict';
const SLOTS=[
 {id:'weapon',name:'Оружие',icon:'⚔',stat:'atk',base:20,names:['Клинок','Длинный меч','Рунный клинок']},
 {id:'helm',name:'Шлем',icon:'♜',stat:'def',base:16,names:['Шлем','Шлем стража','Венец']},
 {id:'armor',name:'Доспех',icon:'🛡',stat:'hp',base:150,names:['Доспех','Панцирь','Латы']},
 {id:'gloves',name:'Перчатки',icon:'✦',stat:'atk',base:12,names:['Перчатки','Наручи','Краги']},
 {id:'boots',name:'Сапоги',icon:'⟡',stat:'speed',base:4,names:['Сапоги','Ботфорты','Поножи']},
 {id:'amulet',name:'Амулет',icon:'◇',stat:'hp',base:100,names:['Амулет','Медальон','Талисман']}
];
const SETS=[
 {id:'ember',name:'Пламя',color:'#e99a67',stat:'atk',bonus:.08,description:'2 предмета: +8% атаки',dungeon:'Горнило пепла',boss:'Кузнец углей',region:0,icon:'🔥'},
 {id:'ward',name:'Оплот',color:'#91bee0',stat:'def',bonus:.15,description:'2 предмета: +15% защиты',dungeon:'Склеп стражей',boss:'Каменный регент',region:1,icon:'🛡'},
 {id:'vital',name:'Исток',color:'#9bdbac',stat:'hp',bonus:.12,description:'2 предмета: +12% HP',dungeon:'Святилище корней',boss:'Древний хранитель',region:2,icon:'🌿'}
];
const RARITIES=[{name:'Обычный',color:'#c2b6b3',mult:1},{name:'Редкий',color:'#82b7fa',mult:1.35},{name:'Эпический',color:'#c395f4',mult:1.7},{name:'Легендарный',color:'#f4bc63',mult:2.15}];
const STATS={hp:'HP',atk:'АТК',def:'ЗАЩ',speed:'СКР'},CAP=250,MAX=10;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),int=(n,d=0)=>Number.isFinite(Number(n))?Math.floor(Number(n)):d;
const pick=(list,rng)=>list[Math.min(list.length-1,Math.floor(rng()*list.length))];
function normalize(raw){
 const out={items:[],equipped:{},seq:0,dungeons:{}},seen=new Set();
 for(const x of (Array.isArray(raw?.items)?raw.items:[]).slice(0,CAP)){
  if(!x||!/^g[0-9]+$/.test(x.id)||seen.has(x.id)||!SLOTS.some(s=>s.id===x.slot)||!SETS.some(s=>s.id===x.set))continue;
  const sub=Object.hasOwn(STATS,x.sub)?x.sub:'hp',rarity=clamp(int(x.rarity),0,3),tier=clamp(int(x.tier,1),1,3),level=clamp(int(x.level),0,MAX);
  seen.add(x.id);out.items.push({id:x.id,slot:x.slot,set:x.set,rarity,tier,level,sub,roll:clamp(int(x.roll,100),90,110)});out.seq=Math.max(out.seq,int(x.id.slice(1)));
 }
 out.seq=Math.max(out.seq,clamp(int(raw?.seq),0,Number.MAX_SAFE_INTEGER-1000));
 const used=new Set();
 for(const [id,slots] of Object.entries(raw?.equipped||{})){
  if(!/^[a-z]+$/.test(id)||!slots||typeof slots!=='object')continue;
  out.equipped[id]={};
  for(const slot of SLOTS){const item=out.items.find(x=>x.id===slots[slot.id]&&x.slot===slot.id);if(item&&!used.has(item.id)){out.equipped[id][slot.id]=item.id;used.add(item.id)}}
 }
 for(const set of SETS)out.dungeons[set.id]=clamp(int(raw?.dungeons?.[set.id]),0,3);
 return out;
}
function itemName(item){const slot=SLOTS.find(s=>s.id===item.slot),set=SETS.find(s=>s.id===item.set);return slot.names[item.tier-1]+' · '+set.name+(item.level?' +'+item.level:'')}
function stats(item){
 const slot=SLOTS.find(s=>s.id===item.slot),mult=RARITIES[item.rarity].mult*(1+(item.tier-1)*.65)*(1+item.level*.12)*item.roll/100;
 const result={};result[slot.stat]=Math.max(1,Math.round(slot.base*mult));
 if(item.rarity>0){const base={hp:65,atk:7,def:8,speed:2}[item.sub];result[item.sub]=(result[item.sub]||0)+Math.max(1,Math.round(base*mult));}
 return result;
}
function owner(data,id){for(const [card,slots] of Object.entries(data.equipped))if(Object.values(slots).includes(id))return card;return null}
function equip(data,id,itemId){
 const item=data.items.find(i=>i.id===itemId);if(!item||owner(data,itemId))return false;
 (data.equipped[id]??={})[item.slot]=itemId;return true;
}
function unequip(data,id,slot){if(!data.equipped[id]?.[slot])return false;delete data.equipped[id][slot];return true}
function upgradeCost(i){return (15+i.level*9)*(i.rarity+1)*i.tier}
function sellValue(i){return 5*i.tier*(i.rarity+1)+Math.floor(i.level*5*i.tier)}
function upgrade(data,id,gold){const i=data.items.find(i=>i.id===id);if(!i||i.level>=MAX||gold<upgradeCost(i))return 0;const cost=upgradeCost(i);i.level++;return cost}
function sell(data,id){const i=data.items.find(i=>i.id===id);if(!i||owner(data,id))return 0;data.items=data.items.filter(x=>x.id!==id);return sellValue(i)}
function bonuses(data,id){
 const flat={hp:0,atk:0,def:0,speed:0},percent={hp:0,atk:0,def:0},counts={};
 for(const itemId of Object.values(data.equipped[id]||{})){
  const i=data.items.find(x=>x.id===itemId);if(!i)continue;
  for(const [k,v] of Object.entries(stats(i)))flat[k]+=v;
  counts[i.set]=(counts[i.set]||0)+1;
 }
 for(const s of SETS)percent[s.stat]+=Math.floor((counts[s.id]||0)/2)*s.bonus;
 return {flat,percent,counts}
}
function roll(data,{set,tier=1,boss=false,rng=Math.random}={}){
 const r=rng(),threshold=boss?[.35,.75,.95]:[.75,.95,.995],rarity=r<threshold[0]?0:r<threshold[1]?1:r<threshold[2]?2:3;
 const slot=pick(SLOTS,rng),setId=set||pick(SETS,rng).id;
 const i={id:'g'+(++data.seq),slot:slot.id,set:setId,rarity,tier,level:0,sub:pick(Object.keys(STATS).filter(k=>k!==slot.stat),rng),roll:90+Math.floor(rng()*21)};
 if(data.items.length>=CAP)return {item:i,sold:sellValue(i)};
 data.items.push(i);return {item:i,sold:0}
}
const dungeonInfo=(set,floor)=>{const s=SETS.find(x=>x.id===set);if(!s||floor<1||floor>3)return null;return {...s,floor,stage:Math.floor(s.region*2)+[1,6,12][floor-1],unlock:[1,6,12][floor-1],gold:[25,65,140][floor-1],xp:[18,36,60][floor-1]}}
const canDungeon=(data,cleared,set,floor)=>{const d=dungeonInfo(set,floor);return !!d&&cleared>=d.unlock&&(floor===1||(data.dungeons[set]||0)>=floor-1)};
const api={SLOTS,SETS,RARITIES,STATS,CAP,MAX,normalize,itemName,stats,owner,equip,unequip,upgradeCost,sellValue,upgrade,sell,bonuses,roll,dungeonInfo,canDungeon};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.EmberGear=api;
})(globalThis);
