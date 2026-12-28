import {createState,apply,winterStoryView} from './rules.js';
const url=Deno.env.get('SUPABASE_URL')!;
const secret=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const origin='https://emberfall.deyxeno.workers.dev';
const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store','Content-Type':'application/json','Vary':'Origin'};
const reply=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers});
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
async function db(path:string,method='GET',body?:unknown,prefer?:string){
 const res=await fetch(url+'/rest/v1/'+path,{method,headers:{apikey:secret,Authorization:'Bearer '+secret,'Content-Type':'application/json',...(prefer?{Prefer:prefer}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})});
 if(!res.ok){console.error('Database request failed',res.status,path.split('?')[0]);throw new Error('Сервер временно недоступен')}
 const text=await res.text();return text?JSON.parse(text):null;
}
async function load(id:string){
 const filter='user_id=eq.'+id;
 let rows=await db('ember_online_state?'+filter+'&select=*');
 if(rows.length)return rows[0];
 const [progress,heroes,formation,winter]=await Promise.all([
 db('player_progress?'+filter+'&select=*'),db('player_heroes?'+filter+'&select=hero_id,level,xp,stars,shards'),db('player_formation?'+filter+'&select=hero_id&order=slot.asc'),db('winter_daily_claims?'+filter+'&day=eq.2027-01-20&select=day')]);
 const state=createState({progress:progress[0],heroes,formation:formation.map((r:{hero_id:string})=>r.hero_id),finalWinter:winter.length>0});
 await db('ember_online_state?on_conflict=user_id','POST',{user_id:id,state},'resolution=ignore-duplicates,return=minimal');
 rows=await db('ember_online_state?'+filter+'&select=*');return rows[0];
}
const view=(r:any)=>({revision:r.revision,state:r.state,winterStoryStatus:winterStoryView(r.state)});
Deno.serve(async(req:Request)=>{
 if(req.method==='OPTIONS')return new Response(null,{headers});
 if(req.method!=='POST')return reply({error:'Method not allowed'},405);
 if(req.headers.get('origin')&&req.headers.get('origin')!==origin)return reply({error:'Forbidden origin'},403);
 const authorization=req.headers.get('authorization')||'';
 if(!authorization.startsWith('Bearer '))return reply({error:'Войдите в аккаунт'},401);
 try{
 const auth=await fetch(url+'/auth/v1/user',{headers:{apikey:secret,Authorization:authorization}});
 if(!auth.ok)return reply({error:'Сессия истекла'},401);
 const user=await auth.json();if(!uuid.test(user.id)||user.is_anonymous)return reply({error:'Войдите в аккаунт'},401);
 const raw=await req.text();if(raw.length>180000)return reply({error:'Запрос слишком большой'},413);
 let data;try{data=JSON.parse(raw)}catch{return reply({error:'Некорректный запрос'},400)}
 if(!data||typeof data!=='object'||Array.isArray(data))return reply({error:'Некорректный запрос'},400);
 const {action,args,revision,requestId}=data;
 if(action==='ranking')return reply({ranking:await db('rpc/ember_ranking','POST',{})});
 if(action==='archive'){
  if(!args||typeof args!=='object'||Array.isArray(args))return reply({error:'Нет сохранения'},400);
  await db('ember_legacy_archive?on_conflict=user_id','POST',{user_id:user.id,snapshot:args},'resolution=ignore-duplicates,return=minimal');return reply({archived:true});
 }
 const row=await load(user.id);
 if(action==='load')return reply(view(row));
 if(!Number.isSafeInteger(revision)||revision<0||typeof requestId!=='string'||!uuid.test(requestId)||!args||typeof args!=='object'||Array.isArray(args))return reply({error:'Некорректная команда'},400);
 if(row.last_request===requestId)return reply({...view(row),result:row.last_response,replayed:true});
 if(row.revision!==revision)return reply({...view(row),conflict:true},409);
 if(action==='winter'){
  const w=await db('winter_daily_claims?user_id=eq.'+user.id+'&day=eq.2027-01-20&select=day');if(!w.length)return reply({error:'Награда ещё недоступна'},400);
 }
 const state=structuredClone(row.state);let result;
 try{result=apply(state,action,args)}catch(e){return reply({error:e instanceof Error?e.message:'Недопустимое действие'},400)}
 const saved=await db('rpc/ember_commit','POST',{p_user:user.id,p_version:revision,p_request:requestId,p_state:state,p_response:result});
 return reply({...saved,winterStoryStatus:winterStoryView(saved.state)},saved.conflict?409:200);
 }catch(e){console.error('Online request failed',e instanceof Error?e.message:'unknown');return reply({error:'Сервер временно недоступен'},503)}
});
