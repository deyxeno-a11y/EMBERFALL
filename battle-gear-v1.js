(function(root){
'use strict';
const ROSTER=[
 {id:'hero',name:'Пепельный странник',role:'Воин',icon:'⚔',color:'#e5a65c',hp:1000,atk:110,def:80,speed:100,basic:'Удар клинком',special:'Пепельный вихрь',type:'sweep'},
 {id:'tank',name:'Бастион',role:'Танк',icon:'🛡',color:'#94b7cc',hp:1500,atk:60,def:150,speed:70,basic:'Удар щитом',special:'Несокрушимая стена',type:'guard'},
 {id:'mage',name:'Игнис',role:'Маг',icon:'🔥',color:'#ef7853',hp:750,atk:150,def:45,speed:90,basic:'Огненный заряд',special:'Извержение',type:'fire'},
 {id:'rogue',name:'Сайра',role:'Убийца',icon:'🗡',color:'#b893eb',hp:650,atk:135,def:40,speed:130,basic:'Теневой удар',special:'Тройной разрез',type:'assassin'},
 {id:'heal',name:'Элира',role:'Целитель',icon:'✦',color:'#8fdbab',hp:850,atk:65,def:65,speed:95,basic:'Световой луч',special:'Рассвет',type:'heal'},
 {id:'buff',name:'Вейрон',role:'Поддержка',icon:'✧',color:'#73cbdc',hp:900,atk:80,def:75,speed:110,basic:'Магический импульс',special:'Боевой резонанс',type:'buff'},
 {id:'necro',name:'Морвен',role:'Некромант',icon:'☠',color:'#65c995',hp:810,atk:95,def:62,speed:92,basic:'Костяная стрела',special:'Возвращение души',type:'revive',rarity:'epic',description:'Один раз за бой возвращает павшего союзника; иначе наносит урон и лечит себя.'},
 {id:'berserk',name:'Рунар',role:'Берсерк',icon:'⚒',color:'#f08269',hp:1070,atk:119,def:58,speed:96,basic:'Удар секирой',special:'Кровавая ярость',type:'berserk',rarity:'rare',description:'Чем меньше его HP, тем сильнее особый удар.'},
 {id:'frost',name:'Нерис',role:'Ледяной маг',icon:'❄',color:'#9adcf8',hp:780,atk:125,def:50,speed:100,basic:'Ледяной осколок',special:'Белая буря',type:'frost',rarity:'epic',description:'Поражает всех противников и уменьшает их шкалу хода.'},
 {id:'ranger',name:'Талвен',role:'Лучник',icon:'🏹',color:'#a6d38a',hp:780,atk:122,def:48,speed:120,basic:'Прицельная стрела',special:'Залп охотника',type:'volley',rarity:'rare',description:'Выпускает усиленные стрелы по двум самым слабым целям.'},
 {id:'ward',name:'Аурена',role:'Защитница',icon:'☀',color:'#f3d38c',hp:1130,atk:70,def:112,speed:93,basic:'Солнечный удар',special:'Световой покров',type:'ward',rarity:'rare',description:'Лечит самого раненого союзника и даёт ему щит.'},
 {id:'venom',name:'Веспера',role:'Отравительница',icon:'☣',color:'#bd86e6',hp:790,atk:107,def:52,speed:105,basic:'Токсичный заряд',special:'Ядовитая дымка',type:'venom',rarity:'epic',description:'Накладывает на противников яд, наносящий урон в начале их ходов.'},
 {"id":"storm","name":"Астра","role":"Грозовая ведьма","icon":"⚡","color":"#75d9ff","hp":760,"atk":131,"def":48,"speed":106,"basic":"Разряд","special":"Цепная молния","type":"storm","rarity":"epic","description":"Мощный разряд поражает одну цель, затем перескакивает на остальных врагов."},
 {"id":"sand","name":"Зарек","role":"Страж песков","icon":"⛨","color":"#e8b86d","hp":1350,"atk":66,"def":128,"speed":78,"basic":"Удар бастионом","special":"Песчаный бастион","type":"sand","rarity":"rare","description":"Укрепляет себя и союзников щитами, притягивает одиночные атаки до следующего хода."},
 {"id":"duelist","name":"Равенна","role":"Дуэлянт","icon":"⚔","color":"#ef6588","hp":840,"atk":126,"def":49,"speed":115,"basic":"Кровавый выпад","special":"Танец алых клинков","type":"duelist","rarity":"rare","description":"Атакует самого раненого врага и восстанавливает HP на 65% нанесённого урона."},
 {"id":"alch","name":"Тирен","role":"Алхимик","icon":"⚗","color":"#79e4ad","hp":850,"atk":78,"def":67,"speed":103,"basic":"Едкий раствор","special":"Живительный эликсир","type":"alch","rarity":"rare","description":"Лечит двух самых раненых союзников и очищает их от яда и ослабления защиты."},
 {"id":"moon","name":"Селеста","role":"Лунная жрица","icon":"☾","color":"#c2a8ff","hp":930,"atk":76,"def":74,"speed":108,"basic":"Лунный луч","special":"Прилив луны","type":"moon","rarity":"epic","description":"Заполняет шкалу хода остальных живых союзников на 25% и немного восстанавливает их HP."},
 {"id":"voidknight","name":"Орвейн","role":"Рыцарь пустоты","icon":"♜","color":"#a98bff","hp":1080,"atk":108,"def":86,"speed":89,"basic":"Клинок пустоты","special":"Разлом брони","type":"voidknight","rarity":"epic","description":"Наносит сильный удар, снижает защиту цели на 25% до конца двух её ходов."}
]; 
const STARTERS=['tank','mage','rogue','heal','buff'];
const validFormation=formation=>{const allowed=new Set(ROSTER.map(c=>c.id).filter(id=>id!=='hero')),out=[];for(const id of [...(Array.isArray(formation)?formation:STARTERS)])if(allowed.has(id)&&!out.includes(id)&&out.length<5)out.push(id);return out;};
const FOES=[
 ['Пепельный страж','Пожиратель углей','Искра хаоса','👹','🐺','🔥','#e37d53'],
 ['Послушник затмения','Теневой охотник','Чёрный фантом','☾','🦇','👻','#b097f0'],
 ['Страж корней','Дух чащи','Лунный призрак','🌿','🦌','🌙','#79c5a5'],
 ['Ледяной страж','Морозный зверь','Снежный дух','❄','🐺','💠','#85bfe8'],
 ['Багровый рыцарь','Гончая цитадели','Кровавый мистик','⚔','🐲','🔮','#e98491'],
 ['Страж пустоты','Пожиратель душ','Осколок бездны','☠','🕷','✦','#b398de']
];
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const living=a=>a.filter(c=>c.hp>0);
function allyStats(template,level=1,bonus=0,rank=1,gear={}){
 rank=clamp(Math.floor(Number(rank)||1),1,5);
 const factor=(1+Math.max(0,level-1)*.105)*(1+(rank-1)*.10);
 const stat=(k,value)=>Math.round(value*(1+(gear.percent?.[k]||0))+(gear.flat?.[k]||0));
 return {...template,level,rank,hp:stat("hp",template.hp*factor),atk:stat("atk",template.atk*factor+bonus),def:stat("def",template.def*factor),speed:stat("speed",template.speed)};
}
function unit(t,side){
 return {...t,side,maxHp:t.hp,meter:0,shield:0,buff:0,cd:1,turns:0,phase:0,poison:0,poisonDamage:0,revived:false,taunt:0,armorBreak:0};
}
function makeBattle({stage=0,name='',levels={},ranks={},formation=STARTERS,heroBonus=0,gear={},dungeon=null,rng=Math.random}={}){
 stage=clamp(Math.floor(stage),0,35);
 const boss=!!dungeon||stage%6===5, maxWaves=boss?3:2;
 const allies=['hero',...validFormation(formation)].map(id=>{const t=ROSTER.find(x=>x.id===id);return unit(allyStats(t,levels[id]||1,id==='hero'?Math.max(0,heroBonus):0,ranks[id]||1,gear[id]),'ally')});
 let wave=0,enemies=[],turn=0,done=null,round=1;
 const region=FOES[dungeon?.region??Math.floor(stage/6)];
 function nextWave(){
  wave++;
  const scale=(1+stage*.105+(wave-1)*.15)*(dungeon?[1,1.10,1.20,1.28][dungeon.floor]||1:1), final=boss&&wave===maxWaves;
  const types=[
   {hp:510,atk:77,def:55,speed:80,role:'Страж',type:'guard'},
   {hp:400,atk:95,def:35,speed:104,role:'Хищник',type:'assassin'},
   {hp:350,atk:93,def:30,speed:92,role:'Маг',type:'fire'}
  ];
  enemies=types.map((t,i)=>unit({...t,id:'e'+wave+'-'+i,name:region[i],icon:region[3+i],color:region[6],hp:Math.round(t.hp*scale),atk:Math.round(t.atk*scale),def:Math.round(t.def*scale),basic:'Удар',special:i===0?'Каменная броня':i===1?'Раздирание':'Тёмная вспышка'},'enemy'));
  if(final){
   const t={id:'boss'+wave,name:dungeon?.boss||name||'Владыка',role:'Босс',icon:'♜',color:'#f2a26d',hp:Math.round(1850*scale),atk:Math.round(130*scale),def:Math.round(75*scale),speed:105,basic:'Сокрушение',special:'Гнев владыки',type:'boss'};
   enemies=[enemies[0],unit(t,'enemy'),enemies[2]];
  }
  for(const a of living(allies)){a.meter=0;if(wave>1)a.hp=Math.min(a.maxHp,a.hp+Math.ceil(a.maxHp*.14));}
 }
 nextWave();
 function hit(a,t,mult=1,ignore=0){
  if(!t||t.hp<=0)return null;
  const crit=rng()<.13;
  let damage=Math.max(1,Math.round(a.atk*mult*(a.buff>0?1.28:1)*(crit?1.55:1)*100/(100+t.def*(t.armorBreak>0?.75:1)*(1-ignore))*(.92+rng()*.16)));
  const blocked=Math.min(t.shield,damage);t.shield-=blocked;
  const dealt=Math.min(t.hp,damage-blocked);t.hp-=dealt;
  return {id:t.id,kind:'damage',text:(crit?'! ':'')+'−'+dealt+(blocked?' · '+blocked+' щит':''),amount:dealt,crit,dead:t.hp===0};
 }
 function heal(t,amount){const n=Math.min(t.maxHp-t.hp,Math.round(amount));t.hp+=n;return {id:t.id,kind:'heal',amount:n,text:'+'+n}}
 function shield(t,amount){t.shield=Math.min(Math.round(t.maxHp*.55),t.shield+Math.round(amount));return {id:t.id,kind:'shield',text:'ЩИТ +'+Math.round(amount)}}
 function pick(a,targets,weak=false){
  const taunter=targets.find(t=>t.taunt>0);if(taunter)return taunter;
  if(weak)return targets.reduce((x,y)=>x.hp/x.maxHp<=y.hp/y.maxHp?x:y);
  if(a.side==='enemy'){const tank=targets.find(c=>c.id==='tank');if(tank&&rng()<.62)return tank;}
  return targets[Math.floor(rng()*targets.length)];
 }
 function step(){
  if(done)return {kind:'end',result:done};
  if(!living(allies).length){done='loss';return {kind:'end',result:done}}
  if(!living(enemies).length){
   if(wave===maxWaves){done='win';return {kind:'end',result:done}}
   nextWave();return {kind:'wave',wave};
  }
  if(turn>=500){done='loss';return {kind:'end',result:done,reason:'Лимит ходов'}}
  const all=[...living(allies),...living(enemies)];
  const delta=Math.min(...all.map(c=>Math.max(0,100-c.meter)/c.speed));
  all.forEach(c=>c.meter+=delta*c.speed);
  const a=all.reduce((x,y)=>y.meter>x.meter+1e-6?y:x);a.meter=Math.max(0,a.meter-100);
  const team=living(a.side==='ally'?allies:enemies),targets=living(a.side==='ally'?enemies:allies);
  a.turns++;turn++;if(a.taunt>0)a.taunt--;round=Math.floor((turn-1)/Math.max(1,allies.length+enemies.length))+1;
  let special=a.cd<=0, skill=a.basic, effects=[];
  const sideUnits=a.side==='ally'?allies:enemies;
  if(a.poison>0){const damage=Math.min(a.hp,a.poisonDamage);a.hp-=damage;a.poison--;effects.push({id:a.id,kind:'damage',text:'Яд −'+damage,amount:damage,dead:a.hp===0});if(a.hp<=0)return {kind:'action',actor:a.id,side:a.side,skill:'Яд',special:false,effects,round,turn};}
  if(a.type==='heal'&&!team.some(t=>t.hp<t.maxHp*.8))special=false;
  if(a.type==='boss'&&a.hp<a.maxHp*.5&&!a.phase){a.phase=1;a.atk=Math.round(a.atk*1.25);a.speed+=15;special=true;}
  if(special){
   skill=a.special;a.cd=a.type==='boss'?2:3;
   switch(a.type){
    case 'sweep':case 'fire': effects.push(...targets.map(t=>hit(a,t,a.type==='fire'?1.55:1.35)));break;
    case 'guard':effects.push(...team.map(t=>shield(t,t.maxHp*(a.side==='ally'?.16:.08)+a.def*(a.side==='ally'?.22:.1))));break;
    case 'assassin':{const t=pick(a,targets,true);for(let i=0;i<3&&t.hp>0;i++)effects.push(hit(a,t,.78,.25));break;}
    case 'heal':effects.push(...team.filter(t=>t.hp>0&&t.hp<t.maxHp).map(t=>heal(t,t.maxHp*.22+a.atk*.65)));break;
    case 'buff':effects.push(...team.filter(t=>t.hp>0).map(t=>{t.buff=Math.max(t.buff,3);return {id:t.id,kind:'buff',text:'АТК ↑'}}));break;
    case 'boss':effects.push(...targets.map(t=>hit(a,t,1.45)));break;
    case 'revive':{const fallen=sideUnits.find(t=>t.hp===0);if(fallen&&!a.revived){a.revived=true;fallen.hp=Math.ceil(fallen.maxHp*.32);fallen.shield=0;fallen.meter=0;fallen.poison=0;fallen.armorBreak=0;fallen.taunt=0;effects.push({id:fallen.id,kind:'heal',text:'ВОЗРОЖДЕНИЕ',amount:fallen.hp});}else{const t=pick(a,targets);effects.push(hit(a,t,1.6));effects.push(heal(a,a.atk*.9));}break;}
    case 'berserk':effects.push(hit(a,pick(a,targets),1.6+(1-a.hp/a.maxHp)*1.25,.1));break;
    case 'frost':for(const t of targets){effects.push(hit(a,t,1.05));if(t.hp>0){t.meter=Math.max(0,t.meter-45);effects.push({id:t.id,kind:'buff',text:'ХОД ↓'});}}break;
    case 'volley':effects.push(...[...targets].sort((x,y)=>x.hp/x.maxHp-y.hp/y.maxHp).slice(0,2).map(t=>hit(a,t,1.65,.15)));break;
    case 'ward':{const t=team.filter(x=>x.hp>0).reduce((x,y)=>x.hp/x.maxHp<y.hp/y.maxHp?x:y);effects.push(heal(t,t.maxHp*.24+a.atk*.5),shield(t,t.maxHp*.25));break;}
    case 'storm':{const t=pick(a,targets);effects.push(hit(a,t,1.6));for(const other of targets.filter(x=>x!==t))effects.push(hit(a,other,.85));break;}
    case 'sand':{a.taunt=1;effects.push(...team.map(t=>shield(t,t.maxHp*(t===a?.30:.10)+a.def*.15)),{id:a.id,kind:'buff',text:'ПРОВОКАЦИЯ'});break;}
    case 'duelist':{const t=pick(a,targets,true),h=hit(a,t,2.0,.12);if(h){effects.push(h,heal(a,h.amount*.65));}break;}
    case 'alch':{for(const t of [...team].sort((x,y)=>x.hp/x.maxHp-y.hp/y.maxHp).slice(0,2)){effects.push(heal(t,t.maxHp*.24+a.atk*.45));if(t.poison||t.armorBreak){t.poison=0;t.poisonDamage=0;t.armorBreak=0;effects.push({id:t.id,kind:'buff',text:'ОЧИЩЕНИЕ'});}}break;}
    case 'moon':{for(const t of team.filter(x=>x!==a)){t.meter=Math.min(100,t.meter+25);effects.push(heal(t,t.maxHp*.07),{id:t.id,kind:'buff',text:'ХОД ↑'});}break;}
    case 'voidknight':{const t=pick(a,targets);effects.push(hit(a,t,1.8));if(t.hp>0){t.armorBreak=2;effects.push({id:t.id,kind:'buff',text:'ЗАЩ ↓'});}break;}
    case 'venom':for(const t of targets){effects.push(hit(a,t,.8));if(t.hp>0){t.poison=3;t.poisonDamage=Math.max(t.poisonDamage,Math.round(a.atk*.5));effects.push({id:t.id,kind:'buff',text:'ЯД'});}}break;
   }
  }else{a.cd=Math.max(0,a.cd-1);effects.push(hit(a,pick(a,targets,a.type==='assassin'),1,a.type==='assassin'?.13:0))}
  if(a.buff>0&&a.type!=='buff')a.buff--;
  if(a.armorBreak>0)a.armorBreak--;
  return {kind:'action',actor:a.id,side:a.side,skill,special,effects:effects.filter(Boolean),round,turn};
 }
 return {allies,get enemies(){return enemies},get wave(){return wave},maxWaves,get turn(){return turn},get round(){return round},get done(){return done},boss,stage,step};
}
const api={ROSTER,STARTERS,validFormation,allyStats,makeBattle};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.EmberBattle=api;
})(globalThis);

