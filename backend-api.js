/* Supabase Auth + PostgREST, no build or external SDK needed. */
(function(root){
'use strict';
const config=root.IU_CONFIG||{};
const base=String(config.url||'').replace(/\/$/,'');
const key=String(config.publishableKey||'');
const configured=/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(base)&&/^sb_publishable_[A-Za-z0-9_-]+$/.test(key);
const store='iu-session-v2:'+base;
let session=null, refreshing=null;
try { session=JSON.parse(root.sessionStorage.getItem(store)||'null'); } catch {}
function keep(s){session=s;try{if(s)root.sessionStorage.setItem(store,JSON.stringify(s));else root.sessionStorage.removeItem(store)}catch{}}
async function request(path,{method='GET',body,auth=false,prefer,token}={}){
 if(!configured)throw Error('Connect your Supabase project first (see README).');
 const headers={apikey:key,Accept:'application/json'};
 if(token)headers.Authorization='Bearer '+token;
 else if(auth){await ensure();if(!session?.access_token)throw Error('Sign in first.');headers.Authorization='Bearer '+session.access_token;}
 if(body!==undefined)headers['Content-Type']='application/json';
 if(prefer)headers.Prefer=prefer;
 const response=await root.fetch(base+path,{method,headers,...(body!==undefined?{body:JSON.stringify(body)}:{})});
 const raw=await response.text();let data=null;
 try{data=raw?JSON.parse(raw):null}catch{}
 if(!response.ok)throw Error(data?.message||data?.msg||data?.error_description||data?.error||'Request failed ('+response.status+').');
 return data;
}
function accept(data){if(!data?.access_token||!data?.refresh_token)throw Error('No active session returned.');keep({...data,expires_at:data.expires_at||Math.floor(Date.now()/1000)+Number(data.expires_in||3600)});return session;}
async function ensure(){
 if(!session)return;
 if(Number(session.expires_at)>Date.now()/1000+60)return;
 if(!refreshing)refreshing=request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:session.refresh_token}}).then(accept).catch(e=>{keep(null);throw e}).finally(()=>refreshing=null);
 await refreshing;
}
const enc=encodeURIComponent;
const api={
 configured, get signedIn(){return !!session?.access_token},
 async signIn(email,password){return accept(await request('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password}}))},
 async signUp(email,password){const data=await request('/auth/v1/signup',{method:'POST',body:{email,password}});if(data?.access_token)accept(data);return !!data?.access_token},
 async signOut(){try{if(session)await request('/auth/v1/logout',{method:'POST',auth:true})}finally{keep(null)}},
 async profile(){if(!session)return null;await ensure();const user=await request('/auth/v1/user',{auth:true});const rows=await api.select('profiles','id=eq.'+enc(user.id),true);return rows[0]||null},
 select(table,query='',auth=api.signedIn){return request('/rest/v1/'+table+'?select=*'+(query?'&'+query:''),{auth})},
 insert(table,body){return request('/rest/v1/'+table,{method:'POST',body,auth:true,prefer:'return=representation'})},
 update(table,query,body){return request('/rest/v1/'+table+'?'+query,{method:'PATCH',body,auth:true,prefer:'return=representation'})},
 remove(table,query){return request('/rest/v1/'+table+'?'+query,{method:'DELETE',auth:true,prefer:'return=representation'})},
 upsert(table,conflict,body){return request('/rest/v1/'+table+'?on_conflict='+enc(conflict),{method:'POST',body,auth:true,prefer:'resolution=merge-duplicates,return=representation'})},
 async uploadGallery(file){
 const ex={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[file.type];
 if(!ex||file.size>5242880||file.size<1)throw Error('Choose a JPEG, PNG or WebP image no larger than 5 MB.');
 await ensure();if(!session?.access_token)throw Error('Sign in first.');
 const path=root.crypto.randomUUID()+'.'+ex;
 const resp=await root.fetch(base+'/storage/v1/object/iu-public-gallery/'+path,{method:'POST',headers:{apikey:key,Authorization:'Bearer '+session.access_token,'Content-Type':file.type},body:file});
 if(!resp.ok)throw Error('Image upload failed ('+resp.status+').');
 return path;
 },
 galleryUrl(path){if(!/^[a-f0-9-]{36}[.](jpg|png|webp)$/.test(path))return '';return base+'/storage/v1/object/public/iu-public-gallery/'+path;},
 rpc(name,body={},auth=api.signedIn){return request('/rest/v1/rpc/'+name,{method:'POST',body,auth})}
};
root.IU_API=api;
if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
