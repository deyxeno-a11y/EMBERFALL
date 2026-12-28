const test=require('node:test'),assert=require('node:assert/strict'),fx=require(require('node:fs').existsSync(require('node:path').join(__dirname,'../release/battle-effects.js'))?'../release/battle-effects.js':'../battle-effects.js');
test('element profiles, defense and support are visually distinct',()=>{
 assert.equal(fx.profile('fire','damage')[0],'fire');assert.equal(fx.profile('winter_dragon','damage')[0],'ice');assert.equal(fx.profile('winter_knight','damage')[0],'slash');assert.equal(fx.profile('volley','damage')[0],'arrow');assert.equal(fx.profile('storm','damage')[0],'lightning');
 assert.equal(fx.classify([{kind:'damage',amount:0,blocked:115}]),'shield');assert.equal(fx.classify([{kind:'damage',amount:1,blocked:115}]),'damage');
 assert.equal(fx.profile('fire','heal')[0],'heal');assert.equal(fx.profile('fire','shield')[0],'shield');
});
test('multi-target and mixed skill keeps each actual target, self effects and hit count',()=>{
 const p={x:1,y:2,r:40},q={x:20,y:30,r:40},group=new Map([['a',[{kind:'heal',amount:9}]],['b',[{kind:'damage',amount:1,crit:true},{kind:'damage',amount:2}]],['c',[{kind:'damage',amount:0,blocked:5}]],['missing',[{kind:'damage',amount:3}]]]);
 const snapshot=JSON.stringify([...group]),result=fx.plan({actor:'a',special:true},{type:'winter_knight'},group,p,new Map([['a',p],['b',q],['c',q]]));
 assert.equal(result.targets.length,3);assert.equal(result.targets[0].self,true);assert.equal(result.targets[0].profile[0],'heal');assert.equal(result.targets[1].count,2);assert.equal(result.targets[1].critical,true);assert.equal(result.targets[2].profile[0],'shield');assert.equal(snapshot,JSON.stringify([...group]));
});
test('canvas lifecycle, cast, projectile, impact, cleanup and accessible reduced motion',()=>{
 let callbacks=new Map(),seq=0,ops=0,removed=0,reduce=false,now=0;
 const g=new Proxy({createRadialGradient(){return {addColorStop(){}}}},{get(t,k){return k in t?t[k]:(...args)=>{for(const a of args)if(typeof a==='number')assert.ok(Number.isFinite(a));ops++};},set(t,k,v){t[k]=v;return true}});
 global.matchMedia=()=>({matches:reduce});global.window={devicePixelRatio:2};global.performance={now:()=>now};global.requestAnimationFrame=f=>{callbacks.set(++seq,f);return seq};global.cancelAnimationFrame=id=>callbacks.delete(id);
 global.document={createElement(){return {style:{},setAttribute(){},getContext:()=>g,remove(){removed++}}}};
 const arena={clientWidth:390,clientHeight:840,clientLeft:1,clientTop:1,getBoundingClientRect:()=>({left:0,top:0}),append(el){assert.equal(el.width,Math.ceil(390*1.75))}};
 const portrait=(x,y)=>({getBoundingClientRect:()=>({left:x,top:y,width:95,height:95})});
 const cards=new Map([['a',{portrait:portrait(100,400)}],['b',{portrait:portrait(100,100)}]]);
 for(const type of ['fire','winter_dragon','winter_knight','volley','storm','venom','heal']){
  now=0;const e={actor:'a',special:true,skill:'skill'};const group=new Map([['b',[{kind:type==='heal'?'heal':'damage',amount:10,crit:true}]],['a',[{kind:'shield',amount:5}]]]);
  assert.equal(fx.play(arena,e,{type},group,cards,500,1000),true);
  for(now of [80,230,450,510,700,1000]){const entries=[...callbacks.values()];callbacks.clear();entries.forEach(f=>f(now));}
  assert.equal(callbacks.size,0);
 }
 assert.ok(ops>200);assert.equal(removed,7);reduce=true;assert.equal(fx.play(arena,{actor:'a'},{type:'fire'},new Map(),cards,300,760),false);assert.equal(callbacks.size,0);
});
