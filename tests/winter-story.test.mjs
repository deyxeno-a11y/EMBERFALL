import {test} from 'node:test';
import assert from 'node:assert/strict';
import {B} from '../supabase/functions/ember-online/engine.js';
import {createState,apply,simulate,seeded,winterStoryView} from '../supabase/functions/ember-online/rules.js';
const now=Date.parse('2026-12-29T10:00:00Z'),C=globalThis.EmberWinterStory.chapters;
function win(s,id,at=now){
 for(let k=0;k<100;k++){let t=structuredClone(s),p=apply(t,'story_begin',{chapter:id},at,()=>k/100).battle;if(simulate(p.opts,p.seed)==='win'){let r=apply(t,'finish',{id:p.id,result:'win',snow:99999},p.notBefore,()=>.25);return {state:t,reward:r.reward,p}}}
 throw Error('No winning seed for chapter '+id);
}
test('date gate, chapter lock, malformed requests and simultaneous battle',()=>{
 const s=createState();assert.throws(()=>apply(s,'story_begin',{chapter:0},now));assert.throws(()=>apply(s,'story_begin',{chapter:2},now));assert.throws(()=>apply(s,'story_begin',{chapter:1},Date.parse('2026-12-27T21:59:00Z')));assert.throws(()=>apply(s,'story_begin',{chapter:1},Date.parse('2027-01-20T22:00:00Z')));
 let p=apply(s,'story_begin',{chapter:1},now).battle;assert.throws(()=>apply(s,'begin',{stage:0},now));assert.throws(()=>apply(s,'finish',{id:p.id},now));assert.throws(()=>apply(s,'finish',{id:'fake'},p.notBefore));apply(s,'retreat',{id:p.id},now);assert.equal(s.winterStory.cleared,0);assert.equal(s.winterStory.snowflakes,0);
});
test('five chapters, unique bosses, first rewards and no atlas progression',()=>{
 let s=createState();s.s.lvl=5;for(const a of Object.values(s.extra.cards))a.lvl=5;
 const initial=structuredClone(s.s);const all=[];
 for(const c of C){const r=win(s,c.id);s=r.state;assert.equal(r.reward.story.first,true);assert.equal(r.reward.story.snow,c.reward.snow);assert.equal(s.winterStory.cleared,c.id);assert.equal(r.p.opts.story.boss,c.boss);all.push(r.p.opts.story.type);assert.throws(()=>apply(s,'finish',{id:r.p.id},r.p.notBefore));}
 assert.equal(new Set(all).size,5);assert.equal(s.winterStory.snowflakes,710);assert.equal(s.extra.gear.stones,40);assert.equal(s.extra.gear.crystals,12);assert.deepEqual(s.s,initial);assert.equal(s.extra.cleared,0);assert.equal(s.verifiedWins,0);assert.equal(winterStoryView(s,now).complete,true);assert.equal(s.extra.winterProgress,2);
});
test('repeat limit and Kyiv midnight, no repeated first rewards',()=>{
 let s=createState(),r=win(s,1);s=r.state;const original=s.extra.gear.stones;
 for(let i=0;i<5;i++){r=win(s,1);s=r.state;assert.equal(r.reward.story.first,false);assert.equal(r.reward.story.snow,8);assert.equal(s.extra.gear.stones,original)}
 assert.equal(s.winterStory.snowflakes,100);assert.equal(winterStoryView(s,now).repeatRemaining,0);assert.throws(()=>apply(s,'story_begin',{chapter:1},now));const next=Date.parse('2026-12-29T22:00:00Z');assert.equal(winterStoryView(s,next).repeatRemaining,5);assert.doesNotThrow(()=>apply(s,'story_begin',{chapter:1},next));
});
test('each boss actually appears as a distinct final-wave enemy',()=>{
 for(const c of C){const s=createState();s.s.lvl=10;for(const x of Object.values(s.extra.cards))x.lvl=10;s.winterStory.cleared=c.id-1;const p=apply(s,'story_begin',{chapter:c.id},now,()=>.25).battle,b=B.makeBattle({...p.opts,rng:seeded(p.seed)});let boss;for(let i=0;i<510;i++){if(b.wave===3){boss=b.enemies.find(e=>e.storyBoss);break}if(b.step().kind==='end')break}assert.equal(boss?.name,c.boss);assert.equal(boss?.special,c.skill);assert.equal(boss?.type,c.type)}
});
test('legacy snapshots without story state remain usable',()=>{
 const s=createState();delete s.winterStory;assert.equal(winterStoryView(s,now).cleared,0);const p=apply(s,'begin',{stage:0},now,()=>.25).battle;const r=apply(s,'finish',{id:p.id},p.notBefore,()=>.25);assert.equal(r.result,'win');assert.equal(s.s.gold,12);assert.equal(s.extra.cleared,1);
});
