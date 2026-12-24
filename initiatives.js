// Initiatives: a browsable directory with local shortlisting, not a second homepage.
const initCategories = [
  ['All initiatives', []],
  ['Soft skills & stage', [0,2,5,6]],
  ['Hard skills & careers', [1,3,7]],
  ['Execution & startups', [4,8,9]],
  ['Wellness & global', [10,11,12]]
];
const initData = [
  ['Core Student Community','Mock interviews & competitions','Build confidence alongside peers from every academic discipline. Practise interview questions, share knowledge and take part in national speaking competitions.','Mock interviews|Public speaking contests|Peer learning',0,'Join the student community',null],
  ['InteractUp Professionals','Networking & career moves','Meet working professionals and leaders from different industries. Exchange insights, referrals and career opportunities, and build a network that supports career transitions.','Cross-industry meetups|Career connections|Knowledge sharing',7,'Find a professional meetup',null],
  ['Fluency & Weekend Sessions','Soft & interpersonal skills','Develop speaking confidence through weekly certified fluency sessions, impromptu debates and small-group interpersonal exercises. The original programme is free.','Weekly fluency batches|Impromptu speaking|Debates & confidence',2,'Apply for fluency sessions',4],
  ['Mind Nutrients','Valuations, AI & strategy','Small, invitation-only peer sessions for exploring modern frameworks. Participants research a subject independently, then teach it to their cohort. Topics range from AI tools to business strategy and financial valuation as an academic subject.','AI literacy|Peer teaching|Business strategy',4,'Request an invitation',11],
  ['Live Projects','Audits, research & corporate','Move from classroom learning to structured industry work. Explore multi-city assignments across stock, fixed-asset and mystery audits, market research and corporate collaborations.','Field assignments|Research & reporting|Corporate projects',null,'Explore live projects',2],
  ['InspireTalk (Leadership)','Leaders & founders','Hear industry leaders, senior executives and founders explain what they have learned from building teams, making decisions and growing their careers.','Leadership insights|Career conversations|Speaker sessions',0,'Explore community updates',5],
  ['Theatre Group','Stage acting & expression','Develop expression and vocal presence through stage acting, storytelling and collaborative scriptwriting. Work with peers to rehearse, create and perform.','Acting & storytelling|Scriptwriting|Vocal projection',6,'Apply to the theatre group',null],
  ['LinkedIn Personal Branding','Profile & audience growth','Improve how you present your professional work through profile optimisation, organic audience growth, CV reviews and collaborative visibility. The existing programme lists paid lifetime access; ask the organisers for current terms.','Profile building|CV review|Professional communication',3,'View programme information',null],
  ['Blueprint Syndicate','Build & test new ideas','Work with other builders to design business models, develop prototypes and test concepts with practical feedback. Learn through collaboration and iteration.','Idea development|Prototyping|Business model testing',5,'Submit your idea',10],
  ['Start-Up Group','Funding expos & summits','Find a founder community focused on startup exposure, pitch forums, business meetups and ecosystem learning. Present early ideas and connect with complementary skills.','Founder networking|Pitch practice|Startup events',5,'Explore Startup Launchpad',10],
  ['Connect Circle','Friendships & wellbeing','Join supportive peer conversations about campus, work and everyday challenges. Small-group activities help participants connect and build a sense of belonging.','Group conversations|Peer support|Social connection',1,'Explore Connect Circle',8],
  ['InteractUp Social','Schools & community care','Take part in community welfare initiatives and contribute to education support, volunteering and grassroots civic projects with local communities.','Volunteering|School outreach|Civic participation',0,'Ask about volunteering',null],
  ['InteractUp International','Global delegates & summits','Meet people across countries through monthly international youth conferences, global dialogue, summits and educational exchanges.','Global youth dialogue|Monthly meetings|Cross-cultural learning',0,'Explore international opportunities',null]
];
let initCategory=0, initQuery='', initSelected=0, initSavedOnly=false, initSaved=[];
try { initSaved=JSON.parse(localStorage.getItem('iuInitiativeShortlist')||'[]').filter(i=>Number.isInteger(i)&&i>=0&&i<13); } catch {}
const initEsc = x => String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function initMatches() {
  return initData.map((_,i)=>i).filter(i=>(!initCategory||initCategories[initCategory][1].includes(i))&&(!initSavedOnly||initSaved.includes(i))&&(!initQuery||initData[i].slice(0,4).join(' ').toLowerCase().includes(initQuery.trim().toLowerCase())));
}
function initHeroPhoto(i,c) {
  return '<button class="in-photo '+c+'" onclick="initJump('+i+')" aria-label="Explore '+initEsc(initData[i][0])+'">'+pic(i)+'<span>'+initData[i][0]+'</span></button>';
}
function initPage() {
  initCategory=0;initQuery='';initSavedOnly=false;initSelected=0;
  return `<article class="init-page">
   <div class="in-hero"><div class="in-hero-copy">
    <span class="in-kicker">The InteractUp ecosystem</span><h1>Find what<br>moves <em>you.</em></h1>
    <p>Thirteen communities. One place to learn, speak, build, collaborate and meet people from different walks of life.</p>
    <button class="cta" onclick="initScroll()">Explore all initiatives</button>
    <button class="in-text" onclick="go(8)">Find my circle</button>
   </div><div class="in-hero-photos">${initHeroPhoto(2,'in-photo-main')}${initHeroPhoto(8,'in-photo-top')}${initHeroPhoto(12,'in-photo-bottom')}</div></div>
   <div class="in-pathways"><span class="in-kicker">Explore by interest</span><div class="in-pathgrid">${[[1,'Find your voice','Speaking, theatre & leadership',6],[2,'Grow your skills','Careers, learning & branding',3],[3,'Build something','Projects, ideas & startups',4],[4,'Find connection','Community, volunteering & global',10]].map(([c,t,d,p])=>`<button onclick="initPath(${c})"><div class="in-path-photo">${pic(p)}</div><div><strong>${t}</strong><span>${d}</span></div></button>`).join('')}</div></div>
   <section id="in-directory" class="in-directory"><div class="in-heading"><div><span class="in-kicker">Programme directory</span><h2>Discover your <em>next step.</em></h2></div><p>Explore by interest, search for a skill, or save the programmes you want to revisit.</p></div>
   <div id="in-tabs" class="in-tabs" aria-label="Filter initiatives">${initTabs()}</div>
   <div class="in-tools"><label class="in-search"><span aria-hidden="true">⌕</span><input type="search" id="in-search" placeholder="Search skills, programmes…" aria-label="Search initiatives" oninput="initSearch(this.value)"></label><button id="in-saved" class="in-save-filter" aria-pressed="false" onclick="initOnlySaved()">♡ Shortlist <span>${initSaved.length}</span></button></div>
   <p id="in-count" class="in-count" aria-live="polite">13 initiatives</p>
   <div class="in-explorer"><div id="in-list" class="in-list">${initRows()}</div><div id="in-detail" class="in-detail">${initDetail()}</div></div>
   </section>
   <div class="in-close"><div>${pic(0)}</div><div><h2>Not sure where <em>to begin?</em></h2><p>Find a community that fits your interests, goals and availability, or speak to the InteractUp team about opportunities.</p><div class="in-close-links"><button class="cta" onclick="go(8)">Find your circle</button><button onclick="go(12)">Applications & contact</button></div></div></div>
  </article>`;
}
function initTabs() {
  return initCategories.map(([name,ids],i)=>`<button aria-pressed="${i===initCategory}" onclick="initFilter(${i})">${name} <span>${i?ids.length:13}</span></button>`).join('');
}
function initRows() {
 const ids=initMatches();
 if(!ids.length)return '<div class="in-empty"><h3>No matching initiatives</h3><p>Try a different search or clear your filters.</p><button class="in-text" onclick="initReset()">Clear filters</button></div>';
 return ids.map(i=>`<button id="detail${i}" class="in-row" aria-pressed="${i===initSelected}" onclick="initSelect(${i},true)">${pic(i)}<span><strong>${initData[i][0]}</strong><small>${initData[i][1]}</small></span><span class="in-indicator" aria-hidden="true">${i===initSelected?'●':'›'}</span></button>`).join('');
}
function initDetail(){
 let i=initSelected; if(i===-1)return '<div class="in-empty-detail"><p>Select an initiative to see its details.</p></div>';
 const [title,tag,desc,skills,form,cta,route]=initData[i], saved=initSaved.includes(i);
 let action;
 if(i===4||i===9) action=local(route,cta);
 else if(i===11)action=contact('InteractUp Social volunteering',cta);
 else if(i===5)action=local(5,cta);
 else if(i===7)action=out(form,cta);
 else if(i===12)action=contact('InteractUp International',cta);
 else if(i===10)action=out(form,'View Connect Circle application');
 else action=out(form,cta);
 const cat=initCategories.find((c,j)=>j&&c[1].includes(i))[0];
 return `<div class="in-feature"><div class="in-feature-image">${pic(i)}<span>${cat}</span></div>
    <div class="in-feature-body"><div class="in-feature-top"><span class="in-kicker">${tag}</span><button class="in-bookmark" id="in-bookmark" aria-pressed="${saved}" onclick="initToggleSaved(${i})">${saved?'♥ Saved':'♡ Save'}</button></div>
    <h3>${title}</h3><p>${desc}</p><ul class="in-skills">${skills.split('|').map(x=>'<li>'+x+'</li>').join('')}</ul>
    <div class="in-feature-actions">${action}${route!==null&&i!==4&&i!==5&&i!==9?navlink(route,'Explore related page'):''}</div>
    <button class="in-back" onclick="document.getElementById('in-list').scrollIntoView({block:'start',behavior:'smooth'})">Back to the initiative list</button>
    </div></div>`;
}
function initRefresh() {
 const ids=initMatches();if(!ids.includes(initSelected))initSelected=ids[0]??-1;
 $('#in-tabs').innerHTML=initTabs();
 $('#in-count').textContent=ids.length+' '+(ids.length===1?'initiative':'initiatives')+(initSavedOnly?' in your shortlist':'');
 $('#in-list').innerHTML=initRows();$('#in-detail').innerHTML=initDetail();
 let b=$('#in-saved');b.innerHTML=(initSavedOnly?'♥':'♡')+' Shortlist <span>'+initSaved.length+'</span>';b.setAttribute('aria-pressed',String(initSavedOnly));
}
function initSearch(q){initQuery=q;initRefresh();}
function initFilter(c){initCategory=c;initRefresh(); $('#in-tabs').querySelectorAll('button')[c]?.focus({preventScroll:true});}
function initScroll(){document.getElementById('in-directory').scrollIntoView({behavior:'smooth',block:'start'});}
function initPath(c){initCategory=c;initQuery='';initSavedOnly=false;$('#in-search').value='';initRefresh();initScroll();}
function initJump(i){initCategory=0;initQuery='';initSavedOnly=false;$('#in-search').value='';initSelected=i;initRefresh();initScroll();}
function initSelect(i,move=false){initSelected=i;initRefresh(); if(move&&matchMedia('(max-width:760px)').matches)$('#in-detail').scrollIntoView({behavior:'smooth',block:'start'});else $('#detail'+i)?.focus({preventScroll:true});}
function initToggleSaved(i){initSaved=initSaved.includes(i)?initSaved.filter(x=>x!==i):[...initSaved,i];try{localStorage.setItem('iuInitiativeShortlist',JSON.stringify(initSaved));}catch{}initRefresh();$('#in-bookmark')?.focus({preventScroll:true});}
function initOnlySaved(){initSavedOnly=!initSavedOnly;initRefresh();$('#in-saved').focus({preventScroll:true});}
function initReset(){initQuery='';initCategory=0;initSavedOnly=false;$('#in-search').value='';initRefresh();$('#in-search').focus();}
