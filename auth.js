(()=>{'use strict';
const url='https://yypozkulyvzcvnvymiin.supabase.co',key='sb_publishable_Fqua2bfOREcFyM8GEmQFrA_QknwBM1h',storage='emberfall-auth-v2',site=location.origin;
const $=id=>document.getElementById(id);
let session=null,ready=false,epoch=0,revision=null,busy=false,recovery=false,refreshing=null,loadInFlight=null,lastSync=0;
const say=t=>$('auth-message').textContent=t;
function ui(){const logged=!!session?.access_token&&!recovery;$('login').hidden=logged||recovery;$('register').hidden=logged||recovery;$('logout').hidden=!logged;$('email').hidden=logged||recovery;$('password').hidden=logged;$('recover').hidden=logged||recovery;$('reset-password').hidden=!recovery;$('sync-online').hidden=!logged;$('archive-legacy').hidden=!logged;$('ranking-online').hidden=!logged;$('cloud-status').textContent=ready?'Онлайн · '+(session.user?.email||'аккаунт'):logged?'Синхронизация…':'Войдите для игры';}
async function api(path,options={},auth=session?.access_token){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),15000);
 try{const response=await fetch(url+path,{...options,headers:{apikey:key,'Content-Type':'application/json',...(auth?{Authorization:'Bearer '+auth}:{}),...options.headers},signal:ctrl.signal});
 let data;try{data=await response.json()}catch{data=null}if(!response.ok){const e=Error(data?.error_description||data?.msg||data?.message||data?.error||('HTTP '+response.status));e.status=response.status;e.data=data;throw e}return data;
 }finally{clearTimeout(timer)}
}
function store(){try{if(session)localStorage.setItem(storage,JSON.stringify(session));else localStorage.removeItem(storage)}catch{}}
function setSession(next){const changed=session?.user?.id!==next?.user?.id||!!session!==!!next;session=next?.access_token?next:null;if(changed){epoch++;ready=false;revision=null;busy=false;loadInFlight=null;window.emberfallClearOnline?.();window.dispatchEvent(new Event('emberfall-account-change'))}store();ui()}
async function refresh(){if(refreshing)return refreshing;const old=session,version=epoch;if(!old?.refresh_token)return false;
 const task=async()=>{try{let latest;try{latest=JSON.parse(localStorage.getItem(storage)||'null')}catch{}if(latest?.user?.id===old.user?.id&&latest.refresh_token!==old.refresh_token&&latest.expires_at*1000>Date.now()+30000){if(version===epoch)setSession(latest);return true}
 const data=await api('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:old.refresh_token})},null);
 if(version!==epoch)return false;setSession(data);return true}catch(e){if(version===epoch){ready=false;ui();say('Не удалось продлить сессию. Повторите вход.');if(e.status===400||e.status===401)setSession(null)}return false}};
 refreshing=(navigator.locks?navigator.locks.request('emberfall-refresh',task):task()).finally(()=>{refreshing=null});return refreshing}
async function ensure(){if(!session?.access_token||recovery)throw Error('Войдите в аккаунт');if(session.expires_at&&session.expires_at*1000<Date.now()+30000&&!await refresh())throw Error('Сессия недоступна')}
const edge=(action,args={},more={})=>api('/functions/v1/ember-online',{method:'POST',body:JSON.stringify({action,args,...more})});
function accept(d){revision=d.revision;ready=true;lastSync=Date.now();ui();window.emberfallApplyOnline?.(d.state,d.winterStoryStatus)}
async function load(force=false){if(!session||recovery||busy||window.emberfallOnlineBusy?.())return false;if(loadInFlight)return loadInFlight;
 const t=epoch;loadInFlight=(async()=>{try{await ensure();const d=await edge('load');if(t!==epoch)return false;accept(d);say('Прогресс загружен с сервера');return true}catch(e){if(t===epoch){ready=false;ui();$('auth-panel').hidden=false;say('Ошибка загрузки: '+e.message)}return false}finally{if(t===epoch)loadInFlight=null}})();return loadInFlight}
async function command(action,args){if(!ready||busy)throw Error('Дождитесь ответа сервера');busy=true;const t=epoch;try{if(loadInFlight)await loadInFlight;if(t!==epoch||!ready)throw Error('Аккаунт или соединение изменились');await ensure();const request={revision,requestId:crypto.randomUUID()};let d;
 try{d=await edge(action,args,request)}catch(e){if(!e.status||e.status>=500){d=await edge(action,args,request)}else throw e}
 if(t!==epoch)throw Error('Аккаунт изменился');accept(d);return d.result;
 }catch(e){if(t===epoch&&e.status===409&&e.data?.state){accept(e.data);throw Error('Прогресс обновлён на другом устройстве. Повторите действие.')}if(t===epoch&&(!e.status||e.status>=500)){ready=false;ui();say('Связь потеряна. Нажмите «Синхронизировать».');$('auth-panel').hidden=false;}throw e}
 finally{if(t===epoch)busy=false}}
window.emberOnline={ready:()=>ready,command};
window.emberfallCloudSave=()=>{}; // No client snapshot writes.
window.emberfallCitadelStatus=async()=>{await ensure();const t=epoch;const d=await api('/rest/v1/rpc/citadel_status',{method:'POST',body:'{}'});if(t!==epoch)throw Error('Аккаунт изменился');return d};
async function winter(){await ensure();const t=epoch;let error=null;try{await api('/rest/v1/winter_daily_claims',{method:'POST',headers:{Prefer:'resolution=ignore-duplicates,return=minimal'},body:JSON.stringify({user_id:session.user.id})})}catch(e){error=e.message}
 const rows=await api('/rest/v1/winter_daily_claims?user_id=eq.'+encodeURIComponent(session.user.id)+'&select=day,snowflakes&order=day.asc');if(t!==epoch)throw Error('Аккаунт изменился');
 if(rows.some(r=>r.day==='2027-01-20')&&ready)try{await command('winter',{})}catch{}return {rows,error}}
window.emberfallWinterClaim=winter;
function email(){const v=$('email').value.trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))throw Error('Введите настоящий email');return v}
async function auth(kind){const button=$(kind==='signup'?'register':'login');button.disabled=true;try{const e=email(),password=$('password').value;if(password.length<6)throw Error('Пароль должен содержать минимум 6 символов');say('Подключаемся…');const data=await api(kind==='signup'?'/auth/v1/signup?redirect_to='+encodeURIComponent(site):'/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email:e,password})},null);if(data.access_token){setSession(data);await load(true)}else say('Проверьте почту, подтвердите email и войдите.')}catch(e){say(e.message)}finally{button.disabled=false;$('password').value=''}}
$('login').onclick=()=>auth('login');$('register').onclick=()=>auth('signup');
$('recover').onclick=async()=>{const b=$('recover');b.disabled=true;try{await api('/auth/v1/recover?redirect_to='+encodeURIComponent(site),{method:'POST',body:JSON.stringify({email:email()})},null);say('Если аккаунт существует, письмо для восстановления будет отправлено.')}catch(e){say(e.message)}finally{b.disabled=false}};
$('reset-password').onclick=async()=>{try{const password=$('password').value;if(password.length<8)throw Error('Новый пароль — не менее 8 символов');const user=await api('/auth/v1/user',{method:'PUT',body:JSON.stringify({password})});session.user=user;recovery=false;store();ui();$('password').value='';await load(true);say('Пароль изменён.')}catch(e){say(e.message)}};
$('logout').onclick=async()=>{const old=session;setSession(null);say('Выход выполнен');if(old?.access_token)try{await api('/auth/v1/logout',{method:'POST'},old.access_token)}catch{}};
$('sync-online').onclick=()=>load(true);
function legacy(){const out={};for(const k of ['emberfall-v1','emberfall-cards-v1']){try{const data=localStorage.getItem(k);if(data)out[k]=JSON.parse(data)}catch{}}return out}
$('export-legacy').onclick=()=>{const blob=new Blob([JSON.stringify(legacy(),null,2)],{type:'application/json'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='emberfall-legacy-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
$('archive-legacy').onclick=async()=>{try{await ensure();const data=legacy();if(!Object.keys(data).length)throw Error('На устройстве нет старого сохранения');await edge('archive',data);say('Старая копия сохранена для проверки. Она не начисляет валюту автоматически.')}catch(e){say(e.message)}};
$('ranking-online').onclick=async()=>{try{await ensure();const d=await edge('ranking');const list=$('online-ranking-list');list.replaceChildren();for(const r of d.ranking){const el=document.createElement('li');el.textContent=r.name+' · '+r.wins+' побед';list.append(el)}if(!d.ranking.length){const el=document.createElement('li');el.textContent='Пока нет подтверждённых побед';list.append(el)}$('online-ranking').showModal()}catch(e){say(e.message)}};
$('close-ranking').onclick=()=>$('online-ranking').close();
async function boot(){
 try{session=JSON.parse(localStorage.getItem(storage)||'null')}catch{}
 const hash=new URLSearchParams(location.hash.slice(1)),access=hash.get('access_token');
 if(access){history.replaceState(null,'',location.pathname+location.search);try{const user=await api('/auth/v1/user',{},access);recovery=hash.get('type')==='recovery';setSession({access_token:access,refresh_token:hash.get('refresh_token'),expires_at:Number(hash.get('expires_at'))||Math.floor(Date.now()/1000)+Number(hash.get('expires_in')||3600),user});if(recovery){ui();$('auth-panel').hidden=false;say('Введите новый пароль.');return}}catch(e){say(e.message)}}
 window.emberfallClearOnline?.();ui();if(session)await load(true);else say('Войдите для игры. Старые локальные сохранения можно скачать или архивировать после входа.');
}
window.addEventListener('focus',()=>{if(session&&Date.now()-lastSync>1000)void load()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&session)void load()});
window.addEventListener('storage',e=>{if(e.key!==storage)return;let next;try{next=JSON.parse(e.newValue||'null')}catch{}if(next?.user?.id!==session?.user?.id||!next){if(!next&&!session)return;setSession(next);if(next)void load(true)}else session=next});
setInterval(()=>{if(session&&!document.hidden&&!busy)void load()},30000);
void boot();
})();
