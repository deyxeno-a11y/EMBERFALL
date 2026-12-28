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
 {"id":"voidknight","name":"Орвейн","role":"Рыцарь пустоты","icon":"♜","color":"#a98bff","hp":1080,"atk":108,"def":86,"speed":89,"basic":"Клинок пустоты","special":"Разлом брони","type":"voidknight","rarity":"epic","description":"Наносит сильный удар, снижает защиту цели на 25% до конца двух её ходов."},
 {"id":"phoenix","name":"Кайра","role":"Рыцарь феникса","icon":"✹","color":"#ffad62","hp":1020,"atk":112,"def":73,"speed":96,"basic":"Пылающий клинок","special":"Крылья феникса","type":"phoenix","rarity":"epic","description":"Поражает всех врагов огнём и лечит самого раненого союзника."},
 {"id":"inquisitor","name":"Дариан","role":"Инквизитор","icon":"⛓","color":"#b7a6e5","hp":940,"atk":110,"def":79,"speed":97,"basic":"Клеймо","special":"Разрушение печатей","type":"inquisitor","rarity":"rare","description":"Снимает щит и усиления атаки, защиты и крита с основной цели, затем наносит мощный удар."},
 {"id":"druid","name":"Мираэль","role":"Друид","icon":"❧","color":"#83d99a","hp":940,"atk":67,"def":77,"speed":99,"basic":"Шип лозы","special":"Живые корни","type":"druid","rarity":"rare","description":"Три самых раненых союзника восстанавливают по 9% HP в начале каждого из трёх следующих ходов."},
 {"id":"runesmith","name":"Броган","role":"Рунный кузнец","icon":"⚒","color":"#77c6e9","hp":1200,"atk":75,"def":111,"speed":86,"basic":"Рунный молот","special":"Руны стойкости","type":"runesmith","rarity":"rare","description":"Повышает защиту всех живых союзников на 20% в течение двух ходов."},
 {"id":"specter","name":"Лисса","role":"Призрачная танцовщица","icon":"✦","color":"#bc8bfa","hp":755,"atk":123,"def":50,"speed":122,"basic":"Призрачный росчерк","special":"Танец сумрака","type":"specter","rarity":"epic","description":"Бьёт двух самых быстрых врагов, уменьшая их скорость на 25% на два хода."},
 {"id":"oracle","name":"Элион","role":"Звёздный оракул","icon":"✧","color":"#f2da92","hp":890,"atk":78,"def":71,"speed":104,"basic":"Звёздный луч","special":"Созвездие судьбы","type":"oracle","rarity":"epic","description":"Повышает шанс критического удара всей команды на 20 процентных пунктов на два хода."},
{"id":"squire","name":"Эдрик","role":"Оруженосец","type":"sweep","hp":1050,"atk":95,"def":80,"speed":98,"special":"Круговой удар","basic":"Стальной выпад","icon":"⚔","color":"#c4b3a0","rarity":"common","description":"Круговым ударом поражает всех противников."},
{"id":"sentinel","name":"Гаррет","role":"Страж","type":"guard","hp":1250,"atk":60,"def":115,"speed":80,"special":"Стена щитов","basic":"Удар щитом","icon":"⛨","color":"#a7b5c0","rarity":"common","description":"Накладывает щиты на всю команду."},
{"id":"ember","name":"Лира","role":"Пиромант","type":"fire","hp":720,"atk":120,"def":45,"speed":96,"special":"Огненная волна","basic":"Искра","icon":"🔥","color":"#fa8750","rarity":"common","description":"Поражает всех врагов огненной волной."},
{"id":"scout","name":"Финн","role":"Разведчик","type":"volley","hp":750,"atk":110,"def":48,"speed":118,"special":"Двойной выстрел","basic":"Быстрая стрела","icon":"🏹","color":"#a9d58a","rarity":"common","description":"Поражает двух самых раненых врагов."},
{"id":"medic","name":"Нора","role":"Лекарь","type":"heal","hp":820,"atk":65,"def":60,"speed":100,"special":"Целебный свет","basic":"Световой импульс","icon":"✚","color":"#9de7b3","rarity":"common","description":"Восстанавливает здоровье раненых союзников."},
{"id":"bard","name":"Люциан","role":"Бард","type":"buff","hp":850,"atk":75,"def":65,"speed":108,"special":"Боевой гимн","basic":"Звуковой импульс","icon":"♫","color":"#cfabea","rarity":"common","description":"Усиливает атаку всей команды."},
{"id":"blade","name":"Касс","role":"Мечник","type":"assassin","hp":720,"atk":115,"def":45,"speed":120,"special":"Три росчерка","basic":"Режущий выпад","icon":"🗡","color":"#bfa5db","rarity":"common","description":"Трижды атакует самого раненого противника, частично игнорируя защиту."},
{"id":"hunter","name":"Роан","role":"Охотник","type":"volley","hp":800,"atk":105,"def":55,"speed":110,"special":"Залп стрел","basic":"Прицельный выстрел","icon":"🏹","color":"#c7c28a","rarity":"common","description":"Выпускает усиленные стрелы по двум самым раненым врагам."},
{"id":"ice","name":"Эйра","role":"Ученица льда","type":"frost","hp":740,"atk":105,"def":48,"speed":99,"special":"Ледяной ветер","basic":"Ледяная игла","icon":"❄","color":"#9edffb","rarity":"common","description":"Поражает всех врагов и отнимает 45% шкалы хода."},
{"id":"monk","name":"Тарис","role":"Монах","type":"ward","hp":980,"atk":65,"def":85,"speed":95,"special":"Защитная молитва","basic":"Удар ладонью","icon":"☀","color":"#f2d49a","rarity":"common","description":"Лечит и защищает щитом наиболее раненого союзника."},
{"id":"raider","name":"Бран","role":"Налётчик","type":"berserk","hp":950,"atk":110,"def":55,"speed":100,"special":"Яростный удар","basic":"Удар топором","icon":"⚒","color":"#ed8c75","rarity":"common","description":"Наносит тем больше урона, чем меньше осталось собственного здоровья."},
{"id":"herbalist","name":"Мелия","role":"Травница","type":"druid","hp":850,"atk":60,"def":65,"speed":98,"special":"Целебные травы","basic":"Шип трав","icon":"❧","color":"#8bd3a0","rarity":"common","description":"Восстанавливает здоровье трёх наиболее раненых союзников в течение трёх ходов."},
{"id":"smith","name":"Орик","role":"Кузнец","type":"runesmith","hp":1100,"atk":70,"def":100,"speed":85,"special":"Закалка брони","basic":"Удар молотом","icon":"⚒","color":"#b7c8dc","rarity":"common","description":"Повышает защиту всей команды на 20% на два хода."},
{"id":"witch","name":"Вельма","role":"Ведьма","type":"venom","hp":760,"atk":95,"def":50,"speed":105,"special":"Горький туман","basic":"Проклятая искра","icon":"☣","color":"#c39be6","rarity":"common","description":"Поражает всех врагов и накладывает яд на три хода."}
,
{"id":"winter_frostfather","name":"Дед Мороз","role":"Танк","icon":"❄","color":"#a4daf5","hp":1260,"atk":70,"def":120,"speed":82,"basic":"Удар посохом","special":"Морозный купол","type":"guard","rarity":"epic","description":"Создаёт ледяные щиты на всей команде.","collection":"winter"},
{"id":"winter_maiden","name":"Снегурочка","role":"Ледяной маг","icon":"❄","color":"#bcecff","hp":790,"atk":122,"def":53,"speed":103,"basic":"Снежная игла","special":"Новогодняя метель","type":"frost","rarity":"epic","description":"Наносит урон всем врагам и отнимает у них 45% шкалы хода.","collection":"winter"},
{"id":"winter_nutcracker","name":"Щелкунчик","role":"Воин","icon":"⚔","color":"#eaa772","hp":1030,"atk":110,"def":77,"speed":101,"basic":"Парадный выпад","special":"Марш зимней стражи","type":"sweep","rarity":"rare","description":"Круговым ударом поражает всех противников.","collection":"winter"},
{"id":"winter_stag","name":"Северный олень","role":"Защитник","icon":"✧","color":"#b9e3d7","hp":1050,"atk":72,"def":95,"speed":98,"basic":"Удар рогами","special":"Защита северных звёзд","type":"ward","rarity":"rare","description":"Лечит наиболее раненого союзника и даёт ему щит.","collection":"winter"},
{"id":"winter_ginger","name":"Пряничный рыцарь","role":"Берсерк","icon":"⚒","color":"#edab77","hp":1040,"atk":116,"def":60,"speed":99,"basic":"Карамельный удар","special":"Имбирная ярость","type":"berserk","rarity":"epic","description":"Особый удар становится сильнее при потере собственного здоровья.","collection":"winter"},
{"id":"winter_fairy","name":"Фея ёлочных огней","role":"Поддержка","icon":"✦","color":"#e7d28b","hp":880,"atk":75,"def":70,"speed":108,"basic":"Искра гирлянды","special":"Сияние праздника","type":"oracle","rarity":"epic","description":"Повышает шанс критического удара всей команды на 20 процентных пунктов на два хода.","collection":"winter"},
{id:"winter_grimm",name:"Гримм",role:"Ослабление",icon:"✦",color:"#98d67a",hp:940,atk:104,def:72,speed:103,basic:"Коварный удар",special:"Кража праздничных огней",type:"winter_thief",rarity:"legendary",collection:"winter",exclusive:"winter_final",description:"Снимает щиты и усиления со всех врагов, снижает их атаку на 20% на два хода."}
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
 return {...t,side,maxHp:t.hp,meter:0,shield:0,buff:0,cd:1,turns:0,phase:0,poison:0,poisonDamage:0,revived:false,taunt:0,armorBreak:0,regen:0,fortify:0,slow:0,focus:0,weaken:0};
}
function makeBattle({stage=0,name='',levels={},ranks={},formation=STARTERS,heroBonus=0,gear={},dungeon=null,story=null,rng=Math.random}={}){
 stage=clamp(Math.floor(stage),0,35);
 const boss=!!story||!!dungeon||stage%6===5, maxWaves=boss?3:2;
 const allies=['hero',...validFormation(formation)].map(id=>{const t=ROSTER.find(x=>x.id===id);return unit(allyStats(t,levels[id]||1,id==='hero'?Math.max(0,heroBonus):0,ranks[id]||1,gear[id]),'ally')});
 let wave=0,enemies=[],turn=0,done=null,round=1;
 const region=FOES[dungeon?.region??Math.floor(stage/6)];
 function nextWave(){
  wave++;
  const scale=story?story.scale*(1+stage*.075+(wave-1)*.12):(1+stage*.105+(wave-1)*.15)*(dungeon?[1,1.10,1.20,1.28][dungeon.floor]||1:1), final=boss&&wave===maxWaves;
  const types=[
   {hp:510,atk:77,def:55,speed:80,role:'Страж',type:'guard'},
   {hp:400,atk:95,def:35,speed:104,role:'Хищник',type:'assassin'},
   {hp:350,atk:93,def:30,speed:92,role:'Маг',type:'fire'}
  ];
  enemies=types.map((t,i)=>unit({...t,id:'e'+wave+'-'+i,name:region[i],icon:region[3+i],color:region[6],hp:Math.round(t.hp*scale),atk:Math.round(t.atk*scale),def:Math.round(t.def*scale),basic:'Удар',special:i===0?'Каменная броня':i===1?'Раздирание':'Тёмная вспышка'},'enemy'));
  if(story){
   enemies=types.map((t,i)=>unit({...t,id:'e'+wave+'-'+i,name:story.enemies[i],icon:story.avatars[i],color:story.color,collection:'winter',storyMinion:i,storyArt:i===0?5:undefined,hp:Math.round(t.hp*scale),atk:Math.round(t.atk*scale),def:Math.round(t.def*scale),basic:'Ледяной удар',special:['Морозный щит','Леденящий разрез','Снежный вихрь'][i],type:i===2?'frost':t.type},'enemy'));
   if(final){const b=story.stats;enemies=[enemies[0],unit({id:'boss'+wave,name:story.boss,role:'Босс',icon:story.icon,color:story.color,collection:'winter',storyBoss:true,storyArt:story.art,hp:Math.round(b.hp*scale),atk:Math.round(b.atk*scale),def:Math.round(b.def*scale),speed:b.speed,basic:'Удар инея',special:story.skill,type:story.type},'enemy'),enemies[2]];}
  }else if(final){
   const t={id:'boss'+wave,name:dungeon?.boss||name||'Владыка',role:'Босс',icon:'♜',color:'#f2a26d',hp:Math.round(1850*scale),atk:Math.round(130*scale),def:Math.round(75*scale),speed:105,basic:'Сокрушение',special:'Гнев владыки',type:'boss'};
   enemies=[enemies[0],unit(t,'enemy'),enemies[2]];
  }
  for(const a of living(allies)){a.meter=0;if(wave>1)a.hp=Math.min(a.maxHp,a.hp+Math.ceil(a.maxHp*.14));}
 }
 nextWave();
 function hit(a,t,mult=1,ignore=0){
  if(!t||t.hp<=0)return null;
  const crit=rng()<(.13+(a.focus>0?.20:0));
  let damage=Math.max(1,Math.round(a.atk*mult*(a.weaken>0?.8:1)*(a.buff>0?1.28:1)*(crit?1.55:1)*100/(100+t.def*(t.fortify>0?1.2:1)*(t.armorBreak>0?.75:1)*(1-ignore))*(.92+rng()*.16)));
  const blocked=Math.min(t.shield,damage);t.shield-=blocked;
  const dealt=Math.min(t.hp,damage-blocked);t.hp-=dealt;
  return {id:t.id,kind:'damage',text:(crit?'! ':'')+'−'+dealt+(blocked?' · '+blocked+' щит':''),amount:dealt,blocked,crit,dead:t.hp===0};
 }
 function heal(t,amount){const n=Math.min(t.maxHp-t.hp,Math.round(amount));t.hp+=n;return {id:t.id,kind:'heal',amount:n,text:'+'+n}}
 function shield(t,amount){const before=t.shield;t.shield=Math.min(Math.round(t.maxHp*.55),t.shield+Math.round(amount));const gain=t.shield-before;return {id:t.id,kind:'shield',amount:gain,text:'ЩИТ +'+gain}}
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
  const speed=c=>c.speed*(c.slow>0?.75:1);
  const delta=Math.min(...all.map(c=>Math.max(0,100-c.meter)/speed(c)));
  all.forEach(c=>c.meter+=delta*speed(c));
  const a=all.reduce((x,y)=>y.meter>x.meter+1e-6?y:x);a.meter=Math.max(0,a.meter-100);
  const team=living(a.side==='ally'?allies:enemies),targets=living(a.side==='ally'?enemies:allies);
  a.turns++;turn++;if(a.taunt>0)a.taunt--;round=Math.floor((turn-1)/Math.max(1,allies.length+enemies.length))+1;
  let special=a.cd<=0, skill=a.basic, effects=[];
  const sideUnits=a.side==='ally'?allies:enemies;
  const fortifyBefore=a.fortify,focusBefore=a.focus,slowBefore=a.slow,weakenBefore=a.weaken;
  if(a.regen>0){a.regen--;if(a.hp<a.maxHp){effects.push({...heal(a,a.maxHp*.09),tag:'regen'});}}
  if(a.poison>0){const damage=Math.min(a.hp,a.poisonDamage);a.hp-=damage;a.poison--;effects.push({id:a.id,kind:'damage',tag:'poison',text:'Яд −'+damage,amount:damage,dead:a.hp===0});if(a.hp<=0)return {kind:'action',actor:a.id,side:a.side,skill:'Яд',special:false,effects,round,turn};}
  if(a.type==='druid'&&!team.some(t=>t.hp<t.maxHp*.9))special=false;
  if(a.type==='heal'&&!team.some(t=>t.hp<t.maxHp*.8))special=false;
  if((a.type==='boss'||a.storyBoss)&&a.hp<a.maxHp*.5&&!a.phase){a.phase=1;a.atk=Math.round(a.atk*1.25);a.speed+=15;special=true;}
  if(special){
   skill=a.special;a.cd=a.type==='boss'||a.storyBoss?2:3;
   switch(a.type){
    case 'sweep':case 'fire': effects.push(...targets.map(t=>hit(a,t,a.type==='fire'?1.55:1.35)));break;
    case 'guard':effects.push(...team.map(t=>shield(t,t.maxHp*(a.side==='ally'?.16:.08)+a.def*(a.side==='ally'?.22:.1))));break;
    case 'assassin':{const t=pick(a,targets,true);for(let i=0;i<3&&t.hp>0;i++)effects.push(hit(a,t,.78,.25));break;}
    case 'heal':effects.push(...team.filter(t=>t.hp>0&&t.hp<t.maxHp).map(t=>heal(t,t.maxHp*.22+a.atk*.65)));break;
    case 'buff':effects.push(...team.filter(t=>t.hp>0).map(t=>{t.buff=Math.max(t.buff,3);return {id:t.id,kind:'buff',text:'АТК ↑'}}));break;
    case 'boss':effects.push(...targets.map(t=>hit(a,t,1.45)));break;
    case 'winter_guardian':{for(const t of team)effects.push(shield(t,t.maxHp*.10+a.def*.12));const t=pick(a,targets);effects.push(hit(a,t,1.4));if(t.hp>0){t.armorBreak=2;effects.push({id:t.id,kind:'debuff',tag:'armor',text:'ЛЁД: ЗАЩ ↓'});}break;}
    case 'winter_witch':for(const t of targets){effects.push(hit(a,t,1.10));if(t.hp>0){t.meter=Math.max(0,t.meter-32);effects.push({id:t.id,kind:'debuff',tag:'slow',text:'ЗАМОРОЗКА'});}}break;
    case 'winter_knight':{const t=pick(a,targets,true),h=hit(a,t,1.85,.15);if(h){effects.push(h,heal(a,h.amount*.7));}break;}
    case 'winter_dragon':for(const t of targets){effects.push(hit(a,t,a.phase?1.4:1.15));if(t.hp>0){t.slow=2;effects.push({id:t.id,kind:'debuff',tag:'slow',text:'СНЕЖНАЯ БУРЯ'});}}break;
    case 'winter_queen':{for(const t of targets){if(t.shield||t.buff||t.fortify||t.focus){t.shield=t.buff=t.fortify=t.focus=0;effects.push({id:t.id,kind:'debuff',tag:'dispel',text:'ЛЁД: БАФЫ СНЯТЫ'});}effects.push(hit(a,t,a.phase?1.25:1.05));}effects.push(heal(a,a.maxHp*.035));break;}

    case 'revive':{const fallen=sideUnits.find(t=>t.hp===0);if(fallen&&!a.revived){a.revived=true;fallen.hp=Math.ceil(fallen.maxHp*.32);fallen.shield=0;fallen.meter=0;fallen.poison=0;fallen.armorBreak=0;fallen.taunt=0;fallen.regen=0;fallen.fortify=0;fallen.slow=0;fallen.focus=0;fallen.weaken=0;effects.push({id:fallen.id,kind:'heal',tag:'revive',text:'ВОЗРОЖДЕНИЕ',amount:fallen.hp});}else{const t=pick(a,targets);effects.push(hit(a,t,1.6));effects.push(heal(a,a.atk*.9));}break;}
    case 'berserk':effects.push(hit(a,pick(a,targets),1.6+(1-a.hp/a.maxHp)*1.25,.1));break;
    case 'frost':for(const t of targets){effects.push(hit(a,t,1.05));if(t.hp>0){t.meter=Math.max(0,t.meter-45);effects.push({id:t.id,kind:'debuff',tag:'slow',text:'ХОД ↓'});}}break;
    case 'volley':effects.push(...[...targets].sort((x,y)=>x.hp/x.maxHp-y.hp/y.maxHp).slice(0,2).map(t=>hit(a,t,1.65,.15)));break;
    case 'ward':{const t=team.filter(x=>x.hp>0).reduce((x,y)=>x.hp/x.maxHp<y.hp/y.maxHp?x:y);effects.push(heal(t,t.maxHp*.24+a.atk*.5),shield(t,t.maxHp*.25));break;}
    case 'storm':{const t=pick(a,targets);effects.push(hit(a,t,1.6));for(const other of targets.filter(x=>x!==t))effects.push(hit(a,other,.85));break;}
    case 'sand':{a.taunt=1;effects.push(...team.map(t=>shield(t,t.maxHp*(t===a?.30:.10)+a.def*.15)),{id:a.id,kind:'buff',text:'ПРОВОКАЦИЯ'});break;}
    case 'duelist':{const t=pick(a,targets,true),h=hit(a,t,2.0,.12);if(h){effects.push(h,heal(a,h.amount*.65));}break;}
    case 'alch':{for(const t of [...team].sort((x,y)=>x.hp/x.maxHp-y.hp/y.maxHp).slice(0,2)){effects.push(heal(t,t.maxHp*.24+a.atk*.45));if(t.poison||t.armorBreak||t.slow||t.weaken){t.poison=0;t.poisonDamage=0;t.armorBreak=0;t.slow=0;t.weaken=0;effects.push({id:t.id,kind:'buff',tag:'cleanse',text:'ОЧИЩЕНИЕ'});}}break;}
    case 'moon':{for(const t of team.filter(x=>x!==a)){t.meter=Math.min(100,t.meter+25);effects.push(heal(t,t.maxHp*.07),{id:t.id,kind:'buff',text:'ХОД ↑'});}break;}
    case 'voidknight':{const t=pick(a,targets);effects.push(hit(a,t,1.8));if(t.hp>0){t.armorBreak=2;effects.push({id:t.id,kind:'debuff',tag:'armor',text:'ЗАЩ ↓'});}break;}
    case 'phoenix':{effects.push(...targets.map(t=>hit(a,t,1.05)));const t=team.reduce((x,y)=>x.hp/x.maxHp<=y.hp/y.maxHp?x:y);effects.push(heal(t,t.maxHp*.16+a.atk*.45));break;}
    case 'inquisitor':{const t=pick(a,targets);if(t.shield||t.buff||t.fortify||t.focus){t.shield=0;t.buff=0;t.fortify=0;t.focus=0;effects.push({id:t.id,kind:'debuff',tag:'dispel',text:'СНЯТИЕ БАФОВ'});}effects.push(hit(a,t,1.7));break;}
    case 'druid':{for(const t of [...team].sort((x,y)=>x.hp/x.maxHp-y.hp/y.maxHp).slice(0,3)){t.regen=3;effects.push({id:t.id,kind:'buff',tag:'regen',text:'РЕГЕНЕРАЦИЯ'});}break;}
    case 'runesmith':for(const t of team){t.fortify=2;effects.push({id:t.id,kind:'buff',tag:'fortify',text:'ЗАЩ +20%'});}break;
    case 'specter':{for(const t of [...targets].sort((x,y)=>y.speed-x.speed).slice(0,2)){effects.push(hit(a,t,1.3));if(t.hp>0){t.slow=2;effects.push({id:t.id,kind:'debuff',tag:'slow',text:'СКР −25%'});}}break;}
    case 'oracle':for(const t of team){t.focus=2;effects.push({id:t.id,kind:'buff',tag:'focus',text:'КРИТ +20%'});}break;
    case 'winter_thief':for(const t of targets){if(t.shield||t.buff||t.fortify||t.focus||t.regen||t.taunt){t.shield=t.buff=t.fortify=t.focus=t.regen=t.taunt=0;effects.push({id:t.id,kind:'debuff',tag:'dispel',text:'БАФЫ СНЯТЫ'});}t.weaken=2;effects.push({id:t.id,kind:'debuff',tag:'weaken',text:'АТК −20%'});}break;
    case 'venom':for(const t of targets){effects.push(hit(a,t,.8));if(t.hp>0){t.poison=3;t.poisonDamage=Math.max(t.poisonDamage,Math.round(a.atk*.5));effects.push({id:t.id,kind:'debuff',tag:'poison',text:'ЯД'});}}break;
   }
  }else{a.cd=Math.max(0,a.cd-1);effects.push(hit(a,pick(a,targets,a.type==='assassin'),1,a.type==='assassin'?.13:0))}
  if(a.buff>0&&a.type!=='buff')a.buff--;
  if(a.armorBreak>0)a.armorBreak--;
  if(fortifyBefore&&!(special&&a.type==='runesmith'))a.fortify=Math.max(0,a.fortify-1);
  if(focusBefore&&!(special&&a.type==='oracle'))a.focus=Math.max(0,a.focus-1);
  if(slowBefore)a.slow=Math.max(0,a.slow-1);
  if(weakenBefore)a.weaken=Math.max(0,a.weaken-1);
  return {kind:'action',actor:a.id,side:a.side,skill,special,effects:effects.filter(Boolean),round,turn};
 }
 return {allies,get enemies(){return enemies},get wave(){return wave},maxWaves,get turn(){return turn},get round(){return round},get done(){return done},boss,stage,step};
}
const api={ROSTER,STARTERS,validFormation,allyStats,makeBattle};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.EmberBattle=api;
})(globalThis);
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
(()=>{'use strict';
const G=globalThis.EmberGear;
const slots=[['weapon','Меч','atk',12],['helm','Шлем','hp',70],['armor','Доспех','def',9],['gloves','Перчатки','atk',5],['legs','Набедренники','def',6],['boots','Сапоги','speed',2],['belt','Пояс','hp',45],['amulet','Амулет','hp',35],['ring1','Кольцо I','atk',5],['ring2','Кольцо II','atk',5],['ear1','Серьга I','atk',4],['ear2','Серьга II','def',4]].map(([id,name,stat,base])=>({id,name,stat,base}));
const relicArtKeys=['weapon','helm','armor','gloves','legs','boots','belt','amulet','ring1','ring2','ear1','ear2','stone','crystal','gold','snowflake'];
function icon(id){
 const n=document.createElement('span'),i=Math.max(0,relicArtKeys.indexOf(id));n.className='ef-relic-icon';n.setAttribute('aria-hidden','true');n.style.setProperty('--relic-x',(i%4*100/3)+'%');n.style.setProperty('--relic-y',(Math.floor(i/4)*100/3)+'%');return n;
}
const colors=['#a6adb8','#63d39a','#6daeff','#bc88fa','#f4c66e','#fa777c'];const names=['Обычный','Зелёный','Синий','Фиолетовый','Золотой','Красный'];const rankName=r=>names[(r-1)%6]+' · ранг '+r;const color=r=>colors[(r-1)%6];
const num=(v)=>Math.max(0,Math.floor(Number(v)||0));const oldNormalize=G.normalize;
function normalize(raw){if(raw?.permanent===1)return {permanent:1,relics:raw.relics||{},stones:num(raw.stones),crystals:num(raw.crystals),dungeons:raw.dungeons||{}};const old=oldNormalize(raw);return {permanent:1,relics:{},stones:old.items.reduce((a,i)=>a+2+i.level+i.rarity,0),crystals:old.items.reduce((a,i)=>a+(i.rarity>=2?1:0),0),dungeons:old.dungeons}}
function relic(d,id,slot){const p=(d.relics[id]??={});return p[slot]??={rank:1,stars:0}}
function value(s,p){return Math.round(s.base*(1+((p.rank-1)*5+p.stars)*.16))}
let cleared=0;const unlocked=s=>slots.indexOf(s)<cleared;function rewardAt(stage){const s=slots[stage%12];return {slot:s.id,name:s.name,rank:Math.floor(stage/12)+1,unlock:stage<12}};G.setAtlasProgress=n=>{cleared=Math.max(0,Number(n)||0)};G.atlasReward=rewardAt;function bonuses(d,id){const flat={hp:0,atk:0,def:0,speed:0};for(const s of slots)if(unlocked(s))flat[s.stat]+=value(s,relic(d,id,s.id));return {flat,percent:{},counts:{}}}
function cost(p){return {gold:15*p.rank+5*p.stars,stones:p.stars===5?0:p.rank,crystals:p.stars===5?p.rank:0}}
function upgrade(d,id,slot,gold){if(!slots.some(s=>s.id===slot&&unlocked(s)))return 0;const p=relic(d,id,slot),c=cost(p);if(gold<c.gold||d.stones<c.stones||d.crystals<c.crystals)return 0;d.stones-=c.stones;d.crystals-=c.crystals;if(p.stars===5){p.rank++;p.stars=0}else p.stars++;return c.gold}
Object.assign(G,{SLOTS:slots,normalize,bonuses,upgrade:(d,id,gold)=>{const [card,slot]=id.split(':');return upgrade(d,card,slot,gold)},equip:()=>false,unequip:()=>false,sell:()=>0,roll(d,{boss=false,tier=1}={}){const stones=2+tier,crystals=boss?1:0;d.stones+=stones;d.crystals+=crystals;return {item:{resource:true,stones,crystals},sold:0}}});

})();
export const B=globalThis.EmberBattle,G=globalThis.EmberGear;
