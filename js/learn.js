/* ===== Даму, қауіпсіздік, жоспарлау беттері ===== */
window.Pages=window.Pages||{};
(function(){
const kk=()=>LANG!=='ru';
const tabs=(id,items,cur)=>`<div class="chips" style="margin-bottom:18px" id="${id}">${items.map(([k,l])=>`<span class="chip ${k===cur?'on':''}" data-k="${k}">${l}</span>`).join('')}</div>`;
const bindTabs=(root,id,cb)=>root.querySelectorAll(`#${id} .chip`).forEach(c=>c.onclick=()=>cb(c.dataset.k));
const yt=q=>'https://www.youtube.com/results?search_query='+encodeURIComponent(q);

/* ---- Жалпы тест ойнатқышы ---- */
window.runQuiz=function(box,items,onDone){
  let i=0,score=0;const ans=[];
  const show=()=>{
    if(i>=items.length){const pct=Math.round(score/items.length*100);box.innerHTML=`<div class="card" style="text-align:center"><div style="font-size:60px">${pct>=80?'🏆':pct>=50?'👍':'📚'}</div><h2>${score} / ${items.length} ${t('correctOf')} (${pct}%)</h2>
      <div class="progress" style="max-width:400px;margin:12px auto"><div style="width:${pct}%"></div></div>
      <details style="text-align:left;margin-top:14px"><summary style="cursor:pointer;font-weight:600">${kk()?'Жауаптарды қарау':'Разбор ответов'}</summary>${items.map((it,k)=>`<div style="margin:10px 0;padding:10px;border-radius:12px;background:${ans[k]===it.a?'#e8f8ef':'#fdecef'}"><b>${k+1}. ${esc(it.q)}</b><br>✅ ${esc(it.o[it.a])}${ans[k]!==it.a?`<br>❌ ${esc(it.o[ans[k]]??'—')}`:''}${it.ex?`<br><small>${esc(it.ex)}</small>`:''}</div>`).join('')}</details>
      <div class="btn-row" style="justify-content:center"><button class="btn" id="qzAgain">↺ ${t('tryAgain')}</button></div></div>`;
      box.querySelector('#qzAgain').onclick=()=>{i=0;score=0;ans.length=0;show()};if(onDone)onDone(score,items.length);return}
    const it=items[i];
    box.innerHTML=`<div class="card"><div style="display:flex;justify-content:space-between;color:var(--muted);font-size:13px;font-weight:600"><span>${i+1} / ${items.length}</span><span>✅ ${score}</span></div>
    <div class="progress" style="margin:8px 0 16px"><div style="width:${i/items.length*100}%"></div></div><h3 style="font-size:18px">${esc(it.q)}</h3>
    ${it.o.map((o,k)=>`<button class="q-opt" data-k="${k}">${'ABCD'[k]}) ${esc(o)}</button>`).join('')}<div id="qzEx"></div></div>`;
    box.querySelectorAll('.q-opt').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;ans[i]=k;if(k===it.a)score++;
      box.querySelectorAll('.q-opt').forEach((x,j)=>{x.disabled=true;if(j===it.a)x.classList.add('right');else if(j===k)x.classList.add('wrong')});
      box.querySelector('#qzEx').innerHTML=`${it.ex?`<div class="note info" style="margin-top:10px">💡 ${esc(it.ex)}</div>`:''}<div class="btn-row"><button class="btn" id="qzN">${t('next')} →</button></div>`;
      box.querySelector('#qzN').onclick=()=>{i++;show()}});
  };show();
};

/* ================= ОҚУ ТРАЕКТОРИЯСЫ ================= */
Pages.courses=function(main,sub){
  const cur=sub||'path';
  main.innerHTML=tabs('crTabs',[['path','🧭 '+t('myPath')],['builder','🛠 '+(kk()?'ЖИ-курс құрастырушы':'Конструктор ИИ-курсов')]],cur)+'<div id="crBody"></div>';
  bindTabs(main,'crTabs',k=>App.go('courses/'+k));
  const B=main.querySelector('#crBody');
  if(cur==='builder')return courseBuilder(B);
  if(cur&&cur.startsWith('m'))return moduleView(B,cur);
  const diag=Store.get('diag',null);
  if(!diag)return diagnostic(B);
  const done=Store.get('done',{});const path=diag.path;const nDone=path.filter(id=>done[id]).length;const nextId=path.find(id=>!done[id]);
  B.innerHTML=`<div class="hero" style="margin-bottom:20px"><h1>🧭 ${t('myPath')}</h1><p>${kk()?'Диагностика нәтижесі бойынша модульдер сіз үшін ретпен құрылды: ең алдымен әлсіз тұстарыңыз.':'Модули выстроены по результатам диагностики: сначала зоны роста.'}</p>
   <div style="max-width:420px;margin-top:16px"><div class="progress" style="background:rgba(255,255,255,.3)"><div style="width:${nDone/path.length*100}%;background:#fff"></div></div><div style="margin-top:6px;font-weight:600">${nDone} / ${path.length} ${t('modulesDone')}</div></div>
   <div class="hero-actions">${nextId?`<button class="btn white" onclick="App.go('courses/${nextId}')">▶ ${t('startModule')}</button>`:''}<button class="btn glass" id="crRedo">↺ ${t('redoDiag')}</button></div><div class="big-emoji">🧭</div></div>
   <div class="path">${path.map(id=>{const m=MODULES.find(x=>x.id===id);const sc=diag.scores[id];const st=done[id]?'done':id===nextId?'next':'';
     return `<div class="step ${st}"><div class="dotp">${done[id]?'✓':''}</div><div class="card tile" onclick="App.go('courses/${id}')" style="display:flex;gap:14px;align-items:center"><div class="emoji" style="margin:0;flex:none">${m.e}</div><div style="flex:1"><h3>${esc(L(m.t))}</h3><p>⏱ ${m.min} ${kk()?'мин':'мин'} ${sc!=null?`· ${kk()?'Өзіндік баға':'Самооценка'}: ${'★'.repeat(sc)}${'☆'.repeat(4-sc)}`:''} ${sc!=null&&sc<=2?`<span class="badge">${kk()?'басым бағыт':'приоритет'}</span>`:''}</p></div><span style="font-size:22px">${done[id]?'✅':'›'}</span></div></div>`}).join('')}</div>`;
  B.querySelector('#crRedo').onclick=()=>{Store.set('diag',null);App.go('courses')};
};
function diagnostic(B){
  const ans={};
  const labels=kk()?['Мүлде жоқ','Аздап','Жақсы','Еркін']:['Совсем нет','Немного','Хорошо','Свободно'];
  B.innerHTML=`<div class="card"><h2 style="margin-top:0">📋 ${t('diagTitle')}</h2><p>${t('diagText')}</p>${DIAG.map((d,i)=>`<div style="padding:14px 0;border-bottom:1px solid var(--line)"><b>${i+1}. ${esc(L(d.q))}</b><div class="chips" style="margin-top:8px" data-i="${i}">${labels.map((l,k)=>`<span class="chip" data-v="${k+1}">${'★'.repeat(k+1)} ${l}</span>`).join('')}</div></div>`).join('')}
  <div class="btn-row"><button class="btn" id="dgGo">🧭 ${kk()?'Траекторияны құру':'Построить траекторию'}</button></div></div>`;
  B.querySelectorAll('.chips[data-i]').forEach(row=>row.querySelectorAll('.chip').forEach(c=>c.onclick=()=>{row.querySelectorAll('.chip').forEach(x=>x.classList.remove('on'));c.classList.add('on');ans[DIAG[+row.dataset.i].m]=+c.dataset.v}));
  B.querySelector('#dgGo').onclick=()=>{if(Object.keys(ans).length<DIAG.length)return toast(kk()?'Барлық сұраққа жауап беріңіз':'Ответьте на все вопросы');
    const ids=DIAG.map(d=>d.m).sort((a,b)=>ans[a]-ans[b]);const path=ids.concat(['m9','m10']);Store.set('diag',{scores:ans,path,date:Date.now()});App.go('courses')};
}
function moduleView(B,id){
  const m=MODULES.find(x=>x.id===id);if(!m)return App.go('courses');const done=Store.get('done',{});
  B.innerHTML=`<button class="btn sm ghost" onclick="App.go('courses')">← ${t('myPath')}</button>
  <div class="hero" style="margin:14px 0 20px"><h1>${m.e} ${esc(L(m.t))}</h1><p>${esc(L(m.i))}</p><div class="big-emoji">${m.e}</div></div>
  <div class="grid g2"><div class="card"><h3>📌 ${kk()?'Негізгі ойлар':'Ключевые идеи'}</h3><ul style="padding-left:20px;line-height:1.7">${(m.p[LANG]||m.p.kk).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
  <div class="card"><h3>🛠 ${t('practice')}</h3><p style="color:var(--text);font-size:15px">${esc(L(m.pr))}</p><h3 style="margin-top:18px">🎬 ${t('videos')}</h3><p>${kk()?'YouTube-тан тақырып бойынша бейнесабақтар:':'Видеоуроки по теме на YouTube:'}</p>
  <div class="btn-row"><a class="btn sm" href="${yt(m.yt)}" target="_blank" rel="noopener">▶ YouTube: ${esc(m.yt)}</a><a class="btn sm ghost" href="${yt(L(m.t))}" target="_blank" rel="noopener">▶ ${kk()?'Тағы':'Ещё'}</a></div></div></div>
  <div class="card" style="margin-top:18px"><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px"><h3 style="margin:0">🤖 ${t('aiExplain')}</h3><button class="btn" id="mdAI">✨ ${kk()?'Менің пәнім бойынша түсіндір':'Объясни на примере моего предмета'}</button></div><div id="mdOut" class="md"></div></div>
  <h2 class="section-title">✅ ${t('checkYourself')}</h2><div id="mdQuiz"></div>
  <div class="btn-row" style="margin-top:18px"><button class="btn green" id="mdDone">${done[id]?'✅ '+(kk()?'Аяқталған':'Пройден'):'✔ '+t('markDone')}</button></div>`;
  B.querySelector('#mdAI').onclick=async()=>{const box=B.querySelector('#mdOut');const prompt=`Сен мұғалімдерге арналған біліктілікті арттыру курсының тренерісің. «${L(m.t)}» тақырыбын ${App.subjName()} пәнінің мұғаліміне толық түсіндір: 1) қысқа теория, 2) осы пәннен 3 нақты мысал (дайын промпттарымен), 3) жиі кездесетін қателер, 4) сабақта бүгіннен бастап қолдануға болатын 3 қадам. Нақты, қысқа, мотивациялық. ${AI.langName()} тілінде, Markdown.`;const r=await AI.run(box,prompt);if(r)box.innerHTML=md(r)};
  runQuiz(B.querySelector('#mdQuiz'),m.q.map(q=>({q:L(q.q),o:q.o[LANG]||q.o.kk,a:q.a})),(s,n)=>{const qs=Store.get('qscores',{});qs[id]=s+'/'+n;Store.set('qscores',qs)});
  B.querySelector('#mdDone').onclick=()=>{const d=Store.get('done',{});d[id]=true;Store.set('done',d);toast('🎉 '+(kk()?'Модуль аяқталды!':'Модуль пройден!'));App.go('courses')};
}
function courseBuilder(B){
  const list=Store.get('mycourses',[]);
  B.innerHTML=`<div class="card"><h3>🛠 ${kk()?'Кез келген салада өзіңізге курс құрастырыңыз':'Соберите курс по любой теме'}</h3><p>${kk()?'Пәніңізді тереңдету, жаңа сала (Python, Canva, психология, шет тілі, менеджмент) — ЖИ 5–7 сабақтан тұратын жеке курс жасап, әр сабақты түсіндіреді.':'Углубить предмет или освоить новое (Python, Canva, психология, язык) — ИИ соберёт курс из 5–7 уроков и объяснит каждый.'}</p>
  <div class="form" style="margin-top:12px"><div class="row"><label class="f">${kk()?'Не үйренгіңіз келеді?':'Что хотите изучить?'}<input class="inp" id="cbT" placeholder="${kk()?'мысалы: Python негіздері, Жасөспірім психологиясы':'например: Основы Python, Психология подростков'}"></label>
  <label class="f">${t('level')}<select class="inp" id="cbL"><option>${kk()?'Бастаушы':'Начальный'}</option><option>${kk()?'Орта':'Средний'}</option><option>${kk()?'Жоғары':'Продвинутый'}</option></select></label></div>
  <div class="chips">${(kk()?['Python негіздері','Canva-да дизайн','Жасөспірім психологиясы','Ағылшын тілі A2','Жобалық оқыту','Пәнім: олимпиада есептері']:['Основы Python','Дизайн в Canva','Психология подростков','Английский A2','Проектное обучение','Мой предмет: олимпиадные задачи']).map(x=>`<span class="chip" data-s="${esc(x)}">${esc(x)}</span>`).join('')}</div>
  <div class="btn-row"><button class="btn" id="cbGo">✨ ${kk()?'Курс құрастыру':'Собрать курс'}</button></div><div id="cbOut"></div></div></div>
  <h2 class="section-title">📚 ${kk()?'Менің курстарым':'Мои курсы'}</h2><div id="cbList" class="grid g3"></div>`;
  B.querySelectorAll('[data-s]').forEach(c=>c.onclick=()=>B.querySelector('#cbT').value=c.dataset.s);
  const drawList=()=>{const L_=Store.get('mycourses',[]);B.querySelector('#cbList').innerHTML=L_.length?L_.map((c,i)=>{const dn=c.lessons.filter(l=>l.done).length;return `<div class="card tile" data-i="${i}"><div class="emoji">📘</div><h3>${esc(c.title)}</h3><p>${c.lessons.length} ${kk()?'сабақ':'уроков'} · ${dn} ✅</p><div class="progress" style="margin-top:10px"><div style="width:${dn/c.lessons.length*100}%"></div></div></div>`}).join(''):`<p style="color:var(--muted)">${kk()?'Әзірге курс жоқ.':'Курсов пока нет.'}</p>`;
    B.querySelectorAll('#cbList .tile').forEach(el=>el.onclick=()=>openCourse(B,+el.dataset.i))};drawList();
  B.querySelector('#cbGo').onclick=async()=>{const topic=B.querySelector('#cbT').value.trim();if(!topic)return toast(kk()?'Тақырыпты жазыңыз':'Введите тему');
    const prompt=`Мұғалімге (${App.subjName()} пәні) арналған «${topic}» тақырыбында ${B.querySelector('#cbL').value} деңгейлі қысқа онлайн-курс құрылымын жаса: 6 сабақ. Тек JSON: {"title":"курс атауы","lessons":[{"title":"сабақ атауы","goal":"бір сөйлеммен нәтижесі"}]}. ${AI.langName()} тілінде.`;
    const r=await AI.run(B.querySelector('#cbOut'),prompt,{json:true});if(!r)return;try{const d=AI.parseJSON(r);const L_=Store.get('mycourses',[]);L_.unshift({title:d.title||topic,lessons:(d.lessons||[]).map(l=>({title:l.title,goal:l.goal}))});Store.set('mycourses',L_);drawList();openCourse(B,0)}catch(e){B.querySelector('#cbOut').innerHTML=`<div class="note">${esc(e.message)}</div>`}};
}
function openCourse(B,ci){
  const L_=Store.get('mycourses',[]),c=L_[ci];if(!c)return;
  B.innerHTML=`<button class="btn sm ghost" id="ocBack">← ${t('back')}</button><div class="hero" style="margin:14px 0 20px"><h1>📘 ${esc(c.title)}</h1><p>${c.lessons.length} ${kk()?'сабақ':'уроков'}</p><div class="big-emoji">📘</div></div>
  <div class="path">${c.lessons.map((l,i)=>`<div class="step ${l.done?'done':''}"><div class="dotp">${l.done?'✓':i+1}</div><div class="card"><div style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap"><div><h3>${esc(l.title)}</h3><p>${esc(l.goal||'')}</p></div>
  <div class="btn-row" style="margin:0"><button class="btn sm" data-o="${i}">📖 ${kk()?'Оқу':'Читать'}</button><a class="btn sm ghost" href="${yt(l.title)}" target="_blank" rel="noopener">▶ YouTube</a><button class="btn sm ghost" data-d="${i}">${l.done?'✅':'✔'}</button></div></div><div class="md" id="ocL${i}">${l.text?md(l.text):''}</div></div></div>`).join('')}</div>
  <div class="btn-row"><button class="btn danger sm" id="ocDel">🗑 ${t('del')}</button></div>`;
  B.querySelector('#ocBack').onclick=()=>App.go('courses/builder');
  B.querySelector('#ocDel').onclick=()=>{if(!confirm('?'))return;L_.splice(ci,1);Store.set('mycourses',L_);App.go('courses/builder')};
  B.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const i=+b.dataset.d;c.lessons[i].done=!c.lessons[i].done;Store.set('mycourses',L_);openCourse(B,ci)});
  B.querySelectorAll('[data-o]').forEach(b=>b.onclick=async()=>{const i=+b.dataset.o,l=c.lessons[i],box=B.querySelector('#ocL'+i);if(l.text){box.innerHTML=md(l.text);return}
    const r=await AI.run(box,`«${c.title}» курсының ${i+1}-сабағы: «${l.title}». Мақсаты: ${l.goal}. Мұғалімге (${App.subjName()}) арналған толық, түсінікті сабақ жаз: түсіндірме, мысалдар, қадамдық нұсқаулық, практикалық тапсырма, соңында 3 өзін-өзі тексеру сұрағы (жауабымен). ${AI.langName()} тілінде, Markdown.`);
    if(r){l.text=r;Store.set('mycourses',L_);box.innerHTML=md(r)}});
}

/* ================= АТТЕСТАЦИЯ ================= */
Pages.attest=function(main,sub){
  const cur=sub||'subject';
  main.innerHTML=`<p class="note info">${t('attestIntro')}</p><div style="height:14px"></div>`+tabs('atTabs',[['subject','📘 '+(kk()?'Пән бойынша тест':'Тест по предмету')],['ped','🎓 '+(kk()?'Педагогика / әдістеме':'Педагогика / методика')],['hist','📈 '+(kk()?'Нәтижелерім':'Мои результаты')]],cur)+'<div id="atBody"></div>';
  bindTabs(main,'atTabs',k=>App.go('attest/'+k));const B=main.querySelector('#atBody');
  const save=(kind,s,n)=>{const h=Store.get('attest',[]);h.unshift({kind,s,n,d:Date.now()});Store.set('attest',h.slice(0,50))};
  if(cur==='ped'){B.innerHTML=`<div class="card"><h3>🎓 ${kk()?'Педагогика және әдістеме':'Педагогика и методика'}</h3><p>${kk()?'20 сұрақтан тұратын банктен кездейсоқ 10 сұрақ.':'10 случайных вопросов из банка в 20 вопросов.'}</p><div class="btn-row"><button class="btn" id="pdGo">▶ ${kk()?'Бастау':'Начать'}</button><button class="btn ghost" id="pdAI">✨ ${kk()?'ЖИ-мен жаңа сұрақтар':'Новые вопросы с ИИ'}</button></div></div><div id="pdQ" style="margin-top:16px"></div>`;
    B.querySelector('#pdGo').onclick=()=>runQuiz(B.querySelector('#pdQ'),shuffle(PED_BANK).slice(0,10).map(x=>({q:L(x.q),o:x.o[LANG]||x.o.kk,a:x.a})),(s,n)=>save('ped',s,n));
    B.querySelector('#pdAI').onclick=()=>genTest(B.querySelector('#pdQ'),`Қазақстан мұғалімдерінің аттестациясына дайындық: педагогика, оқыту әдістемесі, критериалды бағалау, инклюзия, тәрбие бойынша 10 тест сұрағы.`,s=>save('ped',...s));return}
  if(cur==='hist'){const h=Store.get('attest',[]);B.innerHTML=h.length?`<div class="card"><table style="width:100%;border-collapse:collapse">${h.map(x=>`<tr style="border-bottom:1px solid var(--line)"><td style="padding:8px">${new Date(x.d).toLocaleString()}</td><td>${x.kind==='ped'?'🎓':'📘'} ${esc(x.topic||x.kind)}</td><td><b>${x.s}/${x.n}</b></td><td style="width:30%"><div class="progress"><div style="width:${x.s/x.n*100}%"></div></div></td></tr>`).join('')}</table></div>`:`<p style="color:var(--muted)">${kk()?'Әзірге нәтиже жоқ.':'Результатов пока нет.'}</p>`;return}
  B.innerHTML=`<div class="card"><div class="form"><div class="row"><label class="f">${t('subject')}<input class="inp" id="asS" value="${esc(App.subjName())}"></label>
  <label class="f">${kk()?'Бөлім / тақырып (міндетті емес)':'Раздел / тема (необязательно)'}<input class="inp" id="asT" placeholder="${kk()?'бос қалса — бүкіл курс':'пусто — весь курс'}"></label>
  <label class="f">${kk()?'Сыныптар':'Классы'}<select class="inp" id="asG"><option>5–9</option><option>10–11</option><option>1–4</option><option>5–11</option></select></label>
  <label class="f">${t('count')}<select class="inp" id="asN"><option>10</option><option>20</option><option>30</option></select></label></div>
  <div class="btn-row"><button class="btn" id="asGo">✨ ${kk()?'Тест құрастыру':'Составить тест'}</button></div></div></div><div id="asQ" style="margin-top:16px"></div>`;
  B.querySelector('#asGo').onclick=()=>{const s=B.querySelector('#asS').value,tp=B.querySelector('#asT').value,g=B.querySelector('#asG').value,n=B.querySelector('#asN').value;
    genTest(B.querySelector('#asQ'),`Мұғалімнің аттестациясына (пән бойынша тест) дайындық. Пән: ${s}. ${tp?'Бөлім/тақырып: '+tp+'.':'Мектеп курсының барлық бөлімдері.'} Сыныптар: ${g}. ${n} сұрақ, мұғалім деңгейінде (оқушыдан қиынырақ), есептер мен теория аралас.`,r=>{const h=Store.get('attest',[]);h.unshift({kind:'subject',topic:s+(tp?': '+tp:''),s:r[0],n:r[1],d:Date.now()});Store.set('attest',h.slice(0,50))})};
};
async function genTest(box,task,onDone){
  const prompt=`${task} Әр сұрақта 4 нұсқа, бір дұрыс жауап, қысқа түсініктеме. Фактілер мен есептер дәл, тексерілген болсын. Тек JSON: {"items":[{"q":"...","o":["...","...","...","..."],"a":0,"ex":"түсініктеме"}]}. ${AI.langName()} тілінде.`;
  const r=await AI.run(box,prompt,{json:true,temperature:.5});if(!r)return;
  try{const d=AI.parseJSON(r);const items=(d.items||d).filter(x=>x&&x.q&&Array.isArray(x.o)&&x.o.length>=2);runQuiz(box,items,(s,n)=>onDone([s,n]))}catch(e){box.innerHTML=`<div class="note">${esc(e.message)}</div>`}
}

/* ================= СӨЙЛЕУ ТРЕНАЖЕРІ ================= */
Pages.speech=function(main){
  const langs=[['kk','🇰🇿 '+(kk()?'Қазақ тілі':'Казахский'),'kk-KZ'],['en','🇬🇧 English','en-US'],['ru','🇷🇺 '+(kk()?'Орыс тілі':'Русский'),'ru-RU']];
  const scen=kk()?['Танысу','Дүкенде','Мектепте','Саяхат','Отбасым','Сабақ түсіндіру (мұғалімге)','Ата-анамен әңгіме','Еркін тақырып']:['Знакомство','В магазине','В школе','Путешествие','Моя семья','Объяснение урока (для учителя)','Разговор с родителем','Свободная тема'];
  let L_='kk',S=scen[0],lvl=kk()?'Бастаушы':'Начальный',hist=[],rec=null,tts=true;
  main.innerHTML=`<p class="note info">${t('speechIntro')} ${kk()?'Микрофон Chrome/Edge браузерінде жақсы жұмыс істейді.':'Микрофон лучше работает в Chrome/Edge.'}</p>
  <div class="grid g2" style="margin-top:16px;grid-template-columns:300px 1fr"><div class="card"><label class="f">${t('lang')}</label><div class="chips" id="spL">${langs.map(l=>`<span class="chip ${l[0]===L_?'on':''}" data-v="${l[0]}">${l[1]}</span>`).join('')}</div>
  <label class="f" style="margin-top:14px">${t('level')}</label><div class="chips" id="spV">${(kk()?['Бастаушы','Орта','Еркін']:['Начальный','Средний','Свободный']).map((x,i)=>`<span class="chip ${i===0?'on':''}" data-v="${x}">${x}</span>`).join('')}</div>
  <label class="f" style="margin-top:14px">${kk()?'Жағдаят':'Ситуация'}</label><div class="chips" id="spS">${scen.map((x,i)=>`<span class="chip ${i===0?'on':''}" data-v="${esc(x)}">${esc(x)}</span>`).join('')}</div>
  <label style="display:flex;gap:8px;margin-top:14px;font-size:14px"><input type="checkbox" id="spTTS" checked> 🔊 ${kk()?'Жауапты дауыстап оқу':'Озвучивать ответы'}</label>
  <button class="btn" style="margin-top:14px;width:100%;justify-content:center" id="spStart">▶ ${kk()?'Әңгімені бастау':'Начать разговор'}</button></div>
  <div class="card"><div class="chat" id="spChat"><div class="msg ai">👋 ${kk()?'Тілді, деңгейді және жағдаятты таңдап, «Әңгімені бастау» батырмасын басыңыз.':'Выберите язык, уровень и ситуацию и нажмите «Начать разговор».'}</div></div>
  <div class="chat-input"><button class="mic" id="spMic" title="mic">🎤</button><input class="inp" id="spIn" placeholder="${kk()?'Жазыңыз немесе 🎤 басып сөйлеңіз...':'Пишите или нажмите 🎤...'}"><button class="btn" id="spSend">➤</button></div></div></div>`;
  const pick=(id,cb)=>main.querySelectorAll(`#${id} .chip`).forEach(c=>c.onclick=()=>{main.querySelectorAll(`#${id} .chip`).forEach(x=>x.classList.remove('on'));c.classList.add('on');cb(c.dataset.v)});
  pick('spL',v=>L_=v);pick('spV',v=>lvl=v);pick('spS',v=>S=v);main.querySelector('#spTTS').onchange=e=>tts=e.target.checked;
  const chat=main.querySelector('#spChat');
  const add=(role,text)=>{const d=document.createElement('div');d.className='msg '+(role==='user'?'me':'ai');d.innerHTML=role==='user'?esc(text):md(text);chat.appendChild(d);chat.scrollTop=chat.scrollHeight};
  const langName={kk:'қазақ',en:'ағылшын',ru:'орыс'};
  const sys=()=>`Сен тілді үйренушімен сөйлесетін мейірімді әңгімелесушісің. Әңгіме тілі: ${langName[L_]} тілі. Үйренушінің деңгейі: ${lvl}. Жағдаят: «${S}». Ережелер: 1) Тек ${langName[L_]} тілінде, 1-3 қысқа сөйлеммен жауап бер және әңгімені жалғастыратын сұрақ қой. 2) Егер үйренуші грамматикалық немесе сөз қолдану қатесін жіберсе, жауабыңның соңында жаңа жолға «✏️ » белгісімен дұрыс нұсқасын қысқа көрсет${L_!=='kk'?' (түсіндірмесін қазақша)':''}. 3) Деңгейге сай қарапайым сөздер қолдан. 4) Жеке дерек сұрама.`;
  const send=async(text)=>{if(!text.trim())return;add('user',text);hist.push({role:'user',content:text});main.querySelector('#spIn').value='';
    const box=document.createElement('div');box.className='msg ai';chat.appendChild(box);chat.scrollTop=chat.scrollHeight;
    const r=await AI.run(box,text,{history:hist,system:sys(),temperature:.7});box.remove();if(!r){chat.appendChild(box);return}
    hist.push({role:'assistant',content:r});add('assistant',r);if(tts)speak(r.split('✏️')[0].replace(/[*#_`]/g,''),L_)};
  main.querySelector('#spStart').onclick=()=>{hist=[];chat.innerHTML='';send(L_==='kk'?'Сәлеметсіз бе! Бастайық.':L_==='en'?'Hello! Let\'s start.':'Здравствуйте! Давайте начнём.')};
  main.querySelector('#spSend').onclick=()=>send(main.querySelector('#spIn').value);
  main.querySelector('#spIn').onkeydown=e=>{if(e.key==='Enter')send(e.target.value)};
  main.querySelector('#spMic').onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return toast(kk()?'Бұл браузер дауысты танымайды. Chrome қолданыңыз.':'Браузер не поддерживает распознавание. Используйте Chrome.');
    const btn=main.querySelector('#spMic');if(rec){rec.stop();return}
    rec=new SR();rec.lang=langs.find(l=>l[0]===L_)[2];rec.interimResults=true;btn.classList.add('rec');let fin='';
    rec.onresult=e=>{let s='';for(const r of e.results)s+=r[0].transcript;main.querySelector('#spIn').value=s;if(e.results[e.results.length-1].isFinal)fin=s};
    rec.onend=()=>{btn.classList.remove('rec');rec=null;if(fin)send(fin)};rec.onerror=e=>{toast('🎤 '+e.error)};rec.start()};
};

/* ================= ЖИ ҚАУІПСІЗДІГІ ================= */
Pages.safety=function(main,sub){
  const cur=sub||'trainer';
  main.innerHTML=tabs('sfTabs',[['trainer','🛡 '+(kk()?'«Қауіпсіз бе?» тренажері':'Тренажёр «Безопасно?»')],['errors','🔍 '+(kk()?'ЖИ қатесін тап':'Найди ошибку ИИ')],['rules','📜 '+(kk()?'Ережелер жадынамасы':'Памятка правил')]],cur)+'<div id="sfBody"></div>';
  bindTabs(main,'sfTabs',k=>App.go('safety/'+k));const B=main.querySelector('#sfBody');
  if(cur==='rules'){const R=SAFETY_RULES[LANG]||SAFETY_RULES.kk;B.innerHTML=`<div class="out"><div class="out-tools"><button class="btn sm" id="srP">🖨 ${t('print')}</button></div><div id="srC" class="md"><h1>🛡 ${kk()?'Мұғалімге: ЖИ-ді қауіпсіз қолданудың 8 ережесі':'Учителю: 8 правил безопасной работы с ИИ'}</h1><ol style="font-size:16px;line-height:1.9">${R.map(r=>`<li>${esc(r)}</li>`).join('')}</ol><blockquote>${kk()?'ЖИ — көмекші, мұғалім — шешім қабылдаушы.':'ИИ — помощник, решения принимает учитель.'}</blockquote></div></div>`;B.querySelector('#srP').onclick=()=>Export.print(B.querySelector('#srC').innerHTML,'AI rules');return}
  if(cur==='errors'){let k=0;const draw=()=>{const tx=ERROR_TEXTS[k],parts=tx.parts[LANG]||tx.parts.kk;const total=parts.filter(p=>p[1]).length;let found=0;
    B.innerHTML=`<div class="card"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px"><h3>🤖 ${esc(L(tx.title))}</h3><span class="badge" id="erC">0 / ${total}</span></div><p>${kk()?'Бұл мәтінді «ЖИ жазды». Қате сөйлемдерді тауып, басыңыз:':'Этот текст «написал ИИ». Найдите и нажмите на ошибочные предложения:'}</p>
     <div class="err-text" style="font-size:17px;line-height:2;margin:14px 0">${parts.map((p,i)=>`<span class="mark" data-i="${i}">${esc(p[0])}</span>`).join('')}</div><div id="erEx"></div>
     <div class="btn-row"><button class="btn ghost" id="erPrev">◀</button><button class="btn ghost" id="erNext">▶</button></div></div>`;
    B.querySelectorAll('.mark').forEach(s=>s.onclick=()=>{const p=parts[+s.dataset.i];if(s.classList.contains('found'))return;
      if(p[1]){s.classList.add('found');found++;B.querySelector('#erC').textContent=found+' / '+total;B.querySelector('#erEx').insertAdjacentHTML('beforeend',`<div class="note ok" style="margin:6px 0">✅ ${esc(p[2])}</div>`);if(found===total)toast('🏆 '+(kk()?'Барлық қатені таптыңыз!':'Все ошибки найдены!'))}
      else{s.style.background='#e8f8ef';setTimeout(()=>s.style.background='',700);toast(kk()?'Бұл сөйлем дұрыс 👍':'Это предложение верно 👍')}});
    B.querySelector('#erNext').onclick=()=>{k=(k+1)%ERROR_TEXTS.length;draw()};B.querySelector('#erPrev').onclick=()=>{k=(k+ERROR_TEXTS.length-1)%ERROR_TEXTS.length;draw()}};draw();
    B.insertAdjacentHTML('beforeend','');return}
  let i=0,score=0;const list=shuffle(SCENARIOS);
  const draw=()=>{if(i>=list.length){const pct=Math.round(score/list.length*100);B.innerHTML=`<div class="card" style="text-align:center"><div style="font-size:64px">${pct===100?'🏆':pct>=70?'🛡️':'📚'}</div><h2>${score} / ${list.length}</h2><p>${pct===100?(kk()?'Керемет! Сіз ЖИ-ді қауіпсіз қолдануды толық білесіз.':'Отлично! Вы знаете правила безопасности.'):(kk()?'Ережелер жадынамасын қайталап, қайта өтіңіз.':'Повторите памятку и пройдите снова.')}</p><button class="btn" onclick="App.go('safety')">↺ ${t('tryAgain')}</button></div>`;return}
    const s=list[i];B.innerHTML=`<div class="card" style="max-width:760px;margin:0 auto"><div style="display:flex;justify-content:space-between;color:var(--muted);font-weight:600;font-size:13px"><span>${i+1} / ${list.length}</span><span>✅ ${score}</span></div><div class="progress" style="margin:8px 0"><div style="width:${i/list.length*100}%"></div></div>
    <div style="font-size:44px;text-align:center;margin-top:10px">🤔</div><div class="scen" style="text-align:center">«${esc(L(s.s))}»</div>
    <div class="verdict-btns"><button class="btn green" data-v="1">✅ ${kk()?'Қауіпсіз':'Безопасно'}</button><button class="btn danger" data-v="0">⚠️ ${kk()?'Қауіпті':'Опасно'}</button></div><div id="sfEx"></div></div>`;
    B.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const ok=(b.dataset.v==='1')===s.safe;if(ok)score++;B.querySelectorAll('[data-v]').forEach(x=>x.disabled=true);
      B.querySelector('#sfEx').innerHTML=`<div class="note ${ok?'ok':''}" style="margin-top:16px;font-size:15px"><b>${ok?'✅ '+(kk()?'Дұрыс!':'Верно!'):'❌ '+(kk()?'Қате.':'Неверно.')}</b> ${esc(L(s.x))}</div><div class="btn-row"><button class="btn" id="sfN">${t('next')} →</button></div>`;
      B.querySelector('#sfN').onclick=()=>{i++;draw()}})};draw();
};

/* ================= ЖОСПАРЛАҒЫШ ================= */
Pages.planner=function(main){
  const days=kk()?['Дүйсенбі','Сейсенбі','Сәрсенбі','Бейсенбі','Жұма','Сенбі']:['Понедельник','Вторник','Среда','Четверг','Пятница','Суббота'];
  const today=(new Date().getDay()+6)%7;
  const P=Store.get('plan',{lessons:[],todos:[]});
  const save=()=>Store.set('plan',P);
  main.innerHTML=`<div class="card"><h3>➕ ${kk()?'Сабақ қосу':'Добавить урок'}</h3><div class="form"><div class="row">
  <label class="f">${kk()?'Күні':'День'}<select class="inp" id="plD">${days.map((d,i)=>`<option value="${i}" ${i===Math.min(today,5)?'selected':''}>${d}</option>`).join('')}</select></label>
  <label class="f">${kk()?'Уақыты':'Время'}<input class="inp" id="plT" type="time" value="08:30"></label>
  <label class="f">${t('grade')}<input class="inp" id="plC" placeholder="7Ә"></label>
  <label class="f">${t('topic')}<input class="inp" id="plTp" placeholder="${kk()?'Сабақ тақырыбы':'Тема урока'}"></label></div>
  <div class="btn-row"><button class="btn" id="plAdd">➕ ${t('add')}</button></div></div></div>
  <h2 class="section-title">🗓 ${kk()?'Апталық кесте':'Расписание недели'}</h2><div class="week" id="plW"></div>
  <div class="grid g2" style="margin-top:20px"><div class="card"><h3>✅ ${kk()?'Істер тізімі':'Список дел'}</h3><div class="chat-input"><input class="inp" id="tdT" placeholder="${kk()?'мысалы: БЖБ қорытындысын тапсыру':'например: сдать итоги СОР'}"><input class="inp" id="tdD" type="date" style="max-width:160px"><button class="btn" id="tdA">+</button></div><div id="tdL" style="margin-top:8px"></div></div>
  <div class="card"><h3>🤖 ${kk()?'ЖИ-кеңесші: аптаны жоспарлау':'ИИ-советник: план недели'}</h3><p>${kk()?'Кестеңіз бен істеріңізге қарап, ЖИ басымдықтарды белгілеп, уақытты бөлуге көмектеседі.':'ИИ расставит приоритеты по вашему расписанию и делам.'}</p><div class="btn-row"><button class="btn" id="plAI">✨ ${kk()?'Кеңес алу':'Получить совет'}</button></div><div id="plOut" class="md"></div></div></div>`;
  const drawW=()=>{main.querySelector('#plW').innerHTML=days.map((d,i)=>{const ls=P.lessons.filter(l=>l.d===i).sort((a,b)=>a.t.localeCompare(b.t));return `<div class="day ${i===today?'today':''}"><h4>${d}${i===today?` <span class="badge">${kk()?'бүгін':'сегодня'}</span>`:''}</h4>${ls.map(l=>`<div class="lesson"><span class="x" data-id="${l.id}">✕</span><b>${esc(l.t)} · ${esc(l.c)}</b>${esc(l.tp)}<div style="margin-top:4px"><a href="#" data-q="${l.id}" style="font-size:11px">📝 ${kk()?'ҚМЖ жасау':'Сделать КСП'}</a></div></div>`).join('')||`<div style="color:var(--muted);font-size:12px">—</div>`}</div>`}).join('');
    main.querySelectorAll('.lesson .x').forEach(x=>x.onclick=()=>{P.lessons=P.lessons.filter(l=>l.id!=x.dataset.id);save();drawW()});
    main.querySelectorAll('[data-q]').forEach(a=>a.onclick=e=>{e.preventDefault();const l=P.lessons.find(x=>x.id==a.dataset.q);App.prefill={topic:l.tp,grade:(l.c.match(/\d+/)||[''])[0]};App.go('studio/qmzh')})};
  const drawT=()=>{main.querySelector('#tdL').innerHTML=P.todos.map(x=>`<div class="todo ${x.done?'done':''}"><input type="checkbox" ${x.done?'checked':''} data-id="${x.id}"><span style="flex:1">${esc(x.t)}</span>${x.d?`<small style="color:${!x.done&&x.d<new Date().toISOString().slice(0,10)?'#ef4565':'var(--muted)'}">📅 ${esc(x.d)}</small>`:''}<span style="cursor:pointer;opacity:.5" data-del="${x.id}">✕</span></div>`).join('')||`<p style="color:var(--muted)">—</p>`;
    main.querySelectorAll('#tdL input').forEach(c=>c.onchange=()=>{const x=P.todos.find(y=>y.id==c.dataset.id);x.done=c.checked;save();drawT()});
    main.querySelectorAll('[data-del]').forEach(c=>c.onclick=()=>{P.todos=P.todos.filter(y=>y.id!=c.dataset.del);save();drawT()})};
  main.querySelector('#plAdd').onclick=()=>{const tp=main.querySelector('#plTp').value.trim();if(!tp)return toast(kk()?'Тақырыпты жазыңыз':'Введите тему');P.lessons.push({id:Date.now(),d:+main.querySelector('#plD').value,t:main.querySelector('#plT').value,c:main.querySelector('#plC').value,tp});save();drawW();main.querySelector('#plTp').value=''};
  main.querySelector('#tdA').onclick=()=>{const tx=main.querySelector('#tdT').value.trim();if(!tx)return;P.todos.push({id:Date.now(),t:tx,d:main.querySelector('#tdD').value,done:false});save();drawT();main.querySelector('#tdT').value=''};
  main.querySelector('#plAI').onclick=async()=>{const box=main.querySelector('#plOut');const sum=days.map((d,i)=>d+': '+P.lessons.filter(l=>l.d===i).map(l=>`${l.t} ${l.c} «${l.tp}»`).join('; ')).join('\n');const td=P.todos.filter(x=>!x.done).map(x=>`- ${x.t}${x.d?' (мерзімі '+x.d+')':''}`).join('\n');
    const r=await AI.run(box,`Мен ${App.subjName()} мұғалімімін. Апталық кестем:\n${sum}\nОрындалмаған істер:\n${td||'жоқ'}\nМаған: 1) Эйзенхауэр матрицасы бойынша басымдықтар, 2) күн сайын сабаққа дайындалуға және құжаттарға уақыт бөлу ұсынысы, 3) ЖИ-мен уақыт үнемдеуге болатын 3 нақты іс, 4) қысқа демалыс кеңесі. Қысқа, кестемен. ${AI.langName()} тілінде.`);if(r)box.innerHTML=md(r)};
  drawW();drawT();
};

/* ================= ЖАҢАЛЫҚТАР МЕН ҚҰЖАТТАР ================= */
Pages.news=function(main){
  const notes=Store.get('notes',[]);
  main.innerHTML=`<div class="grid g2"><div class="card"><h3>🏛 ${kk()?'Ресми дереккөздер':'Официальные источники'}</h3><p>${kk()?'Жаңа бұйрықтар мен нормативтік құжаттарды тек ресми сайттардан тексеріңіз.':'Проверяйте новые приказы и НПА только на официальных сайтах.'}</p><div class="tools-list grid" style="gap:8px;margin-top:12px">${OFFICIAL.map(o=>`<a href="${o[2]}" target="_blank" rel="noopener"><span class="ti">${o[0]}</span><span>${esc(L(o[1]))}<small>${esc(o[2].replace('https://',''))}</small></span></a>`).join('')}</div></div>
  <div class="card"><h3>📄 ${kk()?'Жаңа бұйрықты ЖИ-мен түсіну':'Разобрать приказ с ИИ'}</h3><p>${kk()?'Ресми сайттан бұйрық мәтінін көшіріп, ЖИ-студияға қойыңыз — ол қысқаша мазмұнын, мұғалімге қатысты талаптарды, мерзімдерді және чек-лист жасап береді.':'Скопируйте текст приказа — ИИ выделит суть, требования, сроки и чек-лист.'}</p><div class="btn-row"><button class="btn" onclick="App.go('studio/doc')">📄 ${kk()?'Құжатты түсіндіру':'Разобрать документ'}</button></div>
  <div class="note" style="margin-top:14px">⚠️ ${kk()?'ЖИ заңгер емес. Маңызды шешім алдында түпнұсқа мәтін мен әкімшілікке жүгініңіз.':'ИИ не юрист. Перед важным решением сверяйтесь с оригиналом и администрацией.'}</div></div></div>
  <h2 class="section-title">📌 ${kk()?'Менің жазбаларым және хабарландырулар':'Мои заметки и объявления'}</h2>
  <div class="card"><div class="chat-input"><input class="inp" id="ntT" placeholder="${kk()?'мысалы: 15 желтоқсанға дейін ТЖБ спецификациясын тапсыру':'например: до 15 декабря сдать спецификацию СОЧ'}"><button class="btn" id="ntA">📌</button></div><div id="ntL" style="margin-top:10px"></div></div>`;
  const draw=()=>{main.querySelector('#ntL').innerHTML=notes.map((n,i)=>`<div class="todo"><span>📌</span><span style="flex:1">${esc(n.t)}</span><small style="color:var(--muted)">${new Date(n.d).toLocaleDateString()}</small><span style="cursor:pointer;opacity:.5" data-i="${i}">✕</span></div>`).join('')||`<p style="color:var(--muted)">—</p>`;
    main.querySelectorAll('#ntL [data-i]').forEach(x=>x.onclick=()=>{notes.splice(+x.dataset.i,1);Store.set('notes',notes);draw()})};
  main.querySelector('#ntA').onclick=()=>{const v=main.querySelector('#ntT').value.trim();if(!v)return;notes.unshift({t:v,d:Date.now()});Store.set('notes',notes);main.querySelector('#ntT').value='';draw()};draw();
};

/* ================= ҚҰРАЛДАР КАТАЛОГЫ ================= */
Pages.tools=function(main){
  main.innerHTML=`<input class="inp" id="tlS" placeholder="🔎 ${kk()?'Іздеу: видео, 3D, ойын...':'Поиск: видео, 3D, игра...'}" style="max-width:420px">
  <div class="note info" style="margin-top:12px">💡 ${kk()?'Сыртқы сервистерді қолданғанда «ЖИ қауіпсіздігі» ережелерін сақтаңыз: оқушылардың дербес деректері мен фотосын жүктемеңіз.':'Используя внешние сервисы, соблюдайте правила безопасности: не загружайте персональные данные и фото учеников.'}</div><div id="tlB"></div>`;
  const draw=q=>{q=(q||'').toLowerCase();main.querySelector('#tlB').innerHTML=TOOLS.map(c=>{const it=c.items.filter(x=>!q||(x[1]+L(x[3])+L(c.c)).toLowerCase().includes(q));return it.length?`<h2 class="section-title">${esc(L(c.c))}</h2><div class="tools-list grid g3" style="gap:10px">${it.map(x=>`<a href="${x[2]}" target="_blank" rel="noopener"><span class="ti">${x[0]}</span><span><b>${esc(x[1])}</b><small>${esc(L(x[3]))}</small></span></a>`).join('')}</div>`:''}).join('')};
  main.querySelector('#tlS').oninput=e=>draw(e.target.value);draw();
};

/* ================= ЖИ-АНИМАЦИЯ ================= */
Pages.anim=function(main){
  const ex=(kk()?{informatics:['Екілік санау жүйесі','Алгоритм: сұрыптау','Деректердің желі арқылы жүруі'],math:['Пифагор теоремасы','Бөлшектерді қосу','Функция графигі'],physics:['Маятник тербелісі','Электр тізбегі','Жарықтың сынуы'],chemistry:['Молекулалардың қозғалысы','Тотығу реакциясы','Ерітінді түзілуі'],biology:['Жүрек жұмысы','Фотосинтез','Жасушаның бөлінуі (митоз)'],geography:['Жер мен Ай қозғалысы','Жанартау атқылауы','Желдің пайда болуы'],history:['Ұлы Жібек жолы керуені','Қазақ хандығының құрылуы','Киіз үй құрастыру'],primary:['Су айналымы','Жыл мезгілдері','Көбейту кестесі']}:{informatics:['Двоичная система','Алгоритм сортировки','Путь данных по сети'],math:['Теорема Пифагора','Сложение дробей','График функции'],physics:['Колебания маятника','Электрическая цепь','Преломление света'],chemistry:['Движение молекул','Реакция окисления','Образование раствора'],biology:['Работа сердца','Фотосинтез','Митоз'],geography:['Движение Земли и Луны','Извержение вулкана','Образование ветра'],history:['Караван Шёлкового пути','Образование Казахского ханства','Сборка юрты'],primary:['Круговорот воды','Времена года','Таблица умножения']});
  const p=App.profile();const chips=ex[p.subject]||(kk()?['Су айналымы','Күн жүйесі','Пифагор теоремасы','Жүрек жұмысы']:['Круговорот воды','Солнечная система','Теорема Пифагора','Работа сердца']);
  main.innerHTML=`<div class="hero" style="margin-bottom:18px"><h1>🎬 ${kk()?'ЖИ-анимация және интерактивті симуляция':'ИИ-анимация и интерактивная симуляция'}</h1><p>${kk()?'Кез келген тақырыпты жазыңыз — ЖИ тақтада көрсетуге болатын қозғалатын түсіндірме-анимация (батырмалары бар симуляция) жасайды. Бейне емес, тірі интерактив!':'Напишите любую тему — ИИ создаст движущуюся анимацию-объяснение с кнопками управления. Не видео, а живой интерактив!'}</p><div class="big-emoji">🎬</div></div>
  <div class="card"><div class="form"><div class="row"><label class="f">${t('topic')}<input class="inp" id="anT" placeholder="${esc(chips[0])}"></label><label class="f">${t('grade')}<select class="inp" id="anG">${GRADES.map(g=>`<option ${g==(p.grades||[])[0]?'selected':''}>${g}</option>`).join('')}</select></label>
  <label class="f">${kk()?'Түрі':'Тип'}<select class="inp" id="anK"><option value="anim">${kk()?'Түсіндірме анимация (кезеңдермен)':'Анимация-объяснение (по шагам)'}</option><option value="sim">${kk()?'Интерактивті симуляция (жүгірткілермен)':'Интерактивная симуляция (ползунки)'}</option><option value="game">${kk()?'Мини-ойын / тренажер':'Мини-игра / тренажёр'}</option></select></label></div>
  <div class="chips">${chips.map(c=>`<span class="chip" data-c="${esc(c)}">${esc(c)}</span>`).join('')}</div>
  <div class="btn-row"><button class="btn" id="anGo">✨ ${kk()?'Анимация жасау':'Создать анимацию'}</button></div></div></div>
  <div id="anOut" style="margin-top:18px"></div>`;
  main.querySelectorAll('[data-c]').forEach(c=>c.onclick=()=>main.querySelector('#anT').value=c.dataset.c);
  main.querySelector('#anGo').onclick=async()=>{const topic=main.querySelector('#anT').value.trim()||chips[0],g=main.querySelector('#anG').value,k=main.querySelector('#anK').value;
    const kind={anim:'кезең-кезеңімен ойнатылатын түсіндірме-анимация (Алға/Артқа/Ойнату батырмалары, әр кезеңде қысқа түсіндірме мәтіні)',sim:'интерактивті симуляция: параметрлерді жүгірткімен (range) өзгертсе, нәтиже тірідей өзгереді, сандық мәндер көрсетіледі',game:'тақырып бойынша қызықты мини-ойын немесе тренажер (ұпай, кері байланыс, қайта бастау)'}[k];
    const prompt=`Сен білім беру анимацияларын жасайтын шебер frontend-әзірлеушісің. ${g}-сынып оқушыларына «${topic}» тақырыбын (${App.subjName()} пәні) түсіндіретін ${kind} жаса.
Талаптар: бір ғана толық HTML файл (<!DOCTYPE html> бастап), барлық CSS және JavaScript ішінде; сыртқы кітапхана, сурет, шрифт, сілтеме ҚОЛДАНБА; Canvas немесе SVG қолдан; түрлі-түсті, заманауи, үлкен әріптер (интерактивті тақтада көрінетіндей), адаптивті (16:9); анимация тегіс (requestAnimationFrame); барлық жазулар ${AI.langName()} тілінде; ғылыми тұрғыдан дұрыс болсын; жоғарыда тақырып атауы. localStorage, fetch, alert қолданба.
Жауапта тек HTML кодын \`\`\`html блогында қайтар.`;
    const out=main.querySelector('#anOut');const r=await AI.run(out,prompt,{temperature:.7,maxTokens:30000});if(!r)return;
    let html=(r.match(/```html\s*([\s\S]*?)```/i)||r.match(/```\s*([\s\S]*?)```/)||[null,r])[1].trim();if(!/<html|<body|<canvas|<svg/i.test(html))return out.innerHTML=`<div class="note">${kk()?'ЖИ дұрыс код қайтармады. Қайталап көріңіз.':'ИИ вернул некорректный код. Попробуйте снова.'}</div>`;
    out.innerHTML=`<div class="out-tools" style="border:0"><button class="btn sm" id="anFs">⛶ ${t('fullscreen')}</button><button class="btn sm ghost" id="anDl">💾 ${kk()?'HTML жүктеу':'Скачать HTML'}</button><button class="btn sm ghost" id="anRe">↺ ${t('regenerate')}</button></div><iframe class="anim-frame" sandbox="allow-scripts" id="anF"></iframe><p style="color:var(--muted);font-size:12.5px">⚠️ ${kk()?'ЖИ жасаған анимацияны сабаққа дейін тексеріп шығыңыз.':'Проверьте анимацию ИИ перед уроком.'}</p>`;
    const fr=out.querySelector('#anF');fr.srcdoc=html;
    out.querySelector('#anFs').onclick=()=>fr.requestFullscreen&&fr.requestFullscreen();
    out.querySelector('#anRe').onclick=()=>main.querySelector('#anGo').click();
    out.querySelector('#anDl').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html'}));a.download=topic.replace(/[\\/:*?"<>|]/g,'')+'.html';a.click()}};
};
})();
