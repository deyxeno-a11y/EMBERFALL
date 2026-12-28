(()=>{'use strict';const $=id=>document.getElementById(id);let busy=false;const names={common:'Обычный',rare:'Редкий',epic:'Эпический'},ranges={common:'1–3',rare:'3–5',epic:'5–10'};function chestArt(tier){
 const theme={common:{wood:'#75432a',woodLight:'#ae7042',metal:'#b18c55',edge:'#51301e',gem:'#a36b32'},rare:{wood:'#314b62',woodLight:'#56758b',metal:'#a1b9bd',edge:'#182d43',gem:'#50c6e9'},epic:{wood:'#4a305c',woodLight:'#76508b',metal:'#d5b77d',edge:'#271a38',gem:'#ca79ff'}}[tier];
 const {wood,woodLight,metal,edge,gem}=theme;
 const id='ef-'+tier;
 const grains=Array.from({length:12},(_,i)=>{const y=80+i*5.7;return `<path d="M${52+(i%3)*4} ${y.toFixed(1)} Q112 ${(y+((i%4)-2)*3).toFixed(1)} 187 ${(y-3).toFixed(1)}" stroke="${i%2?'#e5bd85':'#120e14'}" stroke-opacity="${i%2?'.17':'.22'}" stroke-width="${i%3===0?'2':'1'}" fill="none"/>`}).join('');
 const nails=[[50,99],[188,99],[57,144],[180,144],[79,51],[161,51]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.3" fill="#1e1720" stroke="#e7d2a0" stroke-width="1.5"/><circle cx="${x-1}" cy="${y-1}" r=".8" fill="#fff3d5"/>`).join('');
 return `<svg class="ef-chest-svg" viewBox="0 0 240 190" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
 <defs>
 <linearGradient id="${id}-wood" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="${woodLight}"/><stop offset=".48" stop-color="${wood}"/><stop offset="1" stop-color="${edge}"/></linearGradient>
 <linearGradient id="${id}-iron" x1="0" y1="0" x2="1" y2=".8"><stop stop-color="#fff1c3"/><stop offset=".18" stop-color="${metal}"/><stop offset=".6" stop-color="#655b55"/><stop offset="1" stop-color="${metal}"/></linearGradient>
 <linearGradient id="${id}-side" x1="0" x2="1"><stop stop-color="${edge}"/><stop offset="1" stop-color="${wood}"/></linearGradient>
 <radialGradient id="${id}-gem"><stop stop-color="#ffffff"/><stop offset=".24" stop-color="${gem}"/><stop offset="1" stop-color="${edge}"/></radialGradient>
 <filter id="${id}-rough"><feTurbulence type="fractalNoise" baseFrequency=".07 .18" numOctaves="3" seed="8" stitchTiles="stitch" result="noise"/><feColorMatrix in="noise" type="saturate" values="0" result="gray"/><feComposite in="gray" in2="SourceGraphic" operator="in"/></filter>
 </defs>
 <ellipse cx="121" cy="168" rx="91" ry="12" fill="#07060c" opacity=".62"/>
 <path d="M35 76L54 59L188 59L209 78L198 149L179 161L55 161L39 148Z" fill="url(#${id}-side)" stroke="#1d1520" stroke-width="3"/>
 <path d="M44 87Q44 30 118 26Q197 26 200 86L186 95L55 95Z" fill="url(#${id}-wood)" stroke="#231820" stroke-width="5"/>
 <path d="M48 80Q55 40 118 39Q184 40 195 81" fill="none" stroke="#f6d39c" stroke-opacity=".24" stroke-width="4"/>
 <path d="M43 88L198 88L187 149Q122 165 54 149Z" fill="url(#${id}-wood)" stroke="#2c1b21" stroke-width="4"/>
 <path d="M53 90L187 90L181 143Q122 158 61 143Z" fill="url(#${id}-wood)"/>
 <path d="M53 90L187 90L181 143Q122 158 61 143Z" fill="#fff" opacity=".1" filter="url(#${id}-rough)"/>
 ${grains}
 <path d="M45 99Q120 112 195 99" fill="none" stroke="#25181d" stroke-width="6" opacity=".6"/>
 <path d="M44 95Q120 108 195 95" fill="none" stroke="url(#${id}-iron)" stroke-width="8"/>
 <path d="M49 143Q120 164 190 143" fill="none" stroke="url(#${id}-iron)" stroke-width="8"/>
 <path d="M66 49L75 49L81 153L68 153Z M159 49L170 49L173 153L160 153Z" fill="url(#${id}-iron)" stroke="#352a2b" stroke-width="2"/>
 <path d="M48 75Q55 31 120 28Q184 29 195 76" fill="none" stroke="url(#${id}-iron)" stroke-width="9"/>
 <path d="M40 82L201 82" stroke="#2d1d22" stroke-width="6"/>
 <path d="M43 80L198 80" stroke="url(#${id}-iron)" stroke-width="5"/>
 ${nails}
 <path d="M100 79L141 79L139 117Q122 137 101 117Z" fill="#2d2630" stroke="url(#${id}-iron)" stroke-width="6"/>
 <path d="M109 88L133 88L132 114Q121 126 110 114Z" fill="url(#${id}-iron)" opacity=".86"/>
 <path d="M121 91L130 104L121 117L112 104Z" fill="url(#${id}-gem)" stroke="#f5dcab" stroke-width="2"/>
 <path d="M118 95L121 93L123 101" stroke="#fff" stroke-opacity=".75" stroke-width="2" fill="none"/>
 <path d="M56 154Q120 172 185 154" fill="none" stroke="#140e16" stroke-opacity=".35" stroke-width="4"/>
 ${tier==='epic'?'<path d="M122 12L127 25L139 29L127 34L122 47L116 34L104 29L116 25Z" fill="#e4b8ff" opacity=".8"/><circle cx="30" cy="58" r="3" fill="#c99aff"/><circle cx="212" cy="58" r="3" fill="#c99aff"/>':''}
 </svg>`;
}
function data(){return window.emberfallGetSummon?.()||{tickets:0,chests:{}}}function paint(){const d=data();$('ef-summon-balance').textContent='✦ Карты призыва: '+d.tickets;const host=$('ef-summon-chests');host.replaceChildren();for(const tier of ['common','rare','epic']){const btn=document.createElement('button');btn.className='ef-summon-chest ef-chest-'+tier;btn.disabled=busy||!(d.chests[tier]>0);const ico=document.createElement('span');ico.className='ef-chest-icon';ico.innerHTML=chestArt(tier);const label=document.createElement('strong');label.textContent=names[tier]+' сундук';const info=document.createElement('small');info.style.display='block';info.textContent='×'+(d.chests[tier]||0)+' · '+ranges[tier]+' карт';const sub=document.createElement('span');sub.className='ef-chest-action';sub.textContent=d.chests[tier]>0?'ОТКРЫТЬ':'НЕТ В НАЛИЧИИ';btn.append(ico,label,info,sub);btn.onclick=()=>openChest(tier,ico);host.append(btn)}$('ef-summon-one').disabled=busy||d.tickets<1;$('ef-summon-ten').disabled=busy||d.tickets<10}function status(t){$('ef-summon-status').textContent=t}function pause(ms){return new Promise(resolve=>setTimeout(resolve,ms))}async function perform(action,args){if(busy)return null;busy=true;paint();try{return await window.emberfallSummonAction(action,args)}catch(e){status(e.message||'Не удалось выполнить действие');return null}finally{busy=false;paint()}}async function openChest(tier,icon){status('Сундук открывается…');icon.classList.add('ef-chest-opening');const r=await perform('chest_open',{tier});if(!r)return;await pause(700);const result=r.result||r;status('✨ '+names[tier]+' сундук открыт! Получено карт призыва: '+result.tickets);$('ef-summon-results').replaceChildren()}async function summon(count){status('Магия призыва пробуждается…');$('ef-summon-results').replaceChildren();const r=await perform('summon',{count});if(!r)return;const results=(r.result||r).results||[];const host=$('ef-summon-results');let newCount=0;for(const [i,item] of results.entries()){const card=document.createElement('div');card.className='ef-summon-result '+(item.rarity||'common');card.style.animationDelay=(i*115)+'ms';const template=window.EmberBattle?.ROSTER.find(t=>t.id===item.id);const portrait=document.createElement('span');portrait.className='ef-summon-portrait';portrait.textContent=template?.icon||'✦';const name=document.createElement('strong');name.textContent=item.name;const type=document.createElement('small');type.textContent=item.isNew?'✨ Новая карта':'+1 осколок';if(item.isNew)newCount++;card.append(portrait,name,type);host.append(card)}status('Призыв завершён: '+results.length+' карт · новых героев: '+newCount+'.');window.emberfallRenderCollection?.()}function init(){if(!$('ef-summon-panel'))return;$('ef-summon-one').onclick=()=>summon(1);$('ef-summon-ten').onclick=()=>summon(10);window.emberfallRenderSummon=paint;paint()}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init()})();