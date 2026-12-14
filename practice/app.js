function mountTrainer(payload){

'use strict';
const {bank,modes,scripts,profile}=payload;
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const svg={
 graph:'M4 20v-6m7 6V4m7 16V9',x:'M6 6l12 12M18 6L6 18',sliders:'M4 7h3m4 0h9M4 17h9m4 0h3 M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 speaker:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q7 7 0 14',bulb:'M9 17c0-3-4-4-4-8a7 7 0 0 1 14 0c0 4-4 5-4 8ZM10 21h4',pause:'M9 6v12m6 0V6M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
 mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 10v1a7 7 0 0 0 14 0v-1M12 18v4M9 22h6',pencil:'M4 16 17 3l4 4L8 20l-5 1ZM15 5l4 4',spark:'M10 4q0 9-8 9 8 0 8 9 0-9 8-9-8 0-8-9ZM19 2v6m-3-3h6',
 check:'M4 12l5 5L20 6',plus:'M5 12h14M12 5v14',stop:'M6 6h12v12H6z',lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3',copy:'M9 9h11v12H9zM5 15H3V3h11v2',play:'M6 4l13 8L6 20z',close:'M6 6l12 12M18 6L6 18',screen:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',file:'M5 3h9l5 5v13H5zM14 3v6h5M9 13h6m-6 4h6',
};
function icons(){all('i[data-i]').forEach(i=>{i.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+svg[i.dataset.i]+'"/></svg>'})}
const ic=n=>'<i data-i="'+n+'"></i>',esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const root=$('#main'), dlg=$('#modal'), box=$('.mBody'), get=q=>bank[q];
let screen='practice',selected=0,questions=modes[0].ids.slice(),pos=0,answers={},done=[],reviews=new Set(),details={},job='',pauseLoop,toastLoop,readout=null,dialogExit=null,ended=false,voice=null,consented=false;
let live={raw:'',id:0,permitted:false}, videoURL='',selectedScript=0;
function tip(s){clearTimeout(toastLoop);$('#toast').textContent=s;toastLoop=setTimeout(()=>$('#toast').textContent='',4700)}
function msg(s){if($('#notice'))$('#notice').textContent=s;else tip(s)}
function openDialog(t,b,cb=null){
 if(dlg.open)shut();stopMic();stopTalk();dialogExit=cb;box.innerHTML='<div class="row"><h2 id="modalName">'+t+'</h2><button class="round" data-act="close" aria-label="Закрыть">'+ic('x')+'</button></div>'+b;icons();dlg.showModal()
}
function shut(){if(!dlg.open)return;clearInterval(pauseLoop);dlg.close();box.innerHTML='';const f=dialogExit;dialogExit=null;if(f)f()}
dlg.oncancel=e=>{e.preventDefault();shut()};
const current=()=>get(questions[pos]);
const stateKey='pix-interview.stats-1';
let storageOK=true;let stats;
function resetStats(){return {total:0,counts:bank.map(()=>0),rounds:0}}
try{stats=JSON.parse(localStorage.getItem(stateKey));if(!stats||stats.counts?.length!==bank.length)stats=resetStats()}catch{storageOK=false;stats=resetStats()}
function save(){try{localStorage.setItem(stateKey,JSON.stringify(stats))}catch{storageOK=false}}
function report(){
 const gaps=bank.filter(x=>!stats.counts[x.id]);openDialog('Мой прогресс','<div class="ask"><b>'+stats.total+'</b> ответов с разбором<br><b>'+stats.counts.filter(Boolean).length+' из '+bank.length+'</b> тем опробовано<br><b>'+stats.rounds+'</b> завершённых тренировок</div><p>'+(gaps.length?'Попробуй ещё ⸱ '+gaps.slice(0,3).map(x=>x.name).join(', '):'Ты попробовала все темы. Выбери одну и попробуй ответить без опор.')+'</p><p class="sub">'+(storageOK?'Здесь сохраняются счётчики, а тексты ответов исчезают после перезагрузки.':'Хранилище браузера недоступно. Прогресс виден до закрытия страницы.')+'</p><button class="outline" data-act="reset">Сбросить счётчики</button>')}
$('#history').onclick=report;
function bot(){return $('#bot').innerHTML.replace('<div class="soundlines"></div>','<div class="soundlines">'+Array.from({length:73},(_,j)=>'<span style="--v:'+(7+Math.pow(Math.cos(j*.194),2)*(19+43*Math.pow(Math.sin(j*.72),2)))+'px;--d:-'+(j%8)*.16+'s"></span>').join('')+'</div>')}
function pageTop(title,desc,action=''){return '<div class="top row"><div><h1>'+title+'</h1><p class="sub">'+desc+'</p></div>'+action+'</div>'}
function anchorList(q){return '<ol class="anchors">'+q.h.map(h=>'<li>'+h+'</li>').join('')+'</ol>'}
function act(a,t,k='outline',icon=''){return '<button class="'+k+'" data-act="'+a+'">'+(icon?ic(icon):'')+t+'</button>'}
function speakBtn(){return '<button class="round" data-act="speak" title="Озвучить вопрос" aria-label="Озвучить вопрос">'+ic('speaker')+'</button>'}
function inputArea(id,placeholder,value,caption){return '<div class="answer"><textarea aria-label="'+caption+'" id="'+id+'" maxlength="5000" placeholder="'+placeholder+'">'+esc(value)+'</textarea>'+act('dictate',id==='spoken'?'Продиктовать':'Микрофон','soft mic','mic')+'<span class="counter"></span></div><div id="notice" role="status"></div>'}
function paint(){
 stopTalk();stopMic();all('nav button').forEach(b=>b.dataset.mode===screen?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 if(screen==='practice'){if(ended)summary();else practice()}
 if(screen==='live')meeting();
 if(screen==='intro')intro();
 icons()
}
function switchTo(next){if(screen==='live')live.permitted=false;screen=next;paint();scrollTo(0,0)}
all('nav button').forEach(b=>b.onclick=()=>switchTo(b.dataset.mode));
const getMode=()=>modes[selected]?.n||'По вакансии';
function practice(){
 const q=current(),last=pos===questions.length-1;
 root.innerHTML=pageTop('Репетиция интервью',profile.welcome,act('settings',getMode(),'ghost','sliders'))+
 '<div class="grid"><section class="stage card"><div class="scene"><div class="scenetop row"><span class="tag">'+(modes[selected]?.short||'По вакансии')+'</span>'+speakBtn()+'</div>'+bot()+'</div><div class="qbody"><div class="row"><span class="label">Вопрос '+(pos+1)+' из '+questions.length+'</span><div class="pips" aria-hidden="true">'+questions.map((v,i)=>'<span class="'+(pos===i?'now':i<pos?'done':'')+'"></span>').join('')+'</div></div><h2>'+q.q+'</h2><div class="actions">'+act('hint','Подсказка','soft','bulb')+act('pause','Пауза 10 с','pause','pause')+'</div><div id="hint" hidden class="msg"><b>Три опоры для ответа</b>'+anchorList(q)+'</div></div></section>'+
 '<section class="coach card"><div class="row"><h2 class="heading">'+ic('pencil')+'Твой ответ</h2>'+act('sample','Пример ответа','link')+'</div><p class="sub">Скажи вслух или напиши пару предложений. Для начала этого достаточно.</p>'+inputArea('spoken','Можно начать с «В моей работе…»',answers[q.id]||'','Твой ответ')+'<div class="review" aria-live="polite"></div><div class="actions">'+act('review','Разобрать ответ','primary full','spark')+'</div><div class="divider"></div><div class="row">'+act('back','Назад','pause')+act('next',last?'Завершить тренировку':'Следующий вопрос','finish')+'</div></section></div>'+
 '<div class="row foot"><div class="welcome">'+ic('lock')+'<small>Тренировка только для тебя. Микрофон включаешь ты.</small></div>'+act('guide','Как это работает','link')+'</div>';
 $('[data-act=back]').disabled=pos===0;
 $('#spoken').oninput=e=>{answers[q.id]=e.target.value;reviews.delete(q.id);$('.review').innerHTML='';$('#notice').textContent='';counter()};
 counter();if(reviews.has(q.id))renderReview()
}
function counter(){const v=$('.answer textarea').value.trim();$('.counter').textContent=v?(v.split(/\s+/).length+' сл.'):''}
function norm(s){return s.toLowerCase().replace(/ё/g,'е').replace(/([aа])\s*[\/-]\s*[bбв]/g,' ab ').replace(/[^a-zа-я0-9]+/g,' ').trim()}
function marks(q,a){
 const words=norm(a).split(' ');return q.k.map(g=>g.split(' ').some(k=>words.some(w=>k.length<=2?w===k:w.startsWith(k))))}
function coachTip(q,s){
 const v=norm(s);
 if(new RegExp(profile.tense).test(v))return profile.past;
 if(q.id===5&&/distinct|дистинкт/.test(v)&&!/ключ|причин|повтор/.test(v))return 'Перед DISTINCT стоит проверить, какой ключ повторяется и почему. Два разных чека могут совпадать по сумме.';
 if(q.id===12&&/значим|p value/.test(v)&&!/затрат|прибы|стоим|марж/.test(v))return 'После статистики добавь расчёт, окупают ли дополнительные покупки затраты на рассылку.';
 if(q.id===14&&!/полн|окн|конц|достаточ/.test(v))return 'Уточни, все ли клиенты успели прожить 30 дней до конца выгрузки.';
 if([0,1].includes(q.id)&&!/(минут|сократ|эконом)/.test(v)&&!v.includes(profile.minutes))return profile.benefit;
 if(s.split(/\s+/).length>110)return 'Попробуй сократить рассказ до трёх предложений. Оставь задачу, своё действие и эффект.';
 return '';
}
function renderReview(){
 const q=current(),ans=answers[q.id],matches=marks(q,ans),gap=matches.indexOf(false);
 const extra=coachTip(q,ans);
 $('.review').innerHTML=(extra?'<p class="example" style="margin-bottom:10px">'+extra+'</p>':'')+'<div class="msg"><b>Проверка по ключевым словам</b>'+q.h.map((h,i)=>'<div class="check '+(matches[i]?'ok':'miss')+'">'+ic(matches[i]?'check':'plus')+h+'</div>').join('')+
 '<p class="sub">'+(gap<0?'Нашлись слова для всех трёх опор.':'Если это подходит к твоему опыту, добавь деталь про «'+q.h[gap]+'».')+' Смысл и точность цифр проверь по примеру.</p></div>'+
 '<div class="example" style="margin-top:12px"><b>Уточнение интервьюера</b><p style="margin-top:6px">'+q.f+'</p><textarea id="clarify" rows="2" placeholder="Ответ на уточнение" aria-label="Ответ на уточнение" style="margin-top:10px">'+esc(details[q.id]||'')+'</textarea></div>'+act('copy','Скопировать ответ','link','copy');
 $('#clarify').oninput=e=>details[q.id]=e.target.value;icons()
}
function review(){
 stopMic();stopTalk();const q=current(),s=$('#spoken').value.trim();if(s.length<4){msg('Начни хотя бы с одной короткой фразы. Можно открыть подсказку.');$('#spoken').focus();return}
 answers[q.id]=s;reviews.add(q.id);if(!done.includes(q.id)){done.push(q.id);stats.total++;stats.counts[q.id]++;save()}
 renderReview();$('.review').scrollIntoView({block:'nearest'})
}
function example(){
 const q=current();openDialog('Пример ответа','<p class="sub">'+q.q+'</p><p class="example">'+q.a+'</p><p>Теперь попробуй без текста, своими словами.</p>'+anchorList(q)+act('close','Попробовать самой','primary'))}
function pause(){
 openDialog('Дай себе время','<div class="pauseface"><strong id="seconds">10</strong><p>Можно спокойно сказать</p></div><p class="ask">«Дайте мне пару секунд, я соберу мысли и приведу пример».</p>'+act('close','Я готова продолжить','primary'));
 let sec=10;pauseLoop=setInterval(()=>{if(!$('#seconds'))return;$('#seconds').textContent=--sec||'Готово';if(sec<=0)clearInterval(pauseLoop)},1000)
}
function progress(delta){
 stopMic();stopTalk();
 if(delta===1&&pos===questions.length-1){
   ended=true;if(done.length)stats.rounds++;save()
 }else pos=Math.max(0,pos+delta);
 paint();scrollTo(0,0)
}
function summary(){
 root.innerHTML='<section class="card summary columns">'+bot()+'<h1>'+(done.length?'Тренировка завершена':'Раунд завершён')+'</h1><p>Разобрано ответов — '+done.length+' из '+questions.length+'. Вернись к вопросу, который хочется повторить.</p><div>'+questions.map((id,i)=>'<div class="snippet"><b>'+get(id).q+'</b><div class="row"><span class="sub">'+(done.includes(id)?'Был разбор':answers[id]?.trim()?'Есть черновик':'Пропущен')+'</span>'+act('go'+i,'Повторить','link')+'</div></div>').join('')+'</div>'+act('new','Начать заново','primary')+act('settings','Выбрать другой этап')+(done.length?act('copyAll','Скопировать ответы','link','copy'):'')+'</section>'
}
function newRound(idx,ids){
 selected=idx;questions=ids.slice();pos=0;answers={};details={};done=[];reviews.clear();ended=false;shut();switchTo('practice')
}
function settings(){
 openDialog('Настроить тренировку','<p class="sub">В каждом раунде пять вопросов. Новый раунд заменит текущие черновики. Счётчики останутся.</p><div class="choices">'+modes.map((m,i)=>act('set'+i,m.n,'option outline'+(selected===i?' active':''),selected===i?'check':'')).join('')+'</div><label for="job"><b>По вакансии</b></label><textarea rows="4" id="job" maxlength="9000" placeholder="Вставь задачи и требования без контактов. Подберу темы из банка вопросов.">'+esc(job)+'</textarea><p class="tiny" id="jobsuggest"></p>'+act('startJob','Начать по вакансии','primary'));
 function refresh(){job=$('#job').value;const ids=jobSet();$('#jobsuggest').textContent=!job.trim()?'Текст остаётся в открытой вкладке.':ids.map(i=>get(i).name).join(' · ');$('[data-act=startJob]').disabled=job.trim().length<3}
 $('#job').oninput=refresh;refresh()
}
function scores(s){
 const parts=[...new Set(norm(s).split(' ').filter(x=>x.length>1&&!['что','как','если','есть','так','расскажите','когда','для','мой','вас','бы','был','ваш','по','вы','ваша','про','ваши','или','на','об','со','вам','из','чем','мне','от','почему','были','будете','этой','это'].includes(x)))];
 return bank.map(x=>{
 const keywords=norm(x.tags+' '+x.name),tokens=[...new Set(keywords.split(' '))];let value=0;
 for(const p of parts){let mx=0;for(const t of tokens){if(p===t)mx=Math.max(mx,4+Math.min(p.length,8)*.35);else if(p.length>3&&t.length>3&&p.slice(0,Math.min(5,t.length,p.length))===t.slice(0,Math.min(5,t.length,p.length)))mx=Math.max(mx,3)}value+=mx}
 if(/о себе|представьт/.test(norm(s))&&x.id===0)value+=16;
 if(/зарплат|сколько.*получ|оклад|ожидания.*деньг/.test(norm(s))&&x.id===4)value+=14;
 if(/\bpower bi\b|\bdax\b|пауэр би/.test(norm(s))&&x.id===7)value+=14;
 if(/\bab\b|к[еэ]шб|эксперим/.test(norm(s))&&x.id===12)value+=14;
 if(/платежн|кассовый разрыв|деньг/.test(norm(s))&&x.id===15)value+=13;
 if(/функц|row number|partition/.test(norm(s))&&x.id===6)value+=13;
 return {id:x.id,value}
 }).sort((a,b)=>b.value-a.value)
}
function jobSet(){return [...new Set([0,...scores(job).filter(x=>x.value>0).map(x=>x.id),1,5,9,16])].slice(0,5)}
function meeting(){
 root.innerHTML=pageTop('Подсказки на встрече','Используй этот режим по договорённости с интервьюером.',act('pause','Пауза 10 с','ghost','pause'))+
 '<div class="grid alt"><section class="card columns"><h2>О чём вопрос?</h2><p class="sub">Введи пару слов или выбери тему. Подбор идёт по словам из вопроса.</p><div>'+inputArea('liveq','Например, «почему выросла сумма после JOIN»',live.raw,'Вопрос интервьюера')+'</div><label class="legal"><input id="permission" type="checkbox" '+(live.permitted?'checked':'')+'>Все участники согласны на подсказки и распознавание вопроса через микрофон.</label><div class="divider"></div><div class="tags" id="matches"></div></section><section id="notes" class="card columns notes" aria-live="polite"></section></div><div class="foot sub">Микрофон принимает один вопрос за раз. Звук звонка напрямую не подключается. Можно повторить вопрос своими словами.</div>';
 $('#permission').onchange=e=>{live.permitted=e.target.checked;if(!live.permitted)stopMic()};
 $('#liveq').oninput=e=>{live.raw=e.target.value;const rank=scores(live.raw);live.id=!live.raw.trim()?0:rank[0].value>0?rank[0].id:-1;showMatch();counter()};
 counter();showMatch()
}
function showMatch(){
 const rank=scores(live.raw);$('#matches').innerHTML=rank.map(({id})=>act('pick'+id,get(id).name,'outline'+(live.id===id?' active':''))).join('');
 const q=get(live.id);
 $('#notes').innerHTML=q?'<div class="row"><h2>'+q.name+'</h2>'+act('clear','Очистить','link')+'</div><div><h3>Как начать</h3><div class="ask" style="margin-top:12px">'+(q.a.match(/^.*?\.(?=\s|$)/)?.[0]||q.a)+'</div></div><div><h3>Опоры для ответа</h3>'+anchorList(q)+'</div><div class="divider"></div><div><h3>Возможное уточнение</h3><p>'+q.f+'</p></div><details><summary>Посмотреть полный пример</summary><p>'+q.a+'</p></details>':'<h2>Уточни вопрос</h2><p class="sub">В банке нет точного совпадения. Выбери близкую тему или начни так.</p><p class="ask">«Правильно ли я поняла, что вам важно узнать, как я подошла бы к этой задаче?»</p><p>Уточни цель, расскажи о первом шаге и о том, как проверишь результат.</p>'+act('clear','Очистить','outline');
 icons()
}
function intro(){
 root.innerHTML=pageTop('Самопрезентация','Выбери текст, поправь под себя и потренируйся вслух.')+
 '<div class="grid"><section class="card columns step"><h2>Моя история</h2><div class="tags">'+scripts.map(([n,s],i)=>act('script'+i,n,'outline'+(i===selectedScript?' active':''))).join('')+'</div>'+
 '<textarea id="script" aria-label="Текст рассказа" rows="9" maxlength="4000">'+esc(scripts[selectedScript][1])+'</textarea><div class="row"><span id="secondsLen" class="sub"></span>'+act('copyText','Скопировать','link','copy')+'</div><div class="actions">'+act('sayIntro','Прослушать','primary','speaker')+act('full','Суфлёр','outline','screen')+'</div><p class="tiny">Читает голос браузера, он может использовать сетевой сервис. Правки сохраняются до перезагрузки страницы.</p><div role="status" id="notice"></div></section>'+
 '<section class="card columns"><h2>Репетиция по тексту</h2><div id="tele" tabindex="0" aria-label="Суфлёр с ручной прокруткой" class="tele pre"></div><div class="divider"></div><h3>Видеовизитка с ИИ-аватаром</h3><p class="sub">Можно открыть готовый ролик с устройства. Он останется в этой вкладке. Согласуй показ с интервьюером и обозначь, что это запись.</p><div id="player"></div><div class="actions"><input id="file" type="file" accept="video/mp4,video/webm,video/quicktime" hidden>'+act('openVideo','Открыть видео','outline','play')+'<button data-act="removeVideo" class="link" hidden>Убрать</button></div></section></div><div class="foot"></div>';
 const preview=()=>{let s=$('#script').value;scripts[selectedScript][1]=s;$('#tele').textContent=s||'Впиши текст в поле для рассказа.';$('#secondsLen').textContent='Примерно '+Math.ceil((s.trim()?s.trim().split(/\s+/).length:0)*.5)+' с при 120 словах в минуту'};
 $('#script').oninput=()=>{stopTalk();preview()};preview();$('#file').onchange=e=>{const f=e.target.files[0];if(!f)return;if(!/^video\//.test(f.type)){tip('Выбери видео в формате MP4 или WebM.');return}if(videoURL)URL.revokeObjectURL(videoURL);videoURL=URL.createObjectURL(f);video()};video()
}
function video(){
 $('#player').innerHTML=videoURL?'<div class="label" style="margin-bottom:8px">Запись · ИИ-аватар</div><video controls playsinline preload="metadata"></video>':'';
 $('[data-act=removeVideo]').hidden=!videoURL;
 if(videoURL){const v=$('video');v.onerror=()=>tip('Не удалось открыть этот формат. Попробуй MP4.');v.onplay=stopTalk;v.src=videoURL}
}
function stopTalk(){
 if(!readout)return;readout=null;window.speechSynthesis?.cancel();$('.art')?.classList.remove('talk');const b=$('[data-act=sayIntro]');if(b){b.innerHTML=ic('speaker')+'Прослушать';icons()}const l=$('[data-act=speak]');if(l){l.setAttribute('aria-label','Озвучить вопрос');l.title='Озвучить вопрос';l.innerHTML=ic('speaker');icons()}
}
function talk(s){
 if(readout){stopTalk();return}if(!s.trim())return tip('Сначала введи текст.');stopMic();$('video')?.pause();
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return tip('Озвучка здесь недоступна. Текст можно прочитать с экрана.');
 const u=new SpeechSynthesisUtterance(s.replaceAll('Power BI','Пауэр Би Ай').replaceAll('SQL','эс кью эл').replaceAll('Python','Пайтон').replaceAll('dbt','ди би ти').replaceAll('HR','эйч ар'));
 u.lang='ru-RU';u.rate=.95;const voices=speechSynthesis.getVoices().filter(v=>v.lang.toLowerCase().startsWith('ru'));const av=voices.find(v=>v.localService)||voices[0];if(av)u.voice=av;
 readout=u;u.onstart=()=>{if(readout===u)$('.art')?.classList.add('talk')};u.onend=()=>{if(readout===u)stopTalk()};u.onerror=()=>{if(readout===u){stopTalk();tip('Озвучка недоступна. Проверь русский голос в настройках устройства.')}};
 const b=$('[data-act=sayIntro]');if(b)b.innerHTML=ic('stop')+'Остановить';const l=$('[data-act=speak]');if(l){l.setAttribute('aria-label','Остановить озвучку');l.title='Остановить озвучку';l.innerHTML=ic('stop')}icons();speechSynthesis.speak(u)
}
function stopMic(){
 if(!voice)return;let r=voice;voice=null;try{r.abort()}catch{}
 const b=$('.mic');if(b){b.classList.remove('rec');b.innerHTML=ic('mic')+(screen==='live'?'Микрофон':'Продиктовать');icons();if($('#notice'))$('#notice').textContent=''}
}
function requestMic(){
 if(voice){try{voice.stop()}catch{stopMic()}return}
 if(screen==='live'&&!live.permitted){msg('Сначала получи согласие участников и отметь его ниже. Можно оставить микрофон выключенным и выбрать тему вручную.');return}
 if(!window.SpeechRecognition&&!window.webkitSpeechRecognition){msg('Браузер не поддерживает распознавание речи. Используй клавиатуру или системную диктовку.');return}
 if(!consented){openDialog('Голосовой ввод','<p>Распознавание выполняет браузер. Он может передавать звук своему сервису. Не диктуй конфиденциальные данные.</p><p class="sub">Тренажёр не сохраняет аудио. В тренировке нажми «Стоп» в конце ответа. На встрече включай микрофон с согласия всех участников только на один вопрос.</p>'+act('allow','Включить микрофон','primary','mic')+act('close','Продолжить текстом','outline'));return}
 listen()
}
function listen(){
 stopTalk();if(screen==='live'&&!live.permitted||screen==='intro'||voice)return;
 let SR=window.SpeechRecognition||window.webkitSpeechRecognition,rec=new SR();voice=rec;
 const target=$('.answer textarea');const prefix=screen==='practice'&&target.value.trim()?target.value.trim()+' ':'';
 const b=$('.mic');b.classList.add('rec');b.innerHTML=ic('stop')+'Стоп';icons();msg('Жду разрешения браузера…');
 rec.lang='ru-RU';rec.continuous=screen==='practice';rec.interimResults=true;
 let received=false;
 rec.onstart=()=>{if(voice===rec)msg('Слушаю…')};
 rec.onresult=e=>{
 if(rec!==voice)return;let content=Array.from(e.results).map(r=>r[0].transcript.trim()).join(' ').trim();if(!content)return;received=true;target.value=(prefix+content).slice(0,5000);target.dispatchEvent(new Event('input'));msg('Микрофон включён. Нажми «Стоп», когда закончишь.');target.scrollTop=target.scrollHeight
 };
 rec.onend=()=>{if(voice===rec){stopMic();msg(received?'Проверь, верно ли распознан текст.':'Не удалось распознать речь. Попробуй ещё раз или напиши ответ.')}};
 rec.onerror=e=>{if(voice===rec){stopMic();msg(({'not-allowed':'Нет разрешения на микрофон. Введи текст или разреши доступ в настройках браузера.','audio-capture':'Проверь, подключён ли микрофон.','network':'Браузер не смог подключиться к распознаванию. Используй клавиатуру.','no-speech':'Речь не распознана. Попробуй ещё раз.'})[e.error]||'Диктовка прервалась. Можно продолжить текстом.')}};
 try{rec.start()}catch{stopMic();msg('Не получилось включить диктовку. Ответ можно ввести вручную.')}
}
async function clip(text){
 try{await navigator.clipboard.writeText(text);tip('Скопировано. Вставь текст в нужное поле самостоятельно.')}catch{openDialog('Скопируй текст','<textarea rows="9" id="toCopy" readonly>'+esc(text)+'</textarea>'+act('close','Готово','primary'));$('#toCopy').select()}
}
function fullAnalysis(ids){
 const s=ids.map(i=>[get(i).q,answers[i],details[i]?get(i).f+' '+details[i]:''].filter(Boolean).join('\n')).join('\n\n');clip(s)
}
function instructions(){openDialog('Как тренироваться','<p>Сначала ответь своими словами. Если замерла, возьми паузу, открой три опоры или посмотри пример. Дословно повторять его не нужно.</p><p>Кнопка с динамиком читает вопрос голосом браузера. Ввести ответ можно вручную или через диктовку.</p><p>Тренажёр сверяет слова с опорами и подбирает вопросы из готового набора. Он может пропустить синонимы и не проверяет достоверность цифр.</p><p>Прочитай уточнение, дополни ответ и переходи к следующему вопросу. Если хочешь сохранить свой текст, скопируй его в заметки до закрытия страницы.</p>'+act('close','Понятно','primary'))}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]');if(!b)return;const a=b.dataset.act;
 const actions={close:shut,hint:()=>{const el=$('#hint');el.hidden=!el.hidden;b.setAttribute('aria-expanded',String(!el.hidden));if(!el.hidden)el.scrollIntoView({block:'nearest'})},settings,pause,guide:instructions,sample:example,speak:()=>talk(current().q),review,dictate:requestMic,allow:()=>{consented=true;shut();listen()},back:()=>progress(-1),next:()=>progress(1),new:()=>newRound(selected,questions),startJob:()=>newRound(5,jobSet()),copy:()=>fullAnalysis([current().id]),copyAll:()=>fullAnalysis(done),copyText:()=>clip($('#script').value),sayIntro:()=>talk($('#script').value),full:async()=>{const t=$('#tele');t.scrollTop=0;try{await t.requestFullscreen()}catch{openDialog('Суфлёр','<div class="tele pre">'+esc(t.textContent)+'</div>')}},
 clear:()=>{stopMic();$('#liveq').value='';$('#liveq').dispatchEvent(new Event('input'));$('#notice').textContent=''},openVideo:()=>$('#file').click(),removeVideo:()=>{if(videoURL)URL.revokeObjectURL(videoURL);videoURL='';$('#file').value='';video()},reset:()=>openDialog('Сбросить счётчики?','<p>Прогресс тренировок в этом браузере обнулится.</p>'+act('deleteStats','Сбросить','primary')+act('close','Отмена')),deleteStats:()=>{stats=resetStats();save();shut();tip('Счётчики обнулены.')}};
 if(actions[a])return actions[a]();
 const found=a.match(/^(pick|set|go|script)(\d+)$/);if(!found)return;const id=Number(found[2]);
 if(found[1]==='pick'){stopMic();live.id=id;showMatch();if(innerWidth<=820)$('#notes').scrollIntoView({block:'start'})}
 if(found[1]==='set')newRound(id,modes[id].ids);
 if(found[1]==='go'){ended=false;pos=id;switchTo('practice')}
 if(found[1]==='script'){selectedScript=id;paint()}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopMic();stopTalk()}});
window.addEventListener('trainer-pause',()=>{stopMic();stopTalk();$('video')?.pause()});
window.addEventListener('pagehide',()=>{stopMic();stopTalk()});
paint();

}