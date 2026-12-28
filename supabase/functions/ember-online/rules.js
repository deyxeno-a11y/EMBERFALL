import './winter-story-data.js';
import {B,G} from './engine.js';
export const base={lvl:1,wave:1,hp:100,xp:0,gold:0,dmg:12,kills:0};
const finalId='winter_grimm';
const storyData=globalThis.EmberWinterStory;
const dayAt=now=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Kyiv',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(now));
const freshStory=()=>({cleared:0,snowflakes:0,repeats:{}});
const storyOf=st=>st.winterStory??=freshStory();
export function winterStoryView(st,now=Date.now()){
 const p=st.winterStory||freshStory(),day=dayAt(now);return {cleared:p.cleared,snowflakes:p.snowflakes,repeatRemaining:Math.max(0,storyData.repeatLimit-(p.repeats[day]||0)),day,active:day>=storyData.start&&day<=storyData.end,complete:p.cleared===storyData.chapters.length};
}
function storyWin(st,p,rng){
 const w=storyOf(st),c=storyData.chapters[p.opts.story.id-1],first=c.id===w.cleared+1;
 if(!first&&c.id>w.cleared)fail('Глава закрыта');
 let snow,stones=0,crystals=0;
 if(first){w.cleared=c.id;snow=c.reward.snow;stones=c.reward.stones;crystals=c.reward.crystals;st.extra.gear.stones+=stones;st.extra.gear.crystals+=crystals;}
 else{const day=p.storyDay;if((w.repeats[day]||0)>=storyData.repeatLimit)fail('Дневной лимит повторных побед исчерпан');w.repeats[day]=(w.repeats[day]||0)+1;snow=c.repeat;}
 w.snowflakes+=snow;
 return {winter:winterCardReward(st.extra,rng),story:{chapter:c.id,first,snow,stones,crystals,cleared:w.cleared,total:w.snowflakes},items:stones||crystals?[{item:{resource:true,stones,crystals},sold:0}]:[]};
}

const names=[['Тлеющая тропа','Сгоревший лес','Пепельный овраг','Заброшенный алтарь','Пламенный перевал','Владыка пепла'],['Врата храма','Коридор теней','Зал печатей','Чёрный обелиск','Святилище','Хранитель затмения'],['Серебряная тропа','Сад духов','Туманная поляна','Корни древних','Лунный источник','Дух рощи'],['Снежная опушка','Хрустальный мост','Ледяная чаща','Зал метелей','Застывший трон','Ледяной владыка'],['Нижние ворота','Стена стражей','Оружейная','Башня огня','Тронный зал','Багровый король'],['Край пропасти','Глубинные тоннели','Осколки мира','Сердце бездны','Владыка бездны']].flat();
const fresh=()=>({lvl:1,xp:0,rank:1,shards:0});
const fail=(msg)=>{throw Error(msg)};
const int=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
export function seeded(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
const random=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296;
export function createState(legacy){
 const p=legacy?.progress||{},s={...base,lvl:p.level??1,wave:p.wave??1,hp:Number(p.hp??100),xp:Number(p.xp??0),gold:Number(p.gold??0),dmg:p.damage??12,kills:p.kills??0};
 const cards={},owned=[...B.STARTERS];
 for(const id of owned)cards[id]=fresh();
 for(const h of legacy?.heroes||[]){if(h.hero_id==='hero'||!B.ROSTER.some(t=>t.id===h.hero_id)||h.hero_id===finalId&&!legacy.finalWinter)continue;
 if(!owned.includes(h.hero_id))owned.push(h.hero_id);
 cards[h.hero_id]={lvl:h.level,xp:Number(h.xp),rank:h.stars,shards:Number(h.shards)};}
 if(legacy?.finalWinter&&!owned.includes(finalId)){owned.push(finalId);cards[finalId]=fresh()}
 const formation=B.validFormation((legacy?.formation?.length?legacy.formation:B.STARTERS).filter(id=>owned.includes(id)));
 return {s,extra:{owned,cards,formation,gear:G.normalize(),cleared:Math.min(36,Math.max(0,s.wave-1)),cardDrops:0,dropMisses:0,winterProgress:0},pending:null,verifiedWins:0,winterStory:freshStory()};
}
function options(st,stage,dungeon){const {s,extra:e}=st;G.setAtlasProgress(e.cleared);
 return {stage,name:dungeon?dungeon.dungeon+' · '+['','I','II','III'][dungeon.floor]:names[stage],formation:[...e.formation],levels:{hero:s.lvl,...Object.fromEntries(e.owned.map(id=>[id,e.cards[id].lvl]))},ranks:Object.fromEntries(e.owned.map(id=>[id,e.cards[id].rank])),heroBonus:Math.max(0,(s.dmg-12)*2),gear:Object.fromEntries(['hero',...e.owned].map(id=>[id,G.bonuses(e.gear,id)])),dungeon};}
function weighted(pool,rng){const w=pool.map(t=>t.rarity==='epic'?1:t.rarity==='rare'?3:4);let n=rng()*w.reduce((a,b)=>a+b,0);return pool.find((t,i)=>(n-=w[i])<0)||pool.at(-1)}
function grant(e,t){const isNew=!e.owned.includes(t.id);if(isNew){e.owned.push(t.id);e.cards[t.id]=fresh()}else e.cards[t.id].shards++;return {id:t.id,name:t.name,isNew}}
function winterCardReward(e,rng){let winter=null;const pool=B.ROSTER.filter(t=>t.collection==='winter'&&!t.exclusive),missing=pool.filter(t=>!e.owned.includes(t.id)),eligible=missing.length?missing:pool.filter(t=>e.cards[t.id].rank<5);
 if(eligible.length){e.winterProgress++;if(e.winterProgress<3)winter={progress:e.winterProgress};else{e.winterProgress=0;winter={progress:0,drop:grant(e,eligible[Math.floor(rng()*eligible.length)])}}}else e.winterProgress=0;return winter;}
function level(p,xp){p.xp+=xp;while(p.xp>=p.lvl*30){p.xp-=p.lvl*30;p.lvl++}}
function win(st,p,rng){const {s,extra:e}=st,{stage,dungeon,formation}=p.opts,boss=!!dungeon||stage%6===5;
 let gold=dungeon?dungeon.gold:12+stage*3+(boss?80:0),xp=dungeon?dungeon.xp:14+stage*2+(boss?20:0);
 const prev=s.lvl;level(s,xp);s.hp=Math.min(100+s.lvl*10,s.hp+(s.lvl-prev)*40);s.kills++;for(const id of formation)level(e.cards[id],xp);
 let drop=null,winter=null;
 if(!dungeon){const pool=B.ROSTER.filter(t=>t.id!=='hero'&&t.collection!=='winter'),missing=pool.filter(t=>!e.owned.includes(t.id)),first=e.cardDrops===0;
 if(!first&&!boss&&e.dropMisses<2&&rng()>=.25)e.dropMisses++;else{e.dropMisses=0;e.cardDrops++;drop=grant(e,weighted(missing.length&&(first||rng()<.7)?missing:pool,rng))}}
 winter=winterCardReward(e,rng);
 const items=[];for(let i=0;i<(dungeon||boss?2:1);i++){const item=G.roll(e.gear,{set:dungeon?.id,tier:dungeon?.floor||Math.min(3,1+Math.floor(stage/12)),boss,rng});items.push(item);gold+=item.sold;}
 if(dungeon)e.gear.dungeons[dungeon.id]=Math.max(e.gear.dungeons[dungeon.id]||0,dungeon.floor);
 else if(stage===e.cleared){const reward=G.atlasReward(stage);if(reward.unlock)items.push({item:{atlas:reward},sold:0});else{const stones=reward.rank*3;e.gear.stones+=stones;items.push({item:{atlas:reward,stones},sold:0})}e.cleared=Math.min(36,stage+1);s.wave=Math.max(s.wave,e.cleared+1)}
 s.gold+=gold;st.verifiedWins++;
 return {gold,xp,drop,winter,items};
}
export function simulateDetailed(opts,seed){const b=B.makeBattle({...opts,rng:seeded(seed)});let step,duration=650;for(let i=0;i<510;i++){step=b.step();if(step.kind==='end')return {result:step.result,duration};duration+=step.kind==='wave'?212.5:300}throw Error('Battle limit')}
export const simulate=(opts,seed)=>simulateDetailed(opts,seed).result;
export function apply(st,action,args={},now=Date.now(),rng=random){
 const {s,extra:e}=st;G.setAtlasProgress(e.cleared);
 if(action==='story_begin'){
 if(st.pending)fail('Сначала завершите текущий бой');
 const w=storyOf(st),day=dayAt(now);
 if(day<storyData.start||day>storyData.end)fail('Зимний фестиваль завершён или ещё не начался');
 if(!int(args.chapter,1,storyData.chapters.length)||args.chapter>w.cleared+1)fail('Глава закрыта');
 if(args.chapter<=w.cleared&&(w.repeats[day]||0)>=storyData.repeatLimit)fail('Дневной лимит повторных побед исчерпан');
 const c=storyData.chapters[args.chapter-1],opts={...options(st,c.stage,null),name:c.title,story:c};
 const seed=Math.floor(rng()*4294967296),id=crypto.randomUUID(),{duration}=simulateDetailed(opts,seed);
 st.pending={id,opts,seed,started:now,notBefore:now+Math.max(5000,duration),storyDay:day};return {battle:st.pending};
 }
 if(action==='begin'){
 if(st.pending)fail('Сначала завершите текущий бой');
 let dungeon=null,stage=args.stage;if(args.set!==undefined){if(typeof args.set!=='string'||!int(args.floor,1,3)||!G.canDungeon(e.gear,e.cleared,args.set,args.floor))fail('Подземелье закрыто');dungeon=G.dungeonInfo(args.set,args.floor);stage=dungeon.stage}
 else if(!int(stage,0,35)||stage>e.cleared)fail('Этап закрыт');
 const seed=Math.floor(rng()*4294967296),opts=options(st,stage,dungeon),id=crypto.randomUUID();
 const {duration}=simulateDetailed(opts,seed);st.pending={id,opts,seed,started:now,notBefore:now+Math.max(5000,duration)};return {battle:st.pending};
 }
 if(action==='finish'||action==='retreat'){
 const p=st.pending;if(!p||p.id!==args.id)fail('Бой уже завершён или не найден');
 if(action==='finish'&&now<(p.notBefore??p.started+5000))fail('Бой ещё идёт');
 const result=action==='retreat'?'retreat':simulate(p.opts,p.seed);
 st.pending=null;return {result,reward:result==='win'?(p.opts.story?storyWin(st,p,rng):win(st,p,rng)):{}};
 }
 if(st.pending)fail('Сначала завершите текущий бой');
 if(action==='formation'){
 const {oldId,newId}=args;if(oldId!==null&&(!e.formation.includes(oldId)))fail('Герой не в отряде');
 if(newId!==null&&(!e.owned.includes(newId)||e.formation.includes(newId)))fail('Герой недоступен');
 if(oldId===null&&(newId===null||e.formation.length>=5))fail('Отряд заполнен');
 e.formation=oldId===null?[...e.formation,newId]:e.formation.flatMap(id=>id===oldId?(newId===null?[]:[newId]):[id]);return {};
 }
 if(action==='star'){
 const id=args.id;if(typeof id!=='string'||id===finalId||!e.owned.includes(id))fail('Герой недоступен');
 const p=e.cards[id];if(p.rank>=5||p.shards<p.rank+1)fail('Недостаточно осколков');p.shards-=p.rank+1;p.rank++;return {};
 }
 if(action==='gear'){
 const {card,slot}=args;if(card!=='hero'&&!e.owned.includes(card))fail('Герой недоступен');
 if(typeof slot!=='string'||!G.SLOTS.some(x=>x.id===slot))fail('Слот недоступен');
 const cost=G.upgrade(e.gear,card+':'+slot,s.gold);if(!cost)fail('Недостаточно ресурсов или слот закрыт');s.gold-=cost;return {message:'Предмет улучшен!'};
 }
 if(action==='winter'){
 if(!e.owned.includes(finalId)){e.owned.push(finalId);e.cards[finalId]=fresh()}return {};
 }
 fail('Неизвестное действие');
}
