// Speaker Booth: browser-local timer, opt-in audio, optional browser speech service.
const sbTopics=[
 ['Campus life','What would you change about your college campus?',['campus','college','student','class','library','learn','study']],
 ['Campus life','Should college attendance be optional?',['attendance','class','college','student','optional','lecture']],
 ['Campus life','Pitch a new club that your campus needs.',['club','campus','student','member','activity','idea']],
 ['Everyday ideas','Would you give up your phone for a week?',['phone','week','screen','time','communication','technology']],
 ['Everyday ideas','What makes a team worth joining?',['team','member','trust','work','support','collaboration','goal']],
 ['Everyday ideas','What is one small change that could improve your city?',['city','change','people','community','transport','environment']],
 ['Future & careers','What skill should every graduate learn?',['skill','graduate','learn','career','work','communication','technology']],
 ['Future & careers','What could a university learn from a startup?',['university','startup','learn','idea','test','innovation','student']],
 ['Future & careers','Describe a problem you would like technology to solve.',['technology','problem','solve','people','solution','build']]
];
const sbCategories=['Any topic','Campus life','Everyday ideas','Future & careers'];
let sbCategory=0,sbTopic=0,sbSession=null,sbToken=0,sbURL=null,sbElapsed=30,sbSample=false,sbCompleted=false;
const sbWords=t=>t.toLowerCase().match(/[\p{L}’']+/gu)||[];
const sbEscape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sbSampleText='I would improve the college library so students can learn together. Um, a quiet study area would help people focus, and a separate discussion space would encourage group projects. The campus could ask students what they need before making changes. This would make learning more accessible for everyone.';
function sbPage(){
 sbCategory=0;sbTopic=0;sbElapsed=30;sbSample=false;sbCompleted=false;
 return `<article class="sb-page">
 <div class="sb-intro"><div><span class="sb-kicker">Free impromptu speaking practice</span><h1>Your voice.<br><em>Your 30 seconds.</em></h1><p>One unexpected topic, a short burst of speaking, and a chance to reflect. Practise at your own pace, with or without a microphone.</p></div><div class="sb-intro-photo"><img src="photos/fluency.jpg" alt="Illustrative speaker practising in a small group"><span>Build confidence, one session at a time.</span></div></div>
 <div class="sb-studio" id="sb-studio">
  <div class="sb-top"><span class="sb-live" id="sb-state"><i></i>Ready to practise</span><span>30-second speaker booth</span></div>
  <div class="sb-main"><div class="sb-prompt"><span class="sb-kicker">Your impromptu topic</span><h2 id="sb-prompt">${sbTopics[sbTopic][1]}</h2><div class="sb-topic-controls"><label for="sb-category">Topic theme</label><select id="sb-category" onchange="sbSetCategory(this.value)">${sbCategories.map((x,i)=>'<option value="'+i+'">'+x+'</option>').join('')}</select><button id="sb-shuffle" onclick="sbShuffle()">⟳ New topic</button></div></div>
  <div class="sb-clock-area"><div class="sb-ring" id="sb-ring" style="--progress:100%"><div class="sb-ring-in"><div class="sb-time" id="sb-clock" role="timer" aria-label="Time remaining">00:30</div><span>seconds remaining</span></div></div></div></div>
  <label class="sb-transcribe"><input id="sb-transcribe" type="checkbox"> Enable live transcription <span>(your browser may send audio to its speech service)</span></label>
  <div class="sb-buttons"><button id="sb-start" class="cta" onclick="sbStart(true)">Start microphone practice</button><button class="sb-outline" id="sb-timer" onclick="sbStart(false)">Start timer only</button><button class="sb-outline" id="sb-finish" hidden onclick="sbFinish()">Finish early</button><button class="sb-outline" id="sb-cancel" hidden onclick="sbCancel()">Cancel</button></div>
  <div class="sb-wave" aria-hidden="true">${Array.from({length:52},()=>'<i></i>').join('')}</div>
  <div class="sb-status" id="sb-status" role="status">Choose a mode to begin. The timer starts when you are ready.</div>
  <p class="sb-privacy">Microphone and playback are optional. Audio stays in this page unless you opt into your browser's transcription service. Nothing is saved to InteractUp.</p>
 </div>
 <section class="sb-review" id="sb-review"><div class="sb-review-head"><div><span class="sb-kicker">Session review</span><h2>Hear it. <em>Improve it.</em></h2></div><button class="sb-text" onclick="sbLoadSample()">Explore an example report</button></div>
 <div class="sb-review-grid"><div class="sb-transcript"><div class="sb-panel-head"><h3>Practice transcript</h3><span id="sb-wordcount">0 words</span></div><p>Live transcription appears here if enabled and supported. Otherwise type or paste your spoken words.</p><div id="sb-playback" hidden><label for="sb-audio">Listen to your recording</label><audio id="sb-audio" controls preload="metadata"></audio></div>
 <textarea id="sb-words" maxlength="4000" aria-label="Speech transcript" placeholder="Your spoken words or practice transcript…" oninput="sbCount()"></textarea>
 <div class="sb-duration-row"><label for="sb-duration">Speech duration (seconds)</label><input id="sb-duration" type="number" min="1" max="30" value="30" oninput="sbCount()"></div>
 <div class="sb-review-actions"><button class="cta" id="sb-review-btn" onclick="sbAnalyze(true)">Review my speech</button><button class="sb-text" onclick="sbTryAgain()">Try again</button></div><p class="sb-small">You can correct the transcript and duration to get more useful feedback.</p></div>
 <div class="sb-report" id="sb-report" aria-live="polite">${sbEmptyReport()}</div></div>
 </section>
 <div class="sb-coaching"><img src="photos/core-community.jpg" alt="Illustrative student delivering a presentation"><div><span class="sb-kicker">Keep practising</span><h2>From practice <em>to the stage.</em></h2><p>Try weekly fluency coaching, impromptu debates, turncoat rounds, storytelling, mock press and supportive peer circles.</p><div class="sb-coach-links">${out(2,'Join fluency coaching')}${link("https://chat.whatsapp.com/DP8whg5bU2RAB50nalQCEU?mode=ac_t","Practice group on WhatsApp")}</div></div></div>
 <section class="sb-faq"><h2>Public speaking FAQs</h2>${[
 ['Can I practise online for free?','Yes. Use the 30-second booth for free, and explore weekly fluency sessions, debates and impromptu challenges.'],
 ['Can I join from outside India?','Students and professionals can explore online speaking cohorts and monthly international meetings across time zones.'],
 ['How can I practise stage confidence?','Start with a small, supportive peer circle. Try storytelling, theatre, one-minute speaking or mock press formats as you feel comfortable.'],
 ['Can universities or companies collaborate?','Universities can explore campus chapters and immersion programmes. Companies can discuss research, audits and case competitions.']
 ].map(([q,a],i)=>`<details id="detail${i}"><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>
 </article>`;
}
function sbEmptyReport(){return '<div class="sb-report-head"><h3>Your speaking report</h3><span>Not yet evaluated</span></div><div class="sb-metrics">'+[['Fluency indicator','—'],['Topic relevance check','—'],['Pace (WPM)','—'],['Possible fillers','—']].map(([a,b])=>'<div><span>'+a+'</span><strong>'+b+'</strong></div>').join('')+'</div><div class="sb-report-empty"><p>Finish a session and add your transcript to see the estimated pace, possible filler words and topic keywords.</p><p>Feedback is for practice, not a judgement of your confidence or speaking ability.</p></div>';}
function sbStatus(state,msg){if($('#sb-state')){$('#sb-state').innerHTML='<i></i>'+sbEscape(state);$('#sb-status').textContent=msg;}}
function sbClock(n){if(!$('#sb-clock'))return;$('#sb-clock').textContent='00:'+String(n).padStart(2,'0');$('#sb-ring').style.setProperty('--progress',(n/30*100)+'%');}
function sbButtons(active,pending=false){['sb-start','sb-timer','sb-shuffle','sb-category','sb-transcribe','sb-review-btn'].forEach(id=>{$('#'+id).disabled=active;});$('#sb-finish').hidden=!active||pending;$('#sb-cancel').hidden=!active;$('#sb-studio').classList.toggle('sb-active',active&&!pending);}
function sbSelectTopic(i){if(sbSession)return;sbTopic=i;$('#sb-prompt').textContent=sbTopics[i][1];}
function sbSetCategory(v){if(sbSession)return;sbCategory=Number(v);sbShuffle();}
function sbShuffle(){if(sbSession)return;let ids=sbTopics.map((_,i)=>i).filter(i=>!sbCategory||sbTopics[i][0]===sbCategories[sbCategory]);let choices=ids.filter(i=>i!==sbTopic);sbReset(false);sbSelectTopic(choices[Math.floor(Math.random()*choices.length)]??ids[0]);}
function sbClearAudio(){let a=$('#sb-audio');if(a){a.pause();a.removeAttribute('src');a.load();$('#sb-playback').hidden=true;}if(sbURL){URL.revokeObjectURL(sbURL);sbURL=null;}}
function sbReset(clearTopic=false){
 sbToken++;sbClearAudio();sbElapsed=30;sbSample=false;sbCompleted=false;
 if(!$('#sb-studio'))return;
 $('#sb-words').value='';$('#sb-duration').value=30;$('#sb-report').innerHTML=sbEmptyReport();sbClock(30);sbCount();sbButtons(false);sbStatus('Ready to practise','Choose a mode to begin. The timer starts when you are ready.');document.querySelectorAll('.sb-wave i').forEach(x=>x.style.height='3px');
 if(clearTopic)sbSelectTopic(0);
}
async function sbStart(useMic){
 if(sbSession)return;sbReset();const token=sbToken,q={token,start:0,chunks:[],mode:useMic?'mic':'timer',timer:null,stream:null,ctx:null,recorder:null,recognizer:null,finished:false,keep:false};sbSession=q;sbButtons(true,true);
 let message='Timer only. Speak aloud, then enter your spoken words below.';
 if(useMic){
  sbStatus('Requesting access','Waiting for microphone permission. You can cancel or use timer-only mode instead.');
  try{
   if(!navigator.mediaDevices?.getUserMedia)throw Error('Microphone unavailable');
   const stream=await navigator.mediaDevices.getUserMedia({audio:true});
   if(sbSession!==q){stream.getTracks().forEach(t=>t.stop());return;}
   q.stream=stream;message='Microphone active. Your audio is local to this page.';
   try{const AC=window.AudioContext||window.webkitAudioContext;q.ctx=new AC();q.an=q.ctx.createAnalyser();q.an.fftSize=256;q.buf=new Uint8Array(q.an.frequencyBinCount);q.ctx.createMediaStreamSource(stream).connect(q.an);q.ctx.resume().catch(()=>{});}catch{}
   try{q.recorder=new MediaRecorder(stream);q.recorder.ondataavailable=e=>{if(e.data.size)q.chunks.push(e.data)};q.recorder.onstop=()=>{if(q.keep&&q.token===sbToken&&$('#sb-audio')&&q.chunks.length){sbClearAudio();sbURL=URL.createObjectURL(new Blob(q.chunks,{type:q.recorder.mimeType||q.chunks[0].type}));$('#sb-audio').src=sbURL;$('#sb-playback').hidden=false;}};q.recorder.start();}catch{}
   if($('#sb-transcribe').checked){
    const R=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(R){try{q.recognizer=new R();q.recognizer.lang='en-IN';q.recognizer.continuous=true;q.recognizer.interimResults=true;q.recognizer.onresult=e=>{if(q.token!==sbToken||!$('#sb-words')||!q.keep&&q.finished)return;$('#sb-words').value=Array.from(e.results,r=>r[0].transcript).join(' ');sbCount();if(q.finished&&q.keep)sbAnalyze(false);};q.recognizer.onerror=()=>{if(sbSession===q)sbStatus('Microphone active','Live transcription unavailable; keep speaking, then enter your words manually.');};q.recognizer.start();message='Speak now. Live transcription uses the browser speech service.';}catch{message='Live transcription unavailable. Add a transcript afterwards.';}}
    else message='This browser does not support live transcription. Enter your words after speaking.';
   }
  }catch{if(sbSession!==q)return;q.mode='timer';message='Microphone unavailable. Timer-only practice has started.';}
 }
 if(sbSession!==q)return;q.start=performance.now();sbButtons(true);sbStatus(q.mode==='mic'?'Microphone active':'Timer running',message);
 q.timer=setInterval(()=>{if(sbSession!==q)return;let n=Math.max(0,30-Math.floor((performance.now()-q.start)/1000));sbClock(n);if(q.an&&!matchMedia('(prefers-reduced-motion: reduce)').matches){q.an.getByteFrequencyData(q.buf);document.querySelectorAll('.sb-wave i').forEach((x,i)=>x.style.height=(3+q.buf[Math.min(q.buf.length-1,Math.floor(i*q.buf.length/52))]*.17)+'px');}if(n===0)sbFinish();},80);
}
function sbStop(q,keep){
 if(!q)return;q.finished=true;q.keep=keep;clearInterval(q.timer);
 try{if(q.recorder&&q.recorder.state!=='inactive')q.recorder.stop();}catch{}
 try{if(q.recognizer){keep?q.recognizer.stop():q.recognizer.abort();}}catch{}
 q.stream?.getTracks().forEach(t=>t.stop());q.ctx?.close().catch(()=>{});
}
function sbFinish(){
 const q=sbSession;if(!q||!q.start)return;sbElapsed=Math.max(1,Math.min(30,Math.round((performance.now()-q.start)/1000)));sbSession=null;sbCompleted=true;sbStop(q,true);
 $('#sb-duration').value=sbElapsed;sbClock(Math.max(0,30-sbElapsed));sbButtons(false);document.querySelectorAll('.sb-wave i').forEach(x=>x.style.height='3px');sbStatus('Session complete','Great work. Listen to your recording if available, and review the transcript below.');sbAnalyze(false);
}
function sbCancel(){if(sbSession){const q=sbSession;sbSession=null;sbStop(q,false);}sbReset();sbStatus('Session cancelled','Your audio and transcript were discarded. Choose a mode to try again.');}
function sbCleanup(){sbToken++;if(sbSession){const q=sbSession;sbSession=null;sbStop(q,false);}sbClearAudio();}
function sbCount(){if(!$('#sb-words'))return;let n=sbWords($('#sb-words').value).length;$('#sb-wordcount').textContent=n+' '+(n===1?'word':'words');}
function sbAnalyze(scroll){
 if(sbSession)return;
 const words=sbWords($('#sb-words').value),raw=Number($('#sb-duration').value),duration=Number.isFinite(raw)?Math.max(1,Math.min(30,Math.round(raw))):30;
 $('#sb-duration').value=duration;sbElapsed=duration;sbCount();
 if(!words.length){$('#sb-report').innerHTML=sbEmptyReport();if(scroll){$('#sb-words').focus();$('#sb-report .sb-report-empty').innerHTML='<p>Add a transcript to calculate your practice metrics.</p>';}return;}
 const fillers=words.filter(w=>['um','uh','umm','erm','er','ah','like','basically'].includes(w));
 const pace=Math.round(words.length*60/duration),fill=fillers.length,rate=fill/words.length;
 // Transparent practice proxy; deliberately not a confidence score or semantic judgement.
 const fluency=Math.round(Math.max(0,Math.min(100,100-rate*180-Math.max(0,85-pace)*.3-Math.max(0,pace-190)*.3)));
 const keys=sbTopics[sbTopic][2],matches=keys.filter(k=>words.some(w=>w===k||w===k+'s'||w===k+'ing'||w===k+'ed')),topic=Math.round(matches.length/keys.length*100);
 const pacing=pace<85?'Try expanding one thought with a concrete example.':pace>190?'Try a slower delivery and a short pause between ideas.':'Your estimated pace is within a common practice range. Try keeping your pauses natural.';
 const fillTip=fill?'Look at the possible filler words in context. Some, especially “like”, can be ordinary words. Try replacing unnecessary fillers with a short pause.':'No listed filler words were found. Listen for pauses or hesitations that text cannot capture.';
 const summary='My InteractUp 30-second speaking practice: '+pace+' estimated WPM, '+fill+' possible fillers. Practising one topic at a time!';
 $('#sb-report').innerHTML=`<div class="sb-report-head"><h3>Your speaking report</h3><span>${sbSample?'Example report':'Practice estimate'}</span></div><div class="sb-metrics">
 <div><span>Fluency indicator</span><strong>${fluency}<small>/100</small></strong><progress value="${fluency}" max="100"></progress></div>
 <div><span>Topic keyword coverage</span><strong>${topic}<small>%</small></strong><progress value="${topic}" max="100"></progress></div>
 <div><span>Pace (WPM)</span><strong>${pace}</strong><small>${words.length} words · ${duration}s</small></div>
 <div><span>Possible fillers</span><strong>${fill}</strong><small>${fill?sbEscape([...new Set(fillers)].join(', ')):'None detected'}</small></div>
 </div><div class="sb-insights"><h4>What to practise next</h4><p>${pacing}</p><p>${fillTip}</p><p><strong>Topic check:</strong> ${matches.length?('Matched '+sbEscape(matches.join(', '))+'.'):'No expected keywords matched.'} Did you actually answer the question? Keyword counts cannot assess meaning.</p><details><summary>How are these estimates calculated?</summary><p>Pace = words ÷ seconds × 60. The fluency indicator starts at 100 and subtracts penalties for the listed filler-word rate and pace outside 85–190 WPM. Topic coverage is the share of listed prompt keywords detected. These simple text-based estimates are not validated performance or confidence scores.</p></details></div><div class="sb-self"><label for="sb-reflect">How did that session feel?</label><select id="sb-reflect"><option>Choose a reflection</option><option>I'm getting started</option><option>More comfortable than before</option><option>Ready for another topic</option></select></div><div class="sb-share">${sbSample?'':link('https://wa.me/?text='+encodeURIComponent(summary),'Share summary on WhatsApp')}<button class="sb-text" onclick="sbTryAgain()">Practise another topic</button></div>`;
 if(scroll)$('#sb-report').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});
}
function sbLoadSample(){if(sbSession)return;sbReset();sbSample=true;sbCategory=0;$('#sb-category').value=0;sbSelectTopic(0);$('#sb-words').value=sbSampleText;$('#sb-duration').value=30;sbAnalyze(true);sbStatus('Example report','Example transcript loaded. No microphone is active.');}
function sbTryAgain(){if(sbSession)return;sbShuffle();$('#sb-studio').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});}
