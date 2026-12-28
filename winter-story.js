(()=>{'use strict';
const $=id=>document.getElementById(id),C=window.EmberWinterStory.chapters;
const node=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
let selected=1,lastCleared=-1,dailySnow=null,busy=false,message='';
const fmt=v=>Number(v).toLocaleString('ru-RU');
function portrait(c,cls='story-portrait'){const p=node('div',cls);p.style.setProperty('--story-x',(c.art%3)*50+'%');p.style.setProperty('--story-y',Math.floor(c.art/3)*100+'%');p.style.setProperty('--story-color',c.color);p.setAttribute('role','img');p.setAttribute('aria-label',c.boss);return p}
function dialogue(rows){return rows.map(([who,line])=>{const n=node('div','story-dialogue');n.append(node('b','',who),node('p','',line));return n})}
function state(){return window.emberfallGetStory?.()||{status:null,pending:null,busy:false}}
function wallet(){const s=state().status;if(dailySnow!==null&&s)$('snow-balance').textContent='❄ '+fmt(dailySnow+s.snowflakes);}
window.emberfallSetDailySnow=n=>{dailySnow=n;wallet()};
function render(){
 const data=state(),s=data.status,cleared=s?.cleared||0,logged=!!s;
 if(cleared!==lastCleared){if(lastCleared<0||selected===lastCleared+1||selected>cleared+1)selected=Math.min(5,cleared+1);lastCleared=cleared}
 if(data.pending?.story)selected=data.pending.story;
 const c=C[selected-1],available=selected<=cleared+1,repeat=selected<=cleared;
 $('story-progress').textContent=logged?cleared+' / 5':'— / 5';
 $('story-snow').textContent=logged?'❄ '+fmt(s.snowflakes):'❄ —';
 $('story-repeats').textContent=logged?s.repeatRemaining+' / 5':'— / 5';
 $('story-meter').style.width=cleared/5*100+'%';
 $('story-chapters').replaceChildren(...C.map(ch=>{
  const locked=ch.id>cleared+1,done=ch.id<=cleared,b=node('button','story-chapter'+(selected===ch.id?' selected':'')+(done?' complete':'')+(locked?' locked':''));
  b.type='button';b.disabled=locked||busy||!!data.pending?.story;b.setAttribute('aria-pressed',String(selected===ch.id));b.append(portrait(ch,'story-chapter-art'));const text=node('span','story-chapter-label');text.append(node('small','', 'Глава '+ch.roman),node('b','',ch.title),node('small','',done?'✓ Пройдено':locked?'🔒 Закрыто':'Доступно'));b.append(text);b.onclick=()=>{selected=ch.id;message='';render()};return b;
 }));
 const art=$('story-boss-portrait');art.replaceChildren(portrait(c));art.style.setProperty('--story-color',c.color);
 $('story-chapter-num').textContent='Глава '+c.roman+' · '+c.subtitle;
 $('story-title').textContent=c.title;$('story-boss').textContent=c.boss;$('story-skill').textContent=c.skill;$('story-mechanic').textContent=c.mechanic;
 $('story-dialogues').replaceChildren(...dialogue(c.before));
 const rewards=$('story-rewards');rewards.replaceChildren(node('span','story-reward','❄ '+fmt(repeat?c.repeat:c.reward.snow)+' снежинок'));
 if(!repeat)rewards.append(node('span','story-reward','◆ '+c.reward.stones+' камней'),node('span','story-reward','✦ '+c.reward.crystals+' кристаллов'));
 const journal=$('story-journal');journal.hidden=!repeat;journal.replaceChildren(node('summary','','Сюжет после победы'),...dialogue(c.after));
 $('story-completed').hidden=cleared!==5;
 const start=$('story-start');start.textContent=busy?'Связь с сервером…':data.pending?.story?'Продолжить бой':repeat?'Повторить главу':'Войти в подземелье';
 start.disabled=busy||data.busy||!logged||(!data.pending?.story&&(!s.active||!available||(repeat&&s.repeatRemaining<=0)||!!data.pending));
 $('story-status').textContent=message||(!logged?'Войдите в аккаунт, чтобы начать сюжет.':data.pending?.story?'Незавершённый бой сохранён на сервере.':data.pending?'Сначала завершите другой бой.':!s.active?'Сезон закрыт. Пройденные главы доступны в журнале.':repeat&&!s.repeatRemaining?'Повторные победы сегодня исчерпаны.':repeat?'Повторная награда ограничена пятью победами в день.':'Победите три волны, чтобы открыть следующую главу.');
 wallet();
}
window.emberfallRenderStory=render;
window.emberfallOpenStory=()=>{window.EmberBattleUI.showView('winter');document.querySelector('[data-wtab="story"]').click();render()};
document.addEventListener('DOMContentLoaded',()=>{
 const tab=document.querySelector('[data-wtab="story"]');tab.addEventListener('click',render);
 $('citadel-story-entry').onclick=()=>tab.click();
 $('story-start').onclick=async()=>{if(busy)return;busy=true;message='';render();try{await window.emberfallStartStory(selected)}catch(e){message=e.message}finally{busy=false;render()}};
 window.addEventListener('emberfall-account-change',()=>{selected=1;lastCleared=-1;dailySnow=null;message='';busy=false;render()});
 render();
});
})();
