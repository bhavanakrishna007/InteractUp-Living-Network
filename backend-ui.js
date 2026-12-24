(function(){
'use strict';
const A=window.IU_API, esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const date=v=>v?new Date(v).toLocaleString():'', id=encodeURIComponent, uuid=/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
const status=(h,msg,error=false)=>{let s=h.querySelector('.iu-status');if(s){s.textContent=msg;s.classList.toggle('iu-error',error)}};
const section=(title,body)=>'<section class="iu-panel"><div class="fp-kicker">LIVING NETWORK · CONNECTED</div><h2>'+esc(title)+'</h2>'+body+'</section>';
const note=s=>'<p class="iu-note">'+esc(s)+'</p>';
const field=(label,name,type='text',extra='')=>'<label>'+esc(label)+'<input name="'+name+'" type="'+type+'" '+extra+' required></label>';
const area=(label,name,max=1500)=>'<label>'+esc(label)+'<textarea name="'+name+'" maxlength="'+max+'" rows="4" required></textarea></label>';
const select=(label,name,options)=>'<label>'+esc(label)+'<select name="'+name+'" required>'+options.map(x=>'<option value="'+esc(Array.isArray(x)?x[0]:x)+'">'+esc(Array.isArray(x)?x[1]:x)+'</option>').join('')+'</select></label>';
const button=(str,action,key='')=>'<button type="button" data-iu="'+esc(action)+'" data-key="'+esc(key)+'">'+esc(str)+'</button>';
const submit=t=>'<button class="cta" type="submit">'+esc(t)+'</button>';
const form=(name,content)=>'<form data-form="'+name+'" class="iu-form">'+content+'</form>';
const state='<p class="iu-status" role="status" aria-live="polite"></p>';
const rows=(items,fn,empty='No records yet.')=>items.length?'<div class="iu-list">'+items.map(fn).join('')+'</div>':note(empty);
const item=(title,text,actions='')=>'<article class="iu-row"><div><strong>'+esc(title)+'</strong><p>'+esc(text)+'</p></div><div class="iu-actions">'+actions+'</div></article>';
const signIn=()=>'<button class="cta" onclick="go(13)">Sign in / create account</button>';
const check=(name,label)=>'<label class="iu-check"><input type="checkbox" name="'+name+'"> '+esc(label)+'</label>';
const pages=[5,6,7,10,11,12,13,14,16];let revision=0,profile=null,adminTab='announcements';
function authMarkup(){
 if(!A.configured)return note('Database not configured. Follow README.md to connect your own Supabase project. The original website links still work.');
 if(profile)return '<p>Signed in as <strong>'+esc(profile.alias)+'</strong> · '+esc(profile.role)+'</p>'+button('Sign out','logout');
 return form('auth',field('Email','email','email','autocomplete="email" maxlength="254"')+field('Password','password','password','autocomplete="current-password" minlength="12" maxlength="128"')+'<div class="iu-actions">'+submit('Sign in')+'<button type="submit" name="mode" value="signup">Create participant account</button></div>')+note('Use an account for this independent redesign, not your official InteractUp password. Email confirmation may be required.');
}
async function mount(){
 const p=page,run=++revision;if(!pages.includes(p))return;
 const main=document.querySelector('main');if(!main)return;
 let h=document.createElement('div');h.id='iu-db';h.className='iu-connected';h.innerHTML=note('Loading…');
 main.insertBefore(h,main.querySelector('.after')||null);h.addEventListener('submit',onSubmit);h.addEventListener('click',onClick);
 try{profile=A.configured&&A.signedIn?await A.profile():null;if(run!==revision||!h.isConnected)return;await paint(h,p,run)}
 catch(e){if(h.isConnected)h.innerHTML=section('Connection unavailable',note(e.message)+button('Retry','retry')+(A.signedIn?button('Sign out','logout'):'')+state)}
}
async function paint(h,p,run){
 if(!A.configured){h.innerHTML=section('Database-backed features',authMarkup());return}
 let content='';
 if(p===13){
  content=section('Your account',authMarkup());
  if(profile){
   let [apps,regs,cert,events]=await Promise.all([A.select('applications','order=created_at.desc'),A.select('registrations'),A.select('certificates','order=issued_at.desc'),A.select('events')]);
   const own=x=>x.user_id===profile.id;
   content+=section('My applications',rows(apps.filter(own),x=>item(x.programme,x.status+' · '+date(x.created_at)))+button('Apply','portal'));
   content+=section('My registrations',rows(regs.filter(own),x=>item(events.find(e=>e.id===x.event_id)?.title||'Event registration',date(x.created_at),button('Cancel','cancel-registration',x.event_id))));
   content+=section('My credentials',rows(cert.filter(own),x=>item(x.title,(x.revoked?'Revoked':'Verification code: '+x.code)+' · '+date(x.issued_at))));
   if(['team','admin'].includes(profile.role)){
    let [tasks,claims]=await Promise.all([A.select('tasks','order=created_at.desc'),A.select('task_claims')]);claims=claims.filter(own);
    content+=section('Team assignments',rows(tasks,x=>{let c=claims.find(y=>y.task_id===x.id);return item(x.title,x.description+' · '+(c?.status||'Open'),c?(['claimed','returned'].includes(c.status)?button('Submit for review','submit-task',x.id):''):x.open?button('Claim task','claim-task',x.id):'')}));
   }else content+=section('Team access',note('Team membership needs administrator approval.'));
  }
 }else if(p===14){
  content=section('Administrator sign-in',authMarkup());
  if(profile?.role==='admin')content+=await adminMarkup();
  else if(profile)content+=section('Access restricted',note('Your account does not have the administrator role. Permissions are enforced by the database.'));
 }else if(p===5){
  content=section('Latest published announcements',rows(await A.select('announcements','published=eq.true&order=created_at.desc'),x=>item(x.title,x.category+' · '+date(x.created_at)+' — '+x.body),'No new announcements published. The archived stories above remain available.'));
 }else if(p===6||p===7){
  if(p===6)content=section('Live verified leaderboard',profile?rows(await A.rpc('leaderboard'),x=>item(x.alias,x.total_wins+' verified wins · '+x.streak+' consecutive wins'),'No verified results yet.'):note('Sign in to view the pseudonymous leaderboard.')+signIn());
  if(p===6&&profile){
   let map=await A.rpc('territory_map'),score=(await A.rpc('my_streak'))[0];
   content+=section('Earned territory',note('Claim an open block for each administrator-verified win. The sample arena above remains a visual demonstration.')+note('Available claims: '+Math.max(0,Number(score?.total_wins||0)-map.filter(x=>x.mine).length))+'<div class="iu-territory">'+Array.from({length:24},(_,i)=>{let b=map.find(x=>x.block===i+1);return b?'<div class="iu-claimed"><strong>B'+(i+1)+'</strong><small>'+esc(b.mine?'Yours':b.alias)+'</small></div>':button('Claim B'+(i+1),'claim-block',String(i+1))}).join('')+'</div>');
  }
  if(p===7){
   let body=note('Verify a certificate issued by this redesign’s database, not the official InteractUp registry.')+form('verify',field('Verification code','code','text','maxlength="36" placeholder="UUID printed on certificate"')+submit('Verify certificate'))+'<div id="iu-verification" role="status"></div>';
   if(profile){const [r,cert]=await Promise.all([A.rpc('my_streak'),A.select('certificates','user_id=eq.'+id(profile.id)+'&order=issued_at.desc')]);body+=note('Your verified wins: '+(r[0]?.total_wins||0)+' · current streak: '+(r[0]?.streak||0))+rows(cert,x=>item(x.title,x.revoked?'Revoked':'Code: '+x.code))}else body+=signIn();
   content=section('Verified achievements',body);
  }
 }else if(p===12||p===16){
  const events=await A.select('events','published=eq.true&order=starts_at.asc'),reg=profile?await A.select('registrations','user_id=eq.'+id(profile.id)):[];
  if(p===12)content+=section('Submit an application',profile?form('application',select('Programme','programme',[...acEntries.map(x=>x[0]),'Campus partnership','Live projects','Committee volunteering','Startup Launchpad','General enquiry'])+area('Why are you interested?','message')+note('Do not include addresses, phone numbers, ID documents or other sensitive information.')+submit('Submit')):note('Create a participant account to submit and track an application in this prototype.')+signIn());
  content+=section('Upcoming events',rows(events,x=>item(x.title,date(x.starts_at)+' — '+x.description,reg.some(y=>y.event_id===x.id)?button('Cancel registration','cancel-registration',x.id):profile&&x.registration_open&&new Date(x.starts_at)>new Date()?button('Register','register',x.id):!profile&&x.registration_open?signIn():''),'No published events yet.'));
  if(p===16){let media=await A.select('gallery_assets','order=created_at.desc');content+=section('New gallery photos',media.length?'<div class="iu-gallery">'+media.map(x=>'<figure><img loading="lazy" src="'+esc(A.galleryUrl(x.object_path))+'" alt="'+esc(x.title)+'"><figcaption>'+esc(x.title)+'</figcaption></figure>').join('')+'</div>':note('No newly uploaded photos. The original archive is above.'))}
 }else if(p===10||p===11){
  let kind=p===10?'pitch':'lesson';content=section('Save your '+kind+' to your account',profile?note('Save your private '+kind+' to PostgreSQL and restore on another device.')+button('Save current draft','save-draft',kind)+button('Restore saved draft','load-draft',kind):note('Sign in for cross-device draft storage. Local draft and export features remain available.')+signIn());
 }
 if(h.isConnected&&run===revision&&page===p)h.innerHTML=state+content;
}
function findId(q){if(!uuid.test(q))throw Error('Invalid record identifier.');return id(q)}
async function reload(h){if(h.isConnected){h.remove();await mount()}}
async function onSubmit(e){
 const f=e.target.closest('[data-form]');if(!f)return;e.preventDefault();const h=e.currentTarget,d=Object.fromEntries(new FormData(f)),type=f.dataset.form,b=e.submitter;
 if(b)b.disabled=true;status(h,'Working…');let refresh=true;
 try{
  switch(type){
   case 'auth':if(e.submitter?.value==='signup'){if(!await A.signUp(d.email,d.password)){f.reset();status(h,'Check your email to confirm your account, then sign in.');refresh=false;break}}else await A.signIn(d.email,d.password);f.reset();break;
   case 'application':await A.insert('applications',{programme:d.programme,message:d.message});f.reset();status(h,'Application submitted. Track it in Team Login.');refresh=false;break;
   case 'verify':{if(!uuid.test(d.code))throw Error('Enter the complete verification code.');let a=await A.rpc('verify_certificate',{verification_code:d.code},false);h.querySelector('#iu-verification').textContent=a.length?(a[0].valid?'Valid: ':'Revoked: ')+a[0].title+' · '+date(a[0].issued_at):'No matching certificate.';status(h,'Verification complete.');refresh=false;break}
   case 'news':await A.insert('announcements',{title:d.title,category:d.category,body:d.body,published:d.published==='on'});break;
   case 'event':await A.insert('events',{title:d.title,description:d.description,starts_at:new Date(d.starts_at).toISOString(),published:d.published==='on',registration_open:d.registration_open==='on'});break;
   case 'task':await A.insert('tasks',{title:d.title,description:d.description});break;
   case 'result':await A.upsert('results','event_id,user_id',{event_id:d.event_id,user_id:d.user_id,outcome:d.outcome});break;
   case 'gallery':{let file=f.elements.photo.files[0];if(!file)throw Error('Choose an image.');let path=await A.uploadGallery(file);await A.insert('gallery_assets',{title:d.title,object_path:path});break}
   case 'certificate':await A.insert('certificates',{user_id:d.user_id,title:d.title});break;
   default:throw Error('Unknown action.');
  }if(refresh)await reload(h);
 }catch(err){status(h,err.message,true)}finally{if(b)b.disabled=false}
}
async function onClick(e){
 let b=e.target.closest('[data-iu]');if(!b)return;const h=e.currentTarget,action=b.dataset.iu,key=b.dataset.key;b.disabled=true;status(h,'Working…');let refresh=true;
 try{
  switch(action){
   case 'retry':break;
   case 'logout':await A.signOut();break;
   case 'portal':go(12);return;
   case 'register':await A.insert('registrations',{event_id:findId(key)});break;
   case 'cancel-registration':await A.remove('registrations','event_id=eq.'+findId(key)+'&user_id=eq.'+id(profile.id));break;
   case 'claim-block':await A.rpc('claim_territory',{block_number:Number(key)});break;
   case 'claim-task':await A.rpc('claim_task',{task:findId(key)});break;
   case 'submit-task':await A.rpc('submit_task',{task:findId(key)});break;
   case 'save-draft':await A.upsert('drafts','user_id,kind',{user_id:profile.id,kind:key,content:key==='pitch'?slDraft:mnDraft,updated_at:new Date().toISOString()});status(h,'Draft saved to your account.');refresh=false;break;
   case 'load-draft':{const data=await A.select('drafts','kind=eq.'+id(key));if(!data.length)throw Error('No saved draft.');if(key==='pitch'){let v=data[0].content;for(let k of ['idea','problem','solution','stage','blocker'])if(typeof v[k]==='string')slDraft[k]=v[k];slDraft.skills=Array.isArray(v.skills)?v.skills.filter(x=>typeof x==='string').slice(0,30):[];slDraft.tasks=Array.isArray(v.tasks)?v.tasks.filter(Number.isInteger):[];exSave('iuLaunchDraft',slDraft);fsOpenBrief()}else{let v=data[0].content;for(let k of ['title','takeaway','example','question'])if(typeof v[k]==='string')mnDraft[k]=v[k];mnDraft.topic=Number.isInteger(v.topic)&&v.topic>=0&&v.topic<mnTopics.length?v.topic:0;exSave('iuMindLesson',mnDraft);render()}status(h,'Draft restored.');refresh=false;break}
   case 'admin-tab':adminTab=key;break;
   case 'publish-news':case 'unpublish-news':await A.update('announcements','id=eq.'+findId(key),{published:action==='publish-news'});break;
   case 'publish-event':case 'unpublish-event':await A.update('events','id=eq.'+findId(key),{published:action==='publish-event'});break;
   case 'close-event':case 'open-event':await A.update('events','id=eq.'+findId(key),{registration_open:action==='open-event'});break;
   case 'app-review':{let [k,v]=key.split('|');await A.update('applications','id=eq.'+findId(k),{status:v});break}
   case 'role':{let [k,v]=key.split('|');await A.rpc('set_member_role',{member:findId(k),new_role:v});break}
   case 'task-close':case 'task-open':await A.update('tasks','id=eq.'+findId(key),{open:action==='task-open'});break;
   case 'task-review':{let [task,member,decision]=key.split('|');await A.rpc('review_task',{task:findId(task),member:findId(member),decision});break}
   case 'revoke-cert':await A.update('certificates','id=eq.'+findId(key),{revoked:true});break;
   default:throw Error('Unknown action.');
  }if(refresh)await reload(h);
 }catch(err){status(h,err.message,true)}finally{b.disabled=false}
}
async function adminMarkup(){
 const tabs=['announcements','events','applications','members','tasks','results','certificates','gallery'];
 let body='<div class="iu-tabs">'+tabs.map(t=>'<button data-iu="admin-tab" data-key="'+t+'" aria-pressed="'+(adminTab===t)+'">'+esc(t[0].toUpperCase()+t.slice(1))+'</button>').join('')+'</div>';
 const memberOptions=async()=> (await A.select('profiles','order=created_at.desc')).map(x=>[x.id,x.alias+' · '+x.role]);
 switch(adminTab){
  case 'announcements':body+=form('news',field('Title','title','text','maxlength="160"')+field('Category','category','text','maxlength="60"')+area('Announcement','body',5000)+check('published','Publish now')+submit('Create announcement'))+rows(await A.select('announcements','order=created_at.desc'),x=>item(x.title,x.published?'Published':'Draft',button(x.published?'Unpublish':'Publish',x.published?'unpublish-news':'publish-news',x.id)));break;
  case 'events':body+=form('event',field('Event title','title','text','maxlength="160"')+area('Description','description',5000)+field('Start time (your local timezone)','starts_at','datetime-local')+check('published','Publish now')+check('registration_open','Allow registration')+submit('Create event'))+rows(await A.select('events','order=starts_at.asc'),x=>item(x.title,date(x.starts_at)+' · '+(x.published?'Published':'Draft')+' · '+(x.registration_open?'Registration open':'Registration closed'),button(x.published?'Unpublish':'Publish',x.published?'unpublish-event':'publish-event',x.id)+button(x.registration_open?'Close registration':'Open registration',x.registration_open?'close-event':'open-event',x.id)))+'<h3>Registrations</h3>'+rows(await A.select('registrations','order=created_at.desc'),x=>item(x.event_id,'Member '+x.user_id+' · '+date(x.created_at)));break;
  case 'applications':body+=rows(await A.select('applications','order=created_at.desc'),x=>item(x.programme,x.message+' · '+x.status+' · '+x.user_id,['reviewing','accepted','declined'].map(v=>button(v,'app-review',x.id+'|'+v)).join('')));break;
  case 'members':body+=rows(await A.select('profiles','order=created_at.desc'),x=>item(x.alias,x.role,x.role==='admin'?'':button(x.role==='team'?'Make participant':'Grant team access','role',x.id+'|'+(x.role==='team'?'participant':'team'))));break;
  case 'tasks':body+=form('task',field('Task title','title','text','maxlength="160"')+area('Description','description',3000)+submit('Publish task'))+rows(await A.select('tasks','order=created_at.desc'),x=>item(x.title,x.description,button(x.open?'Close':'Reopen',x.open?'task-close':'task-open',x.id)))+'<h3>Review submitted work</h3>'+rows(await A.select('task_claims','status=eq.submitted'),x=>item(x.task_id,'Member '+x.user_id,button('Approve','task-review',x.task_id+'|'+x.user_id+'|approved')+button('Return','task-review',x.task_id+'|'+x.user_id+'|returned')));break;
  case 'results':{let events=(await A.select('events','published=eq.true&starts_at=lte.'+id(new Date().toISOString()))).map(x=>[x.id,x.title]),members=await memberOptions();body+=events.length&&members.length?form('result',select('Event','event_id',events)+select('Member','user_id',members)+select('Verified outcome','outcome',['win','loss'])+submit('Record / correct result')):note('Create a published past event and participant account first.');body+=rows(await A.select('results','order=recorded_at.desc'),x=>item(x.outcome,'Event '+x.event_id+' · Member '+x.user_id));break}
  case 'gallery':body+=form('gallery',field('Caption','title','text','maxlength="160"')+'<label>Public image (JPEG, PNG, WebP, max 5 MB)<input type="file" name="photo" accept="image/jpeg,image/png,image/webp" required></label>'+note('Only upload photos you have rights and consent to publish. Images are PUBLIC immediately.')+submit('Upload and publish'))+rows(await A.select('gallery_assets','order=created_at.desc'),x=>item(x.title,x.object_path));break;
  case 'certificates':body+=form('certificate',select('Member','user_id',await memberOptions())+field('Certificate title','title','text','maxlength="160"')+submit('Issue certificate'))+rows(await A.select('certificates','order=issued_at.desc'),x=>item(x.title,(x.revoked?'Revoked':'Code: '+x.code)+' · '+x.user_id,x.revoked?'':button('Revoke','revoke-cert',x.id)));break;
 }
 return section('Administration workspace',note('Manage records belonging to this independent backend. Never import private official records without authorization.')+body);
}
window.iuMount=mount;
})();
