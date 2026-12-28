/* Visual-only battle particles. Never consumes the combat RNG or alters a fight. */
(function(root){'use strict';
const palette={
 fire:['fire','#ff6b27','#ffd17c'],phoenix:['fire','#ff8a36','#fff0a1'],
 frost:['ice','#65cfff','#e2fbff'],winter_guardian:['ice','#7ad9ff','#d7fbff'],winter_witch:['ice','#b494ff','#f3dbff'],winter_dragon:['ice','#50dfff','#e4ffff'],winter_queen:['ice','#a9dcff','#ffffff'],
 winter_knight:['slash','#a9cce9','#f4f8ff'],sweep:['slash','#ffb45a','#fff1bc'],guard:['slash','#a1cee8','#effbff'],assassin:['slash','#b67cff','#e9d1ff'],berserk:['slash','#ff5366','#ffe1c5'],duelist:['slash','#ff587f','#ffd9e7'],voidknight:['slash','#a689ff','#f7e1ff'],specter:['slash','#c283ff','#f9dfff'],sand:['slash','#e9b86e','#fff0c3'],runesmith:['slash','#80d7ff','#e8fbff'],boss:['slash','#ff7452','#ffe3a7'],
 volley:['arrow','#b1e686','#ecffc9'],storm:['lightning','#74dfff','#f3feff'],venom:['poison','#b975f1','#e6afff'],winter_thief:['poison','#a6dc6d','#f1ffd1'],revive:['arcane','#62e1ab','#d6ffe9'],heal:['arcane','#a0e8ae','#eaffdc'],buff:['arcane','#73d4ff','#e1fbff'],ward:['arcane','#ffdc83','#fff7cf'],moon:['arcane','#c7a8ff','#f3e7ff'],oracle:['arcane','#f8da82','#fff5c3'],alch:['poison','#7be7a4','#d9ffe4'],druid:['arcane','#94e59b','#e9ffcf'],inquisitor:['arcane','#cdb3fb','#f3e4ff']
};
const supports={heal:['heal','#62f1a1','#eaffd8'],shield:['shield','#62cfff','#e3faff'],buff:['buff','#ffcf66','#fff1ba'],debuff:['poison','#bc7afa','#f1d8ff']};
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
function profile(type,kind){return supports[kind]||palette[type]||['arcane','#e3a46c','#fff1d6'];}
function classify(hits){const damage=hits.filter(h=>h.kind==='damage');if(damage.some(h=>h.amount>0||!h.blocked))return 'damage';if(damage.some(h=>h.blocked)||hits.some(h=>h.kind==='shield'))return 'shield';if(hits.some(h=>h.kind==='heal'))return 'heal';if(hits.some(h=>h.kind==='debuff'))return 'debuff';return 'buff';}
function point(el,arena){const r=el.getBoundingClientRect(),a=arena.getBoundingClientRect();return {x:r.left-a.left+r.width/2-arena.clientLeft,y:r.top-a.top+r.height/2-arena.clientTop,r:clamp(Math.min(r.width,r.height)*.48,22,65)}}
function plan(event,character,grouped,source,targets){return {type:character.type,special:!!event.special,source,targets:[...grouped].filter(([id])=>targets.has(id)).map(([id,hits])=>({id,point:targets.get(id),kind:classify(hits),critical:hits.some(h=>h.crit),count:hits.filter(h=>h.kind==='damage').length,self:id===event.actor,profile:profile(hits.some(h=>h.tag==='poison'&&h.kind==='damage'&&id===event.actor)?'venom':character.type,classify(hits))})),cast:profile(character.type,'damage')};}
let canvas=null,raf=0,generation=0;
function clear(){generation++;if(raf)cancelAnimationFrame(raf);raf=0;if(canvas){canvas.remove();canvas=null;}}
function glow(g,x,y,r,color,alpha){if(r<=0||alpha<=0)return;g.save();g.globalAlpha=clamp(alpha);const grd=g.createRadialGradient(x,y,0,x,y,r);grd.addColorStop(0,color);grd.addColorStop(.22,color+'b0');grd.addColorStop(.55,color+'42');grd.addColorStop(1,color+'00');g.fillStyle=grd;g.fillRect(x-r,y-r,r*2,r*2);g.restore();}
function line(g,points,color,width,alpha){if(alpha<=0)return;g.save();g.globalAlpha=clamp(alpha);g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.beginPath();for(let i=0;i<points.length;i++)i?g.lineTo(...points[i]):g.moveTo(...points[i]);g.stroke();g.restore();}
function arc(g,x,y,r,a,b,color,width,alpha){if(r<=0||alpha<=0)return;g.save();g.globalAlpha=clamp(alpha);g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.arc(x,y,r,a,b);g.stroke();g.restore();}
function diamond(g,x,y,r,angle,color,alpha){g.save();g.translate(x,y);g.rotate(angle);g.globalAlpha=clamp(alpha);g.fillStyle=color;g.beginPath();g.moveTo(0,-r);g.lineTo(r*.4,0);g.lineTo(0,r);g.lineTo(-r*.4,0);g.closePath();g.fill();g.restore();}
function cross(g,x,y,r,color,alpha){line(g,[[x-r,y],[x+r,y]],color,2.5,alpha);line(g,[[x,y-r],[x,y+r]],color,2.5,alpha);}
function cast(g,p,style,t,special){const [mode,c,h]=style,r=p.r*(special?1.12:.8),a=Math.sin(clamp(t)*Math.PI*.85);glow(g,p.x,p.y,r*1.5,c,a*.48);if(mode==='slash'){for(let i=0;i<2;i++)arc(g,p.x,p.y,r*(.8+i*.18),-2.7+t*2+i*Math.PI,-.2+t*2+i*Math.PI,i?h:c,3-i,a);for(let i=0;i<6;i++){const q=i*TAU/6+t;diamond(g,p.x+Math.cos(q)*r,p.y+Math.sin(q)*r,4,q,h,a);}return;}arc(g,p.x,p.y,r*(.65+t*.38),-t*2,TAU-t*2,c,special?2.7:1.5,a);
 if(mode==='ice')for(let i=0;i<6;i++){const q=i*TAU/6+t*.5,rr=r*.7;line(g,[[p.x,p.y],[p.x+Math.cos(q)*rr,p.y+Math.sin(q)*rr]],h,1.5,a*.75);}
 if(mode==='fire')for(let i=0;i<6;i++){const q=i*TAU/6-t*2,rr=r*.86,x=p.x+Math.cos(q)*rr,y=p.y+Math.sin(q)*rr;glow(g,x,y,r*.28,c,a*.8);arc(g,p.x,p.y,rr,q,q+.56,h,2.8,a*.8);}
 if(special){arc(g,p.x,p.y,r*1.14,t*2,t*2+TAU,h,1.4,a*.72);for(let i=0;i<8;i++){const q=i*TAU/8+t*1.6,rr=r*(1.3-t*.25),x=p.x+Math.cos(q)*rr,y=p.y+Math.sin(q)*rr;diamond(g,x,y,5,q,h,a);if(i%2===0)line(g,[[x,y],[p.x+Math.cos(q)*r*.65,p.y+Math.sin(q)*r*.65]],c,1.2,a*.8);}}
 for(let i=0;i<(special?12:7);i++){const q=i*2.4+t*2,rr=r*(1.35-t*.70),x=p.x+Math.cos(q)*rr,y=p.y+Math.sin(q)*rr;glow(g,x,y,4+t*3,h,a*.8);}
}
function travel(g,s,d,style,t,special){const [mode,c,h]=style,dx=d.x-s.x,dy=d.y-s.y,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len,angle=Math.atan2(dy,dx),q=clamp(t),ease=q*q*(3-2*q),curve=Math.min(34,len*.13)*(mode==='arrow'?1:mode==='slash'?0:.6);
 const at=v=>[lerp(s.x,d.x,v)+nx*Math.sin(v*Math.PI)*curve,lerp(s.y,d.y,v)+ny*Math.sin(v*Math.PI)*curve],p=at(ease),size=special?1.45:1;
 if(mode==='lightning'){const pts=[];for(let i=0;i<=8;i++){const v=ease*i/8,a=at(v),j=i===0||i===8?0:Math.sin(i*4.1+q*24)*9*size;pts.push([a[0]+nx*j,a[1]+ny*j]);}line(g,pts,c,12*size,.28);line(g,pts,c,5*size,.8);line(g,pts,h,1.8*size,1);glow(g,...p,15*size,h,.8);return;}
 const pts=[];for(let i=0;i<=10;i++)pts.push(at(Math.max(0,ease-i*.035)));
 line(g,pts,c,mode==='fire'?18*size:9*size,.28);line(g,pts,c,mode==='fire'?8*size:4*size,.9);line(g,pts,h,2*size,.9);
 if(mode==='arrow'||mode==='ice'||mode==='slash'){const l=(mode==='arrow'?23:16)*size;line(g,[[p[0]-Math.cos(angle)*l,p[1]-Math.sin(angle)*l],p],h,mode==='slash'?5:2.5,1);diamond(g,p[0],p[1],mode==='ice'?10*size:5*size,angle+Math.PI/2,h,.95);}
 else{glow(g,...p,(mode==='fire'?24:17)*size,c,.9);glow(g,...p,8*size,h,1);}
 for(let i=1;i<=7;i++){const v=Math.max(0,ease-i*.043),a=at(v),j=Math.sin(i*3.8+q*13)*i*1.7;glow(g,a[0]+nx*j,a[1]+ny*j,(7-i*.55)*size,c,.85-i*.07);}
}
function impact(g,p,style,t,special,critical,count){const [mode,c,h]=style,q=clamp(t),fade=(1-q)**1.2,power=(special?1.28:1)*(critical?1.15:1),r=p.r*power;
 glow(g,p.x,p.y,r*(.8+q*.9),c,fade*.58);glow(g,p.x,p.y,r*.52,h,Math.max(0,1-q*4)*.64);
 if(mode==='shield'){const a=fade*.95;g.save();g.translate(p.x,p.y);g.scale(1,.94);g.strokeStyle=c;g.lineWidth=3;g.globalAlpha=a;g.beginPath();for(let i=0;i<6;i++){const a=i*TAU/6-Math.PI/2,x=Math.cos(a)*r*(.8+q*.2),y=Math.sin(a)*r*(.8+q*.2);i?g.lineTo(x,y):g.moveTo(x,y);}g.closePath();g.stroke();g.restore();arc(g,p.x,p.y,r*(.9+q*.5),0,TAU,h,2,fade*.8);}
 else if(mode==='slash'){for(let i=0;i<Math.min(3,Math.max(count,special?2:1));i++){const k=clamp(q-i*.075),a=Math.max(0,1-k*1.7)*(q>=i*.075?1:0),sg=i%2?-1:1,dy=(i-1)*7;g.save();g.translate(p.x,p.y+dy);g.rotate(-.52*sg);g.globalAlpha=a;g.beginPath();g.moveTo(-r*1.25,0);g.quadraticCurveTo(0,-r*.58,r*1.25,0);g.quadraticCurveTo(0,-r*.13,-r*1.25,0);g.fillStyle=c;g.fill();g.strokeStyle=h;g.lineWidth=2.5;g.stroke();g.restore();}}
 else if(mode==='ice'){for(let i=0;i<6;i++){const a=i*TAU/6+q*.22,rr=r*(.48+q*.7),x=p.x+Math.cos(a)*rr,y=p.y+Math.sin(a)*rr;line(g,[[p.x,p.y],[x,y]],h,2,fade*.85);diamond(g,x,y,11*power,a+Math.PI/2,c,fade);}}
 else if(mode==='heal'||mode==='buff'){arc(g,p.x,p.y,r*(.65+q*.5),0,TAU,c,2.8,fade);for(let i=0;i<7;i++){const a=i*TAU/7+q,rr=r*.7,x=p.x+Math.cos(a)*rr,y=p.y+Math.sin(a)*rr-q*r*.65;cross(g,x,y,mode==='heal'?5:3,h,fade);}}
 else if(mode==='fire'){for(let i=0;i<5;i++){const a=i*TAU/5+q*.6,rr=r*.5*(.4+q),x=p.x+Math.cos(a)*rr,y=p.y+Math.sin(a)*rr;glow(g,x,y,r*.7,c,fade*.64);g.save();g.translate(x,y);g.rotate(a+Math.PI/2);g.globalAlpha=fade*.88;g.beginPath();g.moveTo(-r*.18,r*.2);g.quadraticCurveTo(-r*.48,-r*.16,0,-r*.65);g.quadraticCurveTo(r*.03,-r*.24,r*.22,-r*.03);g.quadraticCurveTo(r*.41,r*.28,-r*.18,r*.2);g.fillStyle=c;g.fill();g.restore();glow(g,x,y,r*.2,h,fade*.74);}}
 else if(mode==='lightning'){for(let i=0;i<5;i++){const a=i*TAU/5,rr=r*(.5+q*.7);line(g,[[p.x,p.y],[p.x+Math.cos(a+.3)*rr*.5,p.y+Math.sin(a+.3)*rr*.5],[p.x+Math.cos(a)*rr,p.y+Math.sin(a)*rr]],h,2.5,fade);}}
 else{arc(g,p.x,p.y,r*(.5+q*.6),q*2,TAU+q*2,c,3,fade);arc(g,p.x,p.y,r*(.75+q*.55),0,TAU,h,1.2,fade*.65);}
 arc(g,p.x,p.y,r*(.45+q*1.0),0,TAU,c,2.1,fade*.75);
 for(let i=0;i<(special?18:11);i++){const a=i*2.399,rr=r*(.25+q*(.7+(i%5)*.17)),x=p.x+Math.cos(a)*rr,y=p.y+Math.sin(a)*rr-(mode==='fire'||mode==='heal'?q*20:0);if(mode==='ice')diamond(g,x,y,(3+(i%3))*power,a,h,fade);else{line(g,[[x,y],[x-Math.cos(a)*7*fade,y-Math.sin(a)*7*fade]],i%3?h:c,2.1*fade+.25,fade);}}
}
function play(arena,event,character,grouped,cards,impactAt,span){
 clear();if(typeof document==='undefined'||!arena||matchMedia('(prefers-reduced-motion: reduce)').matches)return false;const sourceEl=cards.get(event.actor)?.portrait;if(!sourceEl)return false;
 const source=point(sourceEl,arena),targets=new Map();for(const [id] of grouped){const el=cards.get(id)?.portrait;if(el)targets.set(id,point(el,arena));}
 const data=plan(event,character,grouped,source,targets),el=document.createElement('canvas');el.className='ef-combat-fx';el.setAttribute('aria-hidden','true');const w=arena.clientWidth,h=arena.clientHeight,dpr=Math.min(window.devicePixelRatio||1,1.75);if(!w||!h)return false;el.width=Math.ceil(w*dpr);el.height=Math.ceil(h*dpr);el.style.width=w+'px';el.style.height=h+'px';const g=el.getContext('2d');if(!g)return false;
 canvas=el;arena.append(el);g.scale(dpr,dpr);const token=generation,started=performance.now(),charge=event.special?.40:.26,tail=Math.max(100,span-impactAt),poisonOnly=event.skill==='Яд'?true:false;
 function frame(now){if(token!==generation)return;const dt=now-started;g.clearRect(0,0,w,h);if(dt>=span){clear();return;}
 if(dt<impactAt&&!poisonOnly){const q=clamp(dt/Math.max(1,impactAt)),c=clamp(q/charge);if(q<charge+.21)cast(g,data.source,data.cast,c,data.special);if(q>=charge)for(const target of data.targets)if(!target.self)travel(g,data.source,target.point,target.profile,(q-charge)/(1-charge),data.special);}
 else if(dt>=impactAt){const q=clamp((dt-impactAt)/tail);for(const target of data.targets)impact(g,target.point,target.profile,q,data.special,target.critical,target.count);}
 raf=requestAnimationFrame(frame);}
 raf=requestAnimationFrame(frame);return true;
}
const api={play,clear,plan,profile,classify};if(typeof module==='object'&&module.exports)module.exports=api;else root.EmberCombatFX=api;
})(typeof window!=='undefined'?window:globalThis);
