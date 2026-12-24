const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const code=fs.readFileSync(require('node:path').join(__dirname,'..','backend-api.js'),'utf8');
function client({key='sb_publishable_test',stored=null,responses=[]}={}){
 const calls=[],map=new Map();
 if(stored)map.set('iu-session-v2:https://test.supabase.co',JSON.stringify(stored));
 const context={IU_CONFIG:{url:'https://test.supabase.co',publishableKey:key},sessionStorage:{getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)},fetch:async(url,opts)=>{calls.push({url,opts});const r=responses.shift();if(!r)throw Error('Unexpected request');return {ok:r.ok!==false,status:r.status||200,text:async()=>JSON.stringify(r.body)}}};
 vm.runInNewContext(code,context);return {a:context.IU_API,calls,map};
}
const valid={access_token:'test-access',refresh_token:'test-refresh',expires_at:Math.floor(Date.now()/1000)+3600};
test('rejects secret keys and blocks unconfigured network calls',async()=>{let {a,calls}=client({key:'sb_secret_test'});assert.equal(a.configured,false);await assert.rejects(a.select('events'),/Connect/);assert.equal(calls.length,0)});
test('public data uses publishable key without access token',async()=>{let {a,calls}=client({responses:[{body:[]}]});await a.select('announcements','published=eq.true');assert.equal(calls[0].opts.headers.apikey,'sb_publishable_test');assert.equal(calls[0].opts.headers.Authorization,undefined);assert.match(calls[0].url,/published=eq.true/)});
test('protected writes fail before login',async()=>{let {a,calls}=client();await assert.rejects(a.insert('applications',{programme:'test'}),/Sign in/);assert.equal(calls.length,0)});
test('sign in then authenticates insert using user token',async()=>{let {a,calls,map}=client({responses:[{body:valid},{body:[{id:'demo'}]}]});await a.signIn('test@example.invalid','test-password');await a.insert('applications',{programme:'Demo',message:'test'});assert.equal(calls[1].opts.headers.Authorization,'Bearer test-access');assert.equal(calls[1].opts.headers.Prefer,'return=representation');assert.ok(![...map.values()].join().includes('test-password'))});
test('refreshes expired token before protected request',async()=>{let {a,calls}=client({stored:{...valid,expires_at:0},responses:[{body:{...valid,access_token:'fresh'}},{body:[]}]});await a.select('profiles');assert.match(calls[0].url,/grant_type=refresh_token/);assert.equal(calls[1].opts.headers.Authorization,'Bearer fresh')});
test('signup pending email confirmation does not fake an active session',async()=>{let {a}=client({responses:[{body:{user:{id:'example'}}}]});assert.equal(await a.signUp('test@example.invalid','test-password'),false);assert.equal(a.signedIn,false)});
test('server permission denial is surfaced',async()=>{let {a}=client({stored:valid,responses:[{ok:false,status:403,body:{message:'RLS denied'}}]});await assert.rejects(a.insert('certificates',{}),/RLS denied/)});
test('logout clears session even when server denies request',async()=>{let {a,map}=client({stored:valid,responses:[{ok:false,status:401,body:{message:'Expired'}}]});await assert.rejects(a.signOut(),/Expired/);assert.equal(a.signedIn,false);assert.equal(map.size,0)});
test('verification can be called anonymously',async()=>{let {a,calls}=client({responses:[{body:[]}]});await a.rpc('verify_certificate',{verification_code:'example'},false);assert.match(calls[0].url,/rpc\/verify_certificate/);assert.equal(calls[0].opts.headers.Authorization,undefined)});
test('gallery URLs validate path and reject arbitrary resource',()=>{let {a}=client();assert.equal(a.galleryUrl('../private.jpg'),'');assert.match(a.galleryUrl('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa.png'),/iu-public-gallery/)});
