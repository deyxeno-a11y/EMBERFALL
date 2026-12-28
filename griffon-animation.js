/* EMBERFALL griffon animation controller.
 * Non-destructive: the source artwork is never edited or overwritten.
 * Attach to any existing battle unit image element using:
 * const actor = EmberfallGriffon.mount(imageElement);
 * actor.attack(targetElement); actor.hit(); actor.die(); actor.destroy();
 */
(function(root){
 'use strict';
 const STYLE_ID='emberfall-griffon-motion';
 const CSS=`
.ef-griffon-actor{position:relative;display:inline-block;transform-origin:50% 76%;will-change:transform;animation:ef-griffon-hover 2.2s ease-in-out infinite}
.ef-griffon-actor>img{display:block;width:100%;height:100%;object-fit:contain;pointer-events:none;filter:drop-shadow(0 8px 5px #0007)}
.ef-griffon-actor::after{content:"";position:absolute;left:20%;right:20%;bottom:-8%;height:10%;border-radius:50%;background:#0005;filter:blur(5px);animation:ef-griffon-shadow 2.2s ease-in-out infinite;pointer-events:none}
.ef-griffon-actor.ef-griffon-attacking{animation:none;z-index:8}
.ef-griffon-actor.ef-griffon-hit{animation:ef-griffon-hit .38s ease-out}
.ef-griffon-actor.ef-griffon-dead{animation:ef-griffon-fall .8s ease-in forwards;pointer-events:none}
@keyframes ef-griffon-hover{0%,100%{transform:translateY(0) rotate(-1deg)}50%{transform:translateY(-9%) rotate(1deg)}}
@keyframes ef-griffon-shadow{0%,100%{transform:scale(1);opacity:.45}50%{transform:scale(.77);opacity:.24}}
@keyframes ef-griffon-hit{0%,100%{filter:none;transform:translateX(0)}20%,55%{filter:brightness(1.7) sepia(.4);transform:translateX(-6%)}35%,75%{transform:translateX(5%)}}
@keyframes ef-griffon-fall{0%{transform:translateY(-7%);opacity:1}65%{transform:translateY(24%) rotate(-10deg);opacity:1}100%{transform:translateY(29%) rotate(-12deg);opacity:.4}}
@media(prefers-reduced-motion:reduce){.ef-griffon-actor,.ef-griffon-actor::after{animation:none!important}}
`;
 function installStyles(){if(document.getElementById(STYLE_ID))return;const s=document.createElement('style');s.id=STYLE_ID;s.textContent=CSS;document.head.append(s);}
 function mount(image){
  if(!(image instanceof HTMLImageElement))throw new TypeError('Expected griffon image element');
  installStyles();
  const host=document.createElement('span');host.className='ef-griffon-actor';
  image.parentNode.insertBefore(host,image);host.append(image);
  let active=null,dead=false;
  function cancel(){if(active){active.cancel();active=null;}}
  function attack(target){
   if(dead||!target||!host.isConnected)return Promise.resolve(false);
   cancel();
   const a=host.getBoundingClientRect(),b=target.getBoundingClientRect();
   const dx=b.left+b.width/2-a.left-a.width/2;
   const dy=b.top+b.height/2-a.top-a.height/2;
   host.classList.add('ef-griffon-attacking');
   active=host.animate([
    {transform:'translate(0,0) scale(1)',offset:0},
    {transform:'translate(0,-16%) scale(1.05)',offset:.2},
    {transform:`translate(${dx*.84}px,${dy*.84}px) scale(.87) rotate(-7deg)`,offset:.48},
    {transform:`translate(${dx}px,${dy}px) scale(1.12) rotate(5deg)`,offset:.58},
    {transform:'translate(0,-8%) scale(1)',offset:.86},
    {transform:'translate(0,0) scale(1)',offset:1}
   ],{duration:900,easing:'ease-in-out'});
   const run=active;
   return run.finished.then(()=>{if(active===run){active=null;host.classList.remove('ef-griffon-attacking');}return true;}).catch(()=>false);
  }
  function hit(){if(dead)return;host.classList.remove('ef-griffon-hit');void host.offsetWidth;host.classList.add('ef-griffon-hit');setTimeout(()=>host.classList.remove('ef-griffon-hit'),390);}
  function die(){cancel();dead=true;host.classList.remove('ef-griffon-attacking','ef-griffon-hit');host.classList.add('ef-griffon-dead');}
  function revive(){dead=false;host.classList.remove('ef-griffon-dead');}
  function destroy(){cancel();host.replaceWith(image);}
  return {element:host,attack,hit,die,revive,destroy};
 }
 root.EmberfallGriffon=Object.freeze({mount,installStyles});
})(typeof window!=='undefined'?window:globalThis);
