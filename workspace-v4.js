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
const pages=[5,6,7,10,11,12,13,14,16];let revision=0,profile=null,adminTab='announcements',authMode='signin';
function syncHeader(){
 const nav=document.querySelector('body > header nav');
 if(!nav||!A.configured)return;
 let box=document.getElementById('iu-nav-account');
 if(!box){box=document.createElement('div');box.id='iu-nav-account';box.className='iu-nav-account';nav.appendChild(box)}
 const active=A.signedIn;
 let back=document.getElementById('iu-workspace-nav');
 if(!back){back=document.createElement('div');back.id='iu-workspace-nav';back.className='iu-workspace-nav';nav.insertBefore(back,box)}
 back.innerHTML='<button type="button" class="iu-home-link">← Public website</button>'+ (active&&profile?.role==='admin'?'<button type="button" class="iu-other-workspace">'+(page===14?'My account':'Admin workspace')+'</button>':'');
 back.querySelector('.iu-home-link').addEventListener('click',()=>go(0));
 back.querySelector('.iu-other-workspace')?.addEventListener('click',()=>go(page===14?13:14));

 box.innerHTML='<button type="button" class="iu-nav-login">'+(active?'My account':'Sign in')+'</button>'+(active?'<button type="button" class="iu-nav-logout" aria-label="Sign out of your account"><span aria-hidden="true">↗</span> Logout</button>':'');
 box.querySelector('.iu-nav-login').addEventListener('click',()=>go(13));
 box.querySelector('.iu-nav-logout')?.addEventListener('click',async()=>{await globalLogout()});
}
async function globalLogout(){
 try{await A.signOut()}catch(e){console.warn('Server sign-out failed; local session cleared.',e)}
 finally{profile=null;authMode='signin';syncHeader();go(13)}
}
function accountHeader(admin=false){
 const role=profile?.role==='admin'?'Administrator':profile?.role==='team'?'Team member':'Participant';
 return '<div class="iu-account-head iu-account-v3">'+
 '<div><p class="iu-workspace-heading">'+(admin?'InteractUp / Management':'InteractUp / My account')+'</p><h1>'+(admin?'Administration':'My workspace')+'</h1></div>'+
 '<div class="iu-account-id"><div class="iu-avatar" aria-hidden="true">'+(profile?.role==='admin'?'A':profile?.role==='team'?'T':'M')+'</div>'+
 '<div><strong class="iu-account-role">'+role+'</strong><p class="iu-account-meta">'+esc(profile?.alias||'Account')+'</p></div>'+
 '<div class="iu-account-actions">'+(admin?'<button type="button" class="iu-outline" onclick="go(13)">My account</button>':profile?.role==='admin'?'<button type="button" class="iu-outline" onclick="go(14)">Admin workspace</button>':'')+
 '<button type="button" class="iu-outline iu-logout" data-iu="logout">Logout <span aria-hidden="true">↗</span></button></div></div></div>';
}
function authMarkup(admin=false){
 if(!A.configured)return note('Database not configured. Follow README.md to connect your own Supabase project. The original website links still work.');
 if(profile)return accountHeader(admin);
 const signup=!admin&&authMode==='signup';
 const login=form('auth',field('Email address','email','email','autocomplete="email" maxlength="254" placeholder="you@example.com"')+
 '<label class="iu-pass-label">Password<div class="iu-pass-field"><input name="password" type="password" autocomplete="'+(signup?'new-password':'current-password')+'" minlength="'+(signup?12:8)+'" maxlength="128" placeholder="'+(signup?'At least 12 characters':'Enter your password')+'" required><button class="iu-password-toggle" type="button" data-iu="toggle-password" aria-pressed="false">Show</button></div></label>'+
 '<button class="cta iu-auth-primary" type="submit" name="mode" value="'+(signup?'signup':'signin')+'">'+(signup?'Create account':'Sign in')+' <span aria-hidden="true">→</span></button>');
 const modes=admin?'':'<div class="iu-auth-mode" aria-label="Account action">'+'<button type="button" data-iu="auth-mode" data-key="signin" aria-pressed="'+!signup+'">Sign in</button><button type="button" data-iu="auth-mode" data-key="signup" aria-pressed="'+signup+'">Create account</button>'+'</div>';
 return '<div class="iu-auth-shell iu-auth-v3 '+(admin?'iu-auth-admin':'iu-auth-participant')+'"><div class="iu-auth-brand"><span class="iu-auth-mark" aria-hidden="true">✳</span><div><h1>'+(admin?'Lead with<br> <em>purpose.</em>':'Your network.<br><em>Your next move.</em>')+'</h1><p>'+(admin?'Manage the opportunities that move InteractUp forward.':'Meet people, find opportunities and build your next chapter.')+'</p></div></div><div class="iu-auth-panel"><div class="iu-auth-inner">'+modes+'<h2>'+(admin?'Administrator sign-in':signup?'Create your account':'Welcome back')+'</h2><p class="iu-auth-explain">'+(admin?'Access is reserved for authorised administrators.':signup?'Create an independent Living Network account.':'Enter your account details to continue.')+'</p>'+login+(admin?'<button type="button" class="iu-link" onclick="go(13)">Participant sign-in →</button>':signup?note('Email confirmation may be required. Do not reuse your official InteractUp password.'):'')+'</div></div></div>';
}
async function mount(){
 const p=page,run=++revision;syncHeader();if(!pages.includes(p))return;
 const main=document.querySelector('main');if(!main)return;
 let h=document.createElement('div');h.id='iu-db';h.className='iu-connected';h.innerHTML=note('Loading…');
 if(A.configured&&(p===13||p===14)){
  h.classList.add('iu-dedicated-host');
  main.replaceChildren(h);
 }else main.insertBefore(h,main.querySelector('.after')||null);h.addEventListener('submit',onSubmit);h.addEventListener('click',onClick);
 try{profile=A.configured&&A.signedIn?await A.profile():null;syncHeader();if(run!==revision||!h.isConnected)return;await paint(h,p,run)}
 catch(e){if(h.isConnected)h.innerHTML=section('Connection unavailable',note(e.message)+button('Retry','retry')+(A.signedIn?button('Sign out','logout'):'')+state)}
}
async function paint(h,p,run){
 if(!A.configured){h.innerHTML=section('Database-backed features',authMarkup());return}
 let content='';
 if(p===13){
  if(!profile)content=authMarkup(false);
  else{
   let [apps,regs,cert,events]=await Promise.all([A.select('applications','order=created_at.desc'),A.select('registrations'),A.select('certificates','order=issued_at.desc'),A.select('events')]);
   const own=x=>x.user_id===profile.id;
   apps=apps.filter(own);regs=regs.filter(own);cert=cert.filter(own);
   const panel=(title,body,action='')=>'<section class="iu-member-panel"><div class="iu-member-panelhead"><h2>'+esc(title)+'</h2>'+action+'</div>'+body+'</section>';
   const stat=(label,total)=>'<div><span>'+esc(label)+'</span><strong>'+total+'</strong></div>';
   let body=panel('My applications',rows(apps,x=>item(x.programme,x.status+' · '+date(x.created_at)),'No applications submitted.'),button('Explore opportunities','portal'))+
   panel('My registrations',rows(regs,x=>item(events.find(e=>e.id===x.event_id)?.title||'Event registration',date(x.created_at),button('Cancel','cancel-registration',x.event_id)),'No event registrations.'),button('Find events','portal'))+
   panel('My credentials',rows(cert,x=>item(x.title,(x.revoked?'Revoked':'Verification code: '+x.code)+' · '+date(x.issued_at)),'No credentials issued yet.'));
   if(['team','admin'].includes(profile.role)){
    let [tasks,claims]=await Promise.all([A.select('tasks','order=created_at.desc'),A.select('task_claims')]);claims=claims.filter(own);
    body+=panel('Team assignments',rows(tasks,x=>{let c=claims.find(y=>y.task_id===x.id);return item(x.title,x.description+' · '+(c?.status||'Open'),c?(['claimed','returned'].includes(c.status)?button('Submit for review','submit-task',x.id):''):x.open?button('Claim task','claim-task',x.id):'')},'No team assignments at the moment.'));
   }else body+=panel('Team access',note('Team membership needs administrator approval.'));
   content='<div class="iu-member-home">'+accountHeader(false)+'<div class="iu-member-stats">'+stat('Applications',apps.length)+stat('Event registrations',regs.length)+stat('Issued credentials',cert.filter(x=>!x.revoked).length)+'</div><div class="iu-member-grid">'+body+'</div></div>';
  }
 }else if(p===14){
  if(profile?.role==='admin')content=await adminMarkup();
  else if(profile)content='<div class="iu-access-denied">'+accountHeader(false)+section('Access restricted',note('Your account does not have the administrator role. Permissions are enforced by the database.'))+'</div>';
  else content=authMarkup(true);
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
   case 'auth':if(e.submitter?.value==='signup'){if(page===14)throw Error('Use the participant account page to create an account.');if(d.password.length<12)throw Error('Choose a password of at least 12 characters.');if(!await A.signUp(d.email,d.password)){f.reset();status(h,'Check your email to confirm your account, then sign in.');refresh=false;break}}else await A.signIn(d.email,d.password);f.reset();break;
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
   case 'auth-mode':{authMode=key==='signup'?'signup':'signin';let shell=h.querySelector('.iu-auth-shell');if(shell)shell.outerHTML=authMarkup(false);refresh=false;status(h,'');break}
   case 'toggle-password':{const input=h.querySelector('input[name=password]');if(input){const show=input.type==='password';input.type=show?'text':'password';b.textContent=show?'Hide':'Show';b.setAttribute('aria-pressed',String(show))}refresh=false;status(h,'');break}
   case 'logout':await globalLogout();return;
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
 const tabGroups=[
  ['Content',[['announcements','Announcements','≋'],['events','Events','□'],['gallery','Gallery','▧']]],
  ['Community',[['applications','Applications','↗'],['members','Members','◎'],['tasks','Tasks','✓']]],
  ['Recognition',[['results','Results','↗'],['certificates','Certificates','◇']]]
 ];
 const tabNames=Object.fromEntries(tabGroups.flatMap(g=>g[1].map(([k,n])=>[k,n])));
 const nav='<aside class="iu-admin-nav" aria-label="Administration sections"><div class="iu-sidebar-title"><strong>Administration</strong><span>InteractUp workspace</span></div>'+tabGroups.map(([group,tabs])=>'<div class="iu-admin-nav-group"><h3>'+group+'</h3>'+tabs.map(([k,t,icon])=>'<button type="button" data-iu="admin-tab" data-key="'+k+'" aria-pressed="'+(adminTab===k)+'"><span class="iu-nav-symbol" aria-hidden="true">'+icon+'</span><span>'+t+'</span>'+(adminTab===k?'<span class="iu-nav-current" aria-hidden="true">›</span>':'')+'</button>').join('')+'</div>').join('')+'</aside>';
 const profiles=async()=>A.select('profiles','order=created_at.desc');
 const options=members=>members.map(x=>[x.id,x.alias+' · '+x.role]);
 const mapNames=members=>Object.fromEntries(members.map(x=>[x.id,x.alias]));
 const record=(title,detail,tag,actions='')=>'<div class="iu-record"><div class="iu-record-main"><strong>'+esc(title)+'</strong><p>'+esc(detail)+'</p></div><div class="iu-record-right">'+(tag?'<span class="iu-record-tag" data-state="'+esc(String(tag).toLowerCase())+'">'+esc(tag)+'</span>':'')+'<div class="iu-record-actions">'+actions+'</div></div></div>';
 const collection=(name,list,fn,empty='No records yet.')=>'<div class="iu-collection"><div class="iu-collection-head"><h3>'+esc(name)+'</h3><span>'+list.length+'</span></div>'+(list.length?list.map(fn).join(''):'<div class="iu-empty"><span aria-hidden="true">—</span><p>'+esc(empty)+'</p></div>')+'</div>';
 const composer=(title,body)=>'<div class="iu-composer"><h3>'+esc(title)+'</h3>'+body+'</div>';
 let editor='',records='',description='';
 switch(adminTab){
  case 'announcements':{
   description='Create and publish updates for the community.';
   const list=await A.select('announcements','order=created_at.desc');
   editor=composer('New announcement',form('news',field('Title','title','text','maxlength="160" placeholder="Announcement title"')+field('Category','category','text','maxlength="60" placeholder="e.g. News"')+area('Announcement','body',5000)+check('published','Publish now')+submit('Create announcement')));
   records=collection('Announcements',list,x=>record(x.title,x.category+' · '+date(x.created_at),x.published?'Published':'Draft',button(x.published?'Unpublish':'Publish',x.published?'unpublish-news':'publish-news',x.id)),'No announcements yet. Create your first update.');break;
  }
  case 'events':{
   description='Publish events and manage registration.';
   const [list,regs,members]=await Promise.all([A.select('events','order=starts_at.asc'),A.select('registrations','order=created_at.desc'),profiles()]);const names=mapNames(members),events=Object.fromEntries(list.map(x=>[x.id,x.title]));
   editor=composer('New event',form('event',field('Event title','title','text','maxlength="160"')+area('Description','description',5000)+field('Start time (your local timezone)','starts_at','datetime-local')+check('published','Publish now')+check('registration_open','Allow registration')+submit('Create event')));
   records=collection('Events',list,x=>record(x.title,date(x.starts_at)+' · '+(x.registration_open?'Registration open':'Registration closed'),x.published?'Published':'Draft',button(x.published?'Unpublish':'Publish',x.published?'unpublish-event':'publish-event',x.id)+button(x.registration_open?'Close registration':'Open registration',x.registration_open?'close-event':'open-event',x.id)))+collection('Registrations',regs,x=>record(events[x.event_id]||'Event', (names[x.user_id]||'Member')+' · '+date(x.created_at),'Registered'));break;
  }
  case 'applications':{
   description='Review submitted programme applications.';
   const [list,members]=await Promise.all([A.select('applications','order=created_at.desc'),profiles()]);const names=mapNames(members);
   records=collection('Applications',list,x=>record(x.programme,(names[x.user_id]||'Member')+' — '+x.message,x.status,['reviewing','accepted','declined'].filter(v=>v!==x.status).map(v=>button(v[0].toUpperCase()+v.slice(1),'app-review',x.id+'|'+v)).join('')));break;
  }
  case 'members':{
   description='Manage team access and participant roles.';
   records=collection('Members',await profiles(),x=>record(x.alias,'Community account',x.role,x.role==='admin'?'':button(x.role==='team'?'Make participant':'Grant team access','role',x.id+'|'+(x.role==='team'?'participant':'team'))));break;
  }
  case 'tasks':{
   description='Publish assignments and review submitted work.';
   const [list,claims,members]=await Promise.all([A.select('tasks','order=created_at.desc'),A.select('task_claims','status=eq.submitted'),profiles()]);const names=mapNames(members),tasks=Object.fromEntries(list.map(x=>[x.id,x.title]));
   editor=composer('New task',form('task',field('Task title','title','text','maxlength="160"')+area('Description','description',3000)+submit('Publish task')));
   records=collection('Assignments',list,x=>record(x.title,x.description,x.open?'Open':'Closed',button(x.open?'Close':'Reopen',x.open?'task-close':'task-open',x.id)))+collection('Submitted work',claims,x=>record(tasks[x.task_id]||'Task',names[x.user_id]||'Member','Submitted',button('Approve','task-review',x.task_id+'|'+x.user_id+'|approved')+button('Return','task-review',x.task_id+'|'+x.user_id+'|returned')));break;
  }
  case 'results':{
   description='Record verified outcomes and update participant standings.';
   const [events,members,list]=await Promise.all([A.select('events','published=eq.true&starts_at=lte.'+id(new Date().toISOString())),profiles(),A.select('results','order=recorded_at.desc')]);const names=mapNames(members),titles=Object.fromEntries(events.map(x=>[x.id,x.title]));
   editor=composer('Record result',events.length&&members.length?form('result',select('Event','event_id',events.map(x=>[x.id,x.title]))+select('Member','user_id',options(members))+select('Verified outcome','outcome',['win','loss'])+submit('Record / correct result')):note('Create a published past event and participant account first.'));
   records=collection('Results',list,x=>record(titles[x.event_id]||'Event',(names[x.user_id]||'Member')+' · '+date(x.recorded_at),x.outcome));break;
  }
  case 'gallery':{
   description='Upload images you have permission to publish.';
   const list=await A.select('gallery_assets','order=created_at.desc');
   editor=composer('Upload photograph',form('gallery',field('Caption','title','text','maxlength="160"')+'<label>Public image (JPEG, PNG, WebP, max 5 MB)<input type="file" name="photo" accept="image/jpeg,image/png,image/webp" required></label>'+note('Only upload approved public photos.')+submit('Upload and publish')));
   records='<div class="iu-collection"><div class="iu-collection-head"><h3>Gallery photos</h3><span>'+list.length+'</span></div>'+(list.length?'<div class="iu-gallery-records">'+list.map(x=>'<figure><img src="'+esc(A.galleryUrl(x.object_path))+'" alt="'+esc(x.title)+'" loading="lazy"><figcaption>'+esc(x.title)+'</figcaption></figure>').join('')+'</div>':'<div class="iu-empty"><span aria-hidden="true">—</span><p>No uploaded photographs yet.</p></div>')+'</div>';break;
  }
  case 'certificates':{
   description='Issue credentials and revoke invalid certificates.';
   const [members,list]=await Promise.all([profiles(),A.select('certificates','order=issued_at.desc')]);const names=mapNames(members);
   editor=composer('Issue certificate',form('certificate',select('Member','user_id',options(members))+field('Certificate title','title','text','maxlength="160"')+submit('Issue certificate')));
   records=collection('Issued certificates',list,x=>record(x.title,(names[x.user_id]||'Member')+' · '+(x.revoked?'Certificate revoked':'Code: '+x.code),x.revoked?'Revoked':'Valid',x.revoked?'':button('Revoke','revoke-cert',x.id)));break;
  }
 }
 return '<section class="iu-admin-workspace iu-management">'+nav+'<div class="iu-management-main"><div class="iu-management-title"><div><h1>'+esc(tabNames[adminTab]||'Administration')+'</h1><p>'+esc(description)+'</p></div><div class="iu-admin-identity"><span class="iu-admin-avatar" aria-hidden="true">A</span><div><strong>Administrator</strong><small>'+esc(profile?.alias||'Signed in')+'</small></div></div></div><div class="iu-management-columns '+(editor?'':'iu-management-single')+'">'+editor+'<div class="iu-records">'+records+'</div></div></div></section>';
}
window.iuMount=mount;
syncHeader();
})();
