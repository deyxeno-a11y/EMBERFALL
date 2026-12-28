import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createState,apply,simulate,seeded} from '../supabase/functions/ember-online/rules.js';
test('server denies locked stages and invalid hero/supplies',()=>{
 const s=createState();assert.throws(()=>apply(s,'begin',{stage:35}));assert.throws(()=>apply(s,'begin',{stage:-1}));assert.throws(()=>apply(s,'begin',{set:'ember',floor:3}));assert.throws(()=>apply(s,'formation',{oldId:'tank',newId:'winter_grimm'}));assert.throws(()=>apply(s,'gear',{card:'hero',slot:'weapon'}));assert.throws(()=>apply(s,'star',{id:'tank'}));
});
test('server verifies battle and ignores forged reward',()=>{
 const s=createState(),r=apply(s,'begin',{stage:0,gold:1e9},0,()=>.4).battle;
 assert.throws(()=>apply(s,'finish',{id:r.id},1));assert.throws(()=>apply(s,'finish',{id:'wrong'},r.notBefore));assert.throws(()=>apply(s,'begin',{stage:0}));
 const result=apply(s,'finish',{id:r.id,result:'win',gold:1e9},r.notBefore,()=>.4);
 assert.equal(result.result,simulate(r.opts,r.seed));assert.equal(result.result,'win');assert.equal(s.s.gold,12);assert.equal(s.extra.cleared,1);assert.equal(s.verifiedWins,1);assert.equal(s.pending,null);assert.throws(()=>apply(s,'finish',{id:r.id},r.notBefore));
});
test('retreat gives no rewards; gear and stars consume resources',()=>{
 const s=createState();let p=apply(s,'begin',{stage:0}).battle;apply(s,'retreat',{id:p.id});assert.equal(s.s.gold,0);assert.equal(s.extra.cleared,0);
 s.extra.cleared=1;s.s.gold=50;s.extra.gear.stones=2;apply(s,'gear',{card:'hero',slot:'weapon'});assert.equal(s.s.gold,35);assert.equal(s.extra.gear.stones,1);assert.equal(s.extra.gear.relics.hero.weapon.stars,1);
 s.extra.cards.tank.shards=2;apply(s,'star',{id:'tank'});assert.equal(s.extra.cards.tank.rank,2);assert.equal(s.extra.cards.tank.shards,0);
});
test('server legacy bootstrap retains progress and rejects unentitled exclusive hero',()=>{
 const s=createState({progress:{level:4,wave:9,gold:123,xp:5,damage:20,kills:8},heroes:[{hero_id:'tank',level:5,xp:12,stars:3,shards:2},{hero_id:'winter_grimm',level:99,xp:0,stars:5,shards:0}],formation:['tank','winter_grimm']});assert.equal(s.s.gold,123);assert.equal(s.extra.cleared,8);assert.equal(s.extra.cards.tank.rank,3);assert.deepEqual(s.extra.formation,['tank']);assert.equal(s.verifiedWins,0);
});
test('consistent random stream',()=>{const a=seeded(4),b=seeded(4);for(let i=0;i<100;i++)assert.equal(a(),b())});
