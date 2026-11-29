/* ===== Негізгі қосымша: маршрут, навигация, беттер ===== */
window.Pages=window.Pages||{};
const NAV=[
 ['g_main',[['home','🏠'],['planner','🗓️']]],
 ['g_create',[['studio','✨'],['games','🎲'],['lab','🧊'],['anim','🎬']]],
 ['g_grow',[['courses','🧭'],['attest','🏅'],['speech','🗣️']]],
 ['g_more',[['safety','🛡️'],['news','📰'],['tools','🧰'],['settings','⚙️']]],
];
window.App={
  profile(){return Store.get('profile',null)||{}},
  subj(){const p=this.profile();return SUBJECTS.find(s=>s.id===p.subject)||SUBJECTS[SUBJECTS.length-1]},
  subjName(){return L(this.subj().n)},
  theme(){const s=this.subj();const r=document.documentElement.style;r.setProperty('--accent',s.c1);r.setProperty('--accent2',s.c2);r.setProperty('--accent-soft',hexA(s.c1,.12))},
  go(route){if(location.hash==='#/'+route)this.render();else location.hash='#/'+route},
  modal(html){document.getElementById('modalBody').innerHTML=html;document.getElementById('modal').classList.remove('hidden')},
  closeModal(silent){document.getElementById('modal').classList.add('hidden');const f=this._onModalClose;this._onModalClose=null;if(!silent&&f)f()},
  setLang(l){LANG=l;localStorage.setItem('uz_lang',l);document.documentElement.lang=l==='ru'?'ru':'kk';this.chrome();this.render()},
  chrome(){
    document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));
    document.getElementById('nav').innerHTML=NAV.map(([g,items])=>`<div class="nav-group">${t(g)}</div>`+items.map(([id,ic])=>`<div class="nav-item" data-r="${id}"><span class="ic">${ic}</span>${t(id)}</div>`).join('')).join('');
    document.querySelectorAll('.nav-item').forEach(n=>n.onclick=()=>{document.getElementById('sidebar').classList.remove('open');this.go(n.dataset.r)});
    document.querySelectorAll('.lang-switch button').forEach(b=>{b.classList.toggle('on',b.dataset.lang===LANG);b.onclick=()=>this.setLang(b.dataset.lang)});
    const st=document.getElementById('aiStatus');st.className='ai-status'+(AI.hasKey()?' ok':'');st.innerHTML=`<span class="dot"></span>${AI.hasKey()?t('aiOn')+' · Gemini':t('aiOff')}`;
    const s=this.subj(),p=this.profile();document.getElementById('subjectChip').textContent=p.subject?`${s.e} ${L(s.n)}`:'';
  },
  render(){
    if(this._engine){this._engine.destroy();this._engine=null}
    if(window.speechSynthesis)speechSynthesis.cancel();
    this.closeModal(true);if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
    const parts=(location.hash.replace(/^#\/?/,'')||'home').split('/');const page=parts[0],sub=parts.slice(1).join('/');
    const main=document.getElementById('main');
    if(!this.profile().subject&&page!=='settings'){document.getElementById('pageTitle').textContent='Ustaz AI';main.innerHTML='';return Pages.onboarding(main)}
    document.querySelectorAll('.nav-item').forEach(n=>n.classList.toggle('active',n.dataset.r===page));
    document.getElementById('pageTitle').textContent=t(page);
    main.innerHTML='';window.scrollTo(0,0);
    (Pages[page]||Pages.home)(main,sub);
  }
};
function hexA(h,a){h=h.replace('#','');const n=parseInt(h,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}
const kk=()=>LANG!=='ru';

/* ---------- Танысу ---------- */
Pages.onboarding=function(main,editing){
  const p=Object.assign({grades:[]},App.profile());
  main.innerHTML=`<div class="onb"><div class="hero" style="margin-bottom:20px"><h1>👋 ${t('onbTitle')}</h1><p>${t('onbText')}</p><div class="big-emoji">🎓</div>
  <div class="hero-actions"><button class="btn glass sm" onclick="App.setLang('kk')">Қазақша</button><button class="btn glass sm" onclick="App.setLang('ru')">Русский</button></div></div>
  <div class="card"><div class="form"><div class="row"><label class="f">${t('yourName')}<input class="inp" id="obN" value="${esc(p.name||'')}" placeholder="${kk()?'мысалы: Ынтымақ':'например: Айгуль'}"></label><label class="f">${t('school')}<input class="inp" id="obS" value="${esc(p.school||'')}"></label></div>
  <label class="f">${t('yourSubject')}</label><div class="subj-grid" id="obSub">${SUBJECTS.map(s=>`<div class="subj ${s.id===p.subject?'on':''}" style="--c:${s.c1}" data-id="${s.id}"><div class="e">${s.e}</div><div class="n">${esc(L(s.n))}</div></div>`).join('')}</div>
  <label class="f">${t('yourGrades')}</label><div class="chips" id="obG">${GRADES.map(g=>`<span class="chip ${p.grades.includes(g)?'on':''}" data-g="${g}">${g==='0'?(kk()?'Даярлық':'Предшкола'):g+(kk()?'-сынып':' класс')}</span>`).join('')}</div>
  <div class="btn-row"><button class="btn" id="obGo" style="padding:13px 26px;font-size:15px">${editing?'💾 '+t('save'):'🚀 '+t('start')}</button></div></div></div></div>`;
  main.querySelectorAll('.subj').forEach(el=>el.onclick=()=>{main.querySelectorAll('.subj').forEach(x=>x.classList.remove('on'));el.classList.add('on');p.subject=el.dataset.id;const s=SUBJECTS.find(x=>x.id===p.subject);document.documentElement.style.setProperty('--accent',s.c1);document.documentElement.style.setProperty('--accent2',s.c2);document.documentElement.style.setProperty('--accent-soft',hexA(s.c1,.12))});
  main.querySelectorAll('#obG .chip').forEach(c=>c.onclick=()=>{c.classList.toggle('on');const g=c.dataset.g;p.grades=p.grades.includes(g)?p.grades.filter(x=>x!==g):[...p.grades,g].sort((a,b)=>a-b)});
  main.querySelector('#obGo').onclick=()=>{p.name=main.querySelector('#obN').value.trim();p.school=main.querySelector('#obS').value.trim();if(!p.subject)return toast(kk()?'Пәніңізді таңдаңыз':'Выберите предмет');if(!p.grades.length)p.grades=['5'];
    Store.set('profile',p);App.theme();App.chrome();toast('✅');App.go(editing?'settings':'home')};
};

/* ---------- Басты бет ---------- */
Pages.home=function(main){
  const p=App.profile(),s=App.subj();const today=(new Date().getDay()+6)%7;
  const plan=Store.get('plan',{lessons:[],todos:[]});const ls=plan.lessons.filter(l=>l.d===today).sort((a,b)=>a.t.localeCompare(b.t));
  const done=Object.keys(Store.get('done',{})).length,tests=Store.get('attest',[]).length,tip=TIPS[new Date().getDate()%TIPS.length];
  const hour=new Date().getHours();const greet=kk()?(hour<12?'Қайырлы таң':hour<18?'Қайырлы күн':'Қайырлы кеш'):(hour<12?'Доброе утро':hour<18?'Добрый день':'Добрый вечер');
  const quick=[['studio/qmzh','📝',kk()?'ҚМЖ жасау':'Создать КСП'],['studio/bzhb','📊',kk()?'БЖБ / ТЖБ':'СОР / СОЧ'],['studio/worksheet','🧾',kk()?'Жұмыс парағы':'Рабочий лист'],['games/board','🎲',kk()?'Монополия-ойын':'Игра-монополия'],['games/book','📖',kk()?'Анимациялық кітапша':'Анимир. книжка'],['lab/'+s.labs[0],LABS[s.labs[0]].e,L(LABS[s.labs[0]].n)],['anim','🎬',kk()?'ЖИ-анимация':'ИИ-анимация'],['games/groups','👥',kk()?'Топқа бөлу':'Деление на группы']];
  main.innerHTML=`${!AI.hasKey()?`<div class="note" style="margin-bottom:16px">🔑 <b>${kk()?'ЖИ-функцияларды қосу үшін тегін Gemini кілтін енгізіңіз (2 минут).':'Чтобы включить ИИ-функции, введите бесплатный ключ Gemini (2 минуты).'}</b> <a href="#/settings">${t('goSettings')} →</a> ${kk()?'Кілтсіз де ойындар, 3D зертхана, тренажерлер жұмыс істейді.':'Игры, 3D и тренажёры работают и без ключа.'}</div>`:''}
  <div class="hero"><h1>${greet}, ${esc(p.name||t('hello'))}! ${s.e}</h1><p>${t('heroText')}</p><div class="hero-actions"><button class="btn white" onclick="App.go('studio')">✨ ${t('studio')}</button><button class="btn glass" onclick="App.go('courses')">🧭 ${t('courses')}</button></div><div class="big-emoji">${s.e}</div></div>
  <h2 class="section-title">⚡ ${t('quick')}</h2><div class="grid g4">${quick.map(q=>`<div class="card tile" onclick="App.go('${q[0]}')"><div class="emoji">${q[1]}</div><h3>${esc(q[2])}</h3></div>`).join('')}</div>
  <div class="grid g3" style="margin-top:22px">
   <div class="card"><h3>🗓️ ${t('todayLessons')}</h3>${ls.length?ls.map(l=>`<div class="lesson" style="margin-top:8px"><b>${esc(l.t)} · ${esc(l.c)}</b>${esc(l.tp)}</div>`).join(''):`<p style="margin:8px 0">${t('noLessons')}</p>`}<div class="btn-row"><button class="btn sm ghost" onclick="App.go('planner')">${t('openPlanner')} →</button></div></div>
   <div class="card"><h3>📈 ${t('myProgress')}</h3><div class="grid g2" style="margin-top:12px;gap:10px"><div class="stat"><b>${done}/${MODULES.length}</b><span>${t('modulesDone')}</span></div><div class="stat"><b>${tests}</b><span>${t('testsTaken')}</span></div></div><div class="progress" style="margin-top:12px"><div style="width:${done/MODULES.length*100}%"></div></div><div class="btn-row"><button class="btn sm ghost" onclick="App.go('courses')">${t('courses')} →</button></div></div>
   <div class="card" style="background:linear-gradient(135deg,var(--accent-soft),#fff)"><h3>💡 ${t('tipDay')}</h3><p style="color:var(--text);font-size:15px;margin-top:8px">${esc(L(tip))}</p></div></div>
  <h2 class="section-title">🧊 ${kk()?'Сіздің пәніңізге 3D көрнекілік':'3D-наглядность для вашего предмета'}</h2><div class="grid g3">${s.labs.map(id=>`<div class="card tile" onclick="App.go('lab/${id}')"><div class="emoji">${LABS[id].e}</div><h3>${esc(L(LABS[id].n))}</h3><p>${esc(L(LABS[id].s))}</p></div>`).join('')}</div>`;
};

/* ---------- ЖИ-студия ---------- */
Pages.studio=function(main,sub){
  if(sub)return studioForm(main,sub);
  const docs=Store.get('docs',[]);
  main.innerHTML=`<p class="note info">${t('studioIntro')}</p><div class="grid g3" style="margin-top:18px">${STUDIO.map(s=>`<div class="card tile" onclick="App.go('studio/${s.id}')">${s.tag?`<span class="tag">${s.tag}</span>`:''}<div class="emoji">${s.e}</div><h3>${esc(L(s.n))}</h3><p>${esc(L(s.d))}</p></div>`).join('')}</div>
  ${docs.length?`<h2 class="section-title">🗂 ${kk()?'Соңғы құжаттарым':'Мои последние документы'}</h2><div class="card">${docs.map((d,i)=>`<div class="todo"><span>${(STUDIO.find(s=>s.id===d.k)||{}).e||'📄'}</span><span style="flex:1;cursor:pointer" data-open="${i}"><b>${esc(d.title)}</b></span><small style="color:var(--muted)">${new Date(d.d).toLocaleDateString()}</small><span style="cursor:pointer;opacity:.5" data-del="${i}">✕</span></div>`).join('')}</div>`:''}`;
  main.querySelectorAll('[data-open]').forEach(x=>x.onclick=()=>{const d=docs[+x.dataset.open];main.innerHTML=`<button class="btn sm ghost" onclick="App.go('studio')">← ${t('back')}</button><div id="stOut"></div>`;showOutput(main.querySelector('#stOut'),d.k,d.content,d.title,d.prompt)});
  main.querySelectorAll('[data-del]').forEach(x=>x.onclick=()=>{docs.splice(+x.dataset.del,1);Store.set('docs',docs);App.go('studio')});
};
function studioForm(main,id){
  const tp=STUDIO.find(s=>s.id===id);if(!tp)return App.go('studio');
  const p=App.profile(),pre=App.prefill||{};App.prefill=null;
  const field=k=>{const f=FIELD_DEF[k];const lab=L(f.l)+(f.req?' *':'');
    if(f.t==='grade')return `<label class="f">${lab}<select class="inp" data-f="${k}">${GRADES.map(g=>`<option ${g==(pre.grade||(p.grades||[])[0])?'selected':''}>${g}</option>`).join('')}</select></label>`;
    if(f.t==='select')return `<label class="f">${lab}<select class="inp" data-f="${k}">${f.o.map(o=>`<option>${esc(o)}</option>`).join('')}</select></label>`;
    if(f.t==='area')return `<label class="f" style="grid-column:1/-1">${lab}<textarea class="inp" data-f="${k}" style="${f.big?'min-height:220px':''}"></textarea></label>`;
    return `<label class="f" ${k==='topic'?'style="grid-column:span 2"':''}>${lab}<input class="inp" data-f="${k}" value="${esc(k==='topic'?pre.topic||'':'')}"></label>`};
  main.innerHTML=`<button class="btn sm ghost" onclick="App.go('studio')">← ${t('studio')}</button>
  <div class="card" style="margin-top:14px"><div style="display:flex;gap:14px;align-items:center;margin-bottom:16px"><div class="tile"><div class="emoji" style="margin:0">${tp.e}</div></div><div><h2 style="margin:0">${esc(L(tp.n))}</h2><p>${esc(L(tp.d))} · ${esc(App.subjName())}</p></div></div>
  <div class="form"><div class="row">${tp.f.map(field).join('')}</div><div class="btn-row"><button class="btn" id="stGo">✨ ${t('generate')}</button></div></div></div><div id="stOut"></div>`;
  main.querySelector('#stGo').onclick=async()=>{
    const v={subject:App.subjName(),langName:AI.langName()};let miss=false;
    main.querySelectorAll('[data-f]').forEach(el=>{v[el.dataset.f]=el.value.trim();if(FIELD_DEF[el.dataset.f].req&&!el.value.trim())miss=true});
    if(miss)return toast(kk()?'Міндетті өрістерді толтырыңыз (*)':'Заполните обязательные поля (*)');
    const prompt=tp.p(v);const out=main.querySelector('#stOut');out.className='out';
    const r=await AI.run(out,prompt,{json:!!tp.json,temperature:.7});if(!r)return;
    const title=`${L(tp.n)}: ${v.topic||v.purpose||v.question||''}`.slice(0,80);
    const docs=Store.get('docs',[]);docs.unshift({k:id,title,content:r,prompt,d:Date.now()});Store.set('docs',docs.slice(0,20));
    showOutput(out,id,r,title,prompt);
  };
}
function showOutput(out,id,content,title,prompt){
  out.className='out';let html;
  if(id==='worksheet'){try{html=worksheetHTML(AI.parseJSON(content))}catch(e){html=md(content)}}else html=md(content);
  out.innerHTML=`<div class="out-tools"><button class="btn sm" data-a="print">🖨 ${t('print')}</button><button class="btn sm ghost" data-a="word">📄 ${t('word')}</button><button class="btn sm ghost" data-a="copy">📋 ${t('copy')}</button>${prompt?`<button class="btn sm ghost" data-a="prompt">💬 ${t('copyPrompt')}</button>`:''}${document.getElementById('stGo')?`<button class="btn sm ghost" data-a="re">↺ ${t('regenerate')}</button>`:''}</div>
  <div class="note" style="margin-bottom:14px;font-size:12.5px">⚠️ ${kk()?'ЖИ нәтижесін тексеріп, сыныбыңызға бейімдеңіз. Фактілер мен оқу мақсаттарының кодтарын бағдарламамен салыстырыңыз.':'Проверьте результат ИИ и адаптируйте под класс. Сверьте факты и коды целей с программой.'}</div><div class="md ws" id="outC">${html}</div>`;
  out.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=b.dataset.a,c=out.querySelector('#outC');
    if(a==='print')Export.print(c.innerHTML,title);if(a==='word')Export.word(c.innerHTML,title);if(a==='copy')copyText(c.innerText);if(a==='prompt')copyText(prompt);if(a==='re')document.getElementById('stGo').click()});
}
function worksheetHTML(d){
  const p=App.profile();
  const lines=n=>Array(n).fill('<div class="ws-lines"></div>').join('');
  const task=(tk,i)=>{let b='';
    if(tk.type==='match'){const R=shuffle(tk.right||[]);b=`<table><tr><th style="width:45%">A</th><th style="width:10%"></th><th>B</th></tr>${(tk.left||[]).map((l,k)=>`<tr><td>${k+1}. ${esc(l)}</td><td></td><td>${'абвгдежз'[k]||k}) ${esc(R[k]||'')}</td></tr>`).join('')}</table>`}
    else if(tk.type==='fill')b=`<ol>${(tk.items||[]).map(x=>`<li style="margin:8px 0">${esc(x).replace(/_{2,}/g,'<span style="display:inline-block;min-width:90px;border-bottom:1.5px solid #555"></span>')}</li>`).join('')}</ol>`;
    else if(tk.type==='truefalse')b=`<table><tr><th>${kk()?'Тұжырым':'Утверждение'}</th><th style="width:70px">${kk()?'Ақиқат':'Верно'}</th><th style="width:70px">${kk()?'Жалған':'Неверно'}</th></tr>${(tk.items||[]).map(x=>`<tr><td>${esc(x)}</td><td></td><td></td></tr>`).join('')}</table>`;
    else if(tk.type==='choice')b=(tk.questions||[]).map((q,k)=>`<p style="margin:8px 0 4px"><b>${k+1}. ${esc(q.q)}</b></p><div style="display:flex;gap:18px;flex-wrap:wrap">${(q.o||[]).map((o,j)=>`<span>☐ ${'ABCD'[j]}) ${esc(o)}</span>`).join('')}</div>`).join('');
    else if(tk.type==='draw')b=`<div style="height:170px;border:2px dashed #ccc;border-radius:14px"></div>`;
    else b=(tk.items||[]).map((x,k)=>`<p style="margin:8px 0 2px"><b>${k+1}.</b> ${esc(x)}</p>${lines(2)}`).join('')||lines(4);
    return `<div class="ws-task"><h4><span class="ws-num">${i+1}</span>${esc(tk.title||'')}</h4><p style="color:#555;margin:0 0 8px;font-style:italic">${esc(tk.instruction||'')}</p>${b}</div>`};
  return `<div class="ws-head"><div><h1 style="margin:0">${esc(d.title||'')}</h1><div style="color:#666">${esc(App.subjName())}</div></div><div style="text-align:right;font-size:13px">${kk()?'Аты-жөні':'ФИ'}: ____________________<br>${kk()?'Сынып':'Класс'}: _______ ${kk()?'Күні':'Дата'}: _______</div></div>
  ${d.intro?`<blockquote>${esc(d.intro)}</blockquote>`:''}${(d.tasks||[]).map(task).join('')}
  ${d.selfcheck&&d.selfcheck.length?`<div class="ws-task"><h4>🪞 ${kk()?'Өзімді бағалаймын':'Самооценка'}</h4>${d.selfcheck.map(s=>`<div>☐ ${esc(s)} 😀 🙂 😐</div>`).join('')}</div>`:''}
  ${d.answers&&d.answers.length?`<details class="no-print" style="margin-top:14px"><summary style="cursor:pointer;font-weight:700">🔑 ${kk()?'Жауап кілті (мұғалімге)':'Ключ ответов (учителю)'}</summary><ol>${d.answers.map(a=>`<li>${esc(a)}</li>`).join('')}</ol></details>`:''}`;
}

/* ---------- Ойын студиясы ---------- */
Pages.games=function(main,sub){
  if(sub)return Games.open(sub,main);
  main.innerHTML=`<p class="note info">${t('gamesIntro')}</p><div class="grid g3" style="margin-top:18px">${GAMES.map(g=>`<div class="card tile" onclick="App.go('games/${g.id}')">${g.tag?`<span class="tag">${g.tag} ${kk()?'Тренд':'Тренд'}</span>`:''}<div class="emoji">${g.e}</div><h3>${esc(L(g.n))}</h3><p>${esc(L(g.d))}</p></div>`).join('')}</div>`;
};

/* ---------- 3D зертхана ---------- */
Pages.lab=function(main,sub){
  const s=App.subj();
  if(!sub||!LABS[sub]){const ids=[...new Set(s.labs.concat(Object.keys(LABS)))];
    main.innerHTML=`<p class="note info">${t('labIntro')} ${kk()?'Барлығы браузерде, интернетсіз де жұмыс істейді.':'Всё работает в браузере, даже без интернета.'}</p><div class="grid g3" style="margin-top:18px">${ids.map(id=>`<div class="card tile" onclick="App.go('lab/${id}')">${s.labs.includes(id)?`<span class="tag">${kk()?'Сіздің пәніңіз':'Ваш предмет'}</span>`:''}<div class="emoji">${LABS[id].e}</div><h3>${esc(L(LABS[id].n))}</h3><p>${esc(L(LABS[id].s))} · ${LABS[id].mode==='fps'?(kk()?'ішінде жүру':'прогулка внутри'):(kk()?'айналдыру':'вращение')}</p></div>`).join('')}</div>
    <div class="card" style="margin-top:20px"><h3>🌐 ${kk()?'Тағы да 3D ресурстар':'Ещё 3D-ресурсы'}</h3><p>${kk()?'Дайын 3D модельдер мен симуляциялар: Sketchfab (тарихи артефактілер, анатомия), PhET (физика, химия), GeoGebra 3D, Google Earth.':'Готовые 3D-модели и симуляции: Sketchfab, PhET, GeoGebra 3D, Google Earth.'}</p><div class="btn-row"><button class="btn sm ghost" onclick="App.go('tools')">🧰 ${t('tools')}</button><button class="btn sm ghost" onclick="App.go('anim')">🎬 ${kk()?'Кез келген тақырыпқа ЖИ-анимация':'ИИ-анимация на любую тему'}</button></div></div>`;return}
  const lab=LABS[sub];
  main.innerHTML=`<div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;flex-wrap:wrap"><button class="btn sm ghost" onclick="App.go('lab')">← ${t('lab')}</button><h2 style="margin:0;font-size:20px">${lab.e} ${esc(L(lab.n))}</h2></div>
  <div class="lab-stage" id="lbS"><canvas id="lbC"></canvas><div class="lab-ctrl" id="lbCtrl"></div><div class="lab-info" id="lbI"></div>
  <div class="lab-hint">${lab.mode==='fps'?(kk()?'🖱 сүйреп қарау · W A S D / ↑↓←→ жүру':'🖱 тяните — обзор · W A S D / стрелки — движение'):(kk()?'🖱 сүйреп айналдыру · дөңгелекпен жақындату · басып ақпарат алу':'🖱 тяните — вращение · колесо — масштаб · клик — инфо')}</div>
  ${lab.mode==='fps'?`<div class="dpad"><span></span><button data-h="f">▲</button><span></span><button data-h="tl">⟲</button><button data-h="b">▼</button><button data-h="tr">⟳</button></div>`:''}</div><div id="lbBelow"></div>`;
  const info=main.querySelector('#lbI');
  const ui={info:(tt,h)=>{info.innerHTML=`<h4>${esc(tt)}</h4><div>${h}</div>`;info.style.display=''}};
  const E=new Mini3D(main.querySelector('#lbC'),Object.assign({mode:lab.mode,stars:lab.mode==='orbit'||sub==='timeline'?500:0},lab.opt));App._engine=E;
  main.querySelectorAll('.dpad button').forEach(b=>{const on=e=>{e.preventDefault();E.hold=b.dataset.h},off=()=>E.hold=null;b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointerleave',off)});
  const ctrl=main.querySelector('#lbCtrl'),below=main.querySelector('#lbBelow');
  ctrl.innerHTML=`<button class="btn sm" id="lbFs">⛶</button>`;ctrl.querySelector('#lbFs').onclick=()=>{const st=main.querySelector('#lbS');if(document.fullscreenElement)document.exitFullscreen();else st.requestFullscreen&&st.requestFullscreen()};
  const addBtn=(html,fn)=>{const b=document.createElement('button');b.className='btn sm';b.innerHTML=html;b.onclick=fn;ctrl.appendChild(b);return b};
  if(sub==='atom'){let z=6;const draw=()=>{LabBuild.atom(E,ui,z);below.querySelectorAll('.el').forEach(e=>e.classList.toggle('on',+e.dataset.z===z))};
    below.innerHTML=`<div class="card" style="margin-top:14px"><h3>🧪 ${kk()?'Элементті таңдаңыз':'Выберите элемент'}</h3><div class="ptable">${LabBuild.ELEMENTS.map(e=>`<div class="el" data-z="${e[3]}" style="grid-column:${e[6]};grid-row:${e[5]};background:${LabBuild.elColor(e[6])}" title="${esc(kk()?e[1]:e[2])}">${e[0]}<small>${e[3]}</small></div>`).join('')}</div></div>`;
    below.querySelectorAll('.el').forEach(e=>e.onclick=()=>{z=+e.dataset.z;draw()});draw();}
  else if(sub==='cell'){let plant=false;const draw=()=>LabBuild.cell(E,ui,plant);const b=addBtn('🌿 / 🧫',()=>{plant=!plant;draw()});draw();}
  else if(sub==='geometry'){const kinds=kk()?[['cube','Куб'],['prism','Тікбұрышты параллелепипед'],['pyramid','Пирамида'],['cylinder','Цилиндр'],['cone','Конус'],['sphere','Шар']]:[['cube','Куб'],['prism','Параллелепипед'],['pyramid','Пирамида'],['cylinder','Цилиндр'],['cone','Конус'],['sphere','Шар']];
    const st={kind:'cube',name:kinds[0][1],a:3,h:3,r:1.5};
    below.innerHTML=`<div class="card" style="margin-top:14px"><div class="chips" id="gmK">${kinds.map((k,i)=>`<span class="chip ${i?'':'on'}" data-k="${k[0]}">${k[1]}</span>`).join('')}</div><div class="row" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;margin-top:14px">
    ${[['a','a',1,6,.5],['h','h / b',1,6,.5],['r','r / c',.5,3,.25]].map(x=>`<label class="f">${x[1]} = <b id="gv${x[0]}">${st[x[0]]}</b><input type="range" min="${x[2]}" max="${x[3]}" step="${x[4]}" value="${st[x[0]]}" data-p="${x[0]}"></label>`).join('')}</div></div>`;
    const draw=()=>LabBuild.geometry(E,ui,st);below.querySelectorAll('#gmK .chip').forEach(c=>c.onclick=()=>{below.querySelectorAll('#gmK .chip').forEach(x=>x.classList.remove('on'));c.classList.add('on');st.kind=c.dataset.k;st.name=c.textContent;draw()});
    below.querySelectorAll('input[type=range]').forEach(r=>r.oninput=()=>{st[r.dataset.p]=+r.value;below.querySelector('#gv'+r.dataset.p).textContent=r.value;draw()});draw();}
  else LabBuild[sub](E,ui);
  if(lab.mode==='orbit')addBtn('⟳',()=>{E.autoRotate=E.autoRotate?0:.25});
  below.insertAdjacentHTML('beforeend',`<div class="card" style="margin-top:14px"><h3>🤖 ${kk()?'ЖИ: осы көрнекілікпен сабақ идеясы':'ИИ: идея урока с этой моделью'}</h3><div class="btn-row"><button class="btn sm" id="lbAI">✨ ${kk()?'Сабақ сценарийі және сұрақтар':'Сценарий и вопросы'}</button></div><div id="lbOut" class="md"></div></div>`);
  below.querySelector('#lbAI').onclick=async()=>{const box=below.querySelector('#lbOut');const r=await AI.run(box,`Мұғалім сабақта «${L(lab.n)}» интерактивті 3D моделін (айналдыруға, ішіне кіруге, бөліктерін басып ақпарат алуға болады) көрсетеді. Пән: ${App.subjName()}, сыныптар: ${(App.profile().grades||[]).join(', ')}. Маған: 1) модельді сабақтың қай кезеңінде және қалай көрсету (10 минуттық сценарий), 2) модельді көріп отырып қоятын 8 сұрақ (оңайдан қиынға, жауабымен), 3) топтық тапсырма, 4) рефлексия. ${AI.langName()} тілінде, Markdown.`);if(r)box.innerHTML=md(r)};
};

/* ---------- Баптаулар ---------- */
Pages.settings=function(main){
  const models=Store.get('models',null)||JSON.parse(localStorage.getItem('uz_models')||'[]');const cur=localStorage.getItem('uz_model')||'';
  main.innerHTML=`<div class="grid g2">
  <div class="card"><h3>🔑 ${kk()?'ЖИ қосу: тегін Gemini API кілті':'Подключение ИИ: бесплатный ключ Gemini API'}</h3>
  <ol style="line-height:1.8;padding-left:20px;font-size:14px"><li>${kk()?'Google аккаунтыңызбен кіріңіз:':'Войдите с аккаунтом Google:'} <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a></li><li>${kk()?'«Create API key» батырмасын басыңыз':'Нажмите «Create API key»'}</li><li>${kk()?'Кілтті көшіріп, төменге қойыңыз да «Тексеру» басыңыз':'Скопируйте ключ, вставьте ниже и нажмите «Проверить»'}</li></ol>
  <div class="chat-input"><input class="inp" id="kKey" type="password" value="${esc(AI.key())}" placeholder="AIza..."><button class="btn" id="kChk">✔ ${kk()?'Тексеру':'Проверить'}</button></div>
  <label class="f" style="margin-top:12px">${kk()?'Модель':'Модель'}<select class="inp" id="kModel">${(models.length?models:[cur||'auto']).map(m=>`<option ${m===cur?'selected':''}>${esc(m)}</option>`).join('')}</select></label>
  <div id="kMsg" style="margin-top:10px"></div>
  <div class="note" style="margin-top:12px;font-size:12.5px">🔒 ${kk()?'Кілт тек осы браузерде (localStorage) сақталады, ешқайда жіберілмейді (тек Google API-ге). Ортақ компьютерде жұмыс соңында кілтті өшіріңіз. Тегін деңгейде сұраныс саны шектеулі және Google деректерді өнімін жақсарту үшін қолдануы мүмкін — дербес деректерді жазбаңыз.':'Ключ хранится только в этом браузере (localStorage) и отправляется только в Google API. На общем компьютере удаляйте ключ. На бесплатном уровне есть лимиты, и Google может использовать данные для улучшения продуктов — не вводите персональные данные.'}</div>
  <div class="btn-row"><button class="btn sm danger" id="kDel">🗑 ${kk()?'Кілтті өшіру':'Удалить ключ'}</button></div></div>
  <div class="card"><h3>👤 ${kk()?'Профиль':'Профиль'}</h3><p><b>${esc(App.profile().name||'—')}</b> · ${App.subj().e} ${esc(App.subjName())} · ${(App.profile().grades||[]).join(', ')}</p><div class="btn-row"><button class="btn sm" id="pEdit">✏️ ${kk()?'Өзгерту':'Изменить'}</button></div>
  <h3 style="margin-top:22px">🌐 ${t('lang')}</h3><div class="chips"><span class="chip ${LANG==='kk'?'on':''}" onclick="App.setLang('kk')">Қазақша</span><span class="chip ${LANG==='ru'?'on':''}" onclick="App.setLang('ru')">Русский</span></div>
  <h3 style="margin-top:22px">💾 ${kk()?'Деректер':'Данные'}</h3><p>${kk()?'Жоспар, курстар, нәтижелер осы браузерде сақталады. Басқа компьютерге көшіру үшін экспорттаңыз.':'Планы, курсы и результаты хранятся в браузере. Для переноса — экспорт.'}</p>
  <div class="btn-row"><button class="btn sm ghost" id="dExp">⬇ ${kk()?'Экспорт':'Экспорт'}</button><label class="btn sm ghost" style="cursor:pointer">⬆ ${kk()?'Импорт':'Импорт'}<input type="file" id="dImp" accept=".json" hidden></label><button class="btn sm danger" id="dReset">♻ ${kk()?'Барлығын тазалау':'Сбросить всё'}</button></div></div></div>
  <div class="card" style="margin-top:18px"><h3>ℹ️ Ustaz AI</h3><p>${kk()?'Коучинг: «Жасанды интеллект — мұғалімнің көмекшісі». Мақсаты: білім беруде ЖИ құралдарын қауіпсіз әрі тиімді пайдалану. Қосымша ашық веб-технологиялармен жасалған, GitHub Pages-те тегін жұмыс істейді.':'Коучинг «ИИ — помощник учителя». Цель: безопасное и эффективное использование ИИ в образовании. Работает бесплатно на GitHub Pages.'}</p></div>`;
  const msg=main.querySelector('#kMsg');
  main.querySelector('#kChk').onclick=async()=>{const k=main.querySelector('#kKey').value.trim();if(!k)return;msg.innerHTML=`<div class="loading" style="padding:4px"><div class="spinner"></div></div>`;
    try{const m=await AI.detectModel(k);localStorage.setItem('uz_key',k);const ms=JSON.parse(localStorage.getItem('uz_models')||'[]');main.querySelector('#kModel').innerHTML=ms.map(x=>`<option ${x===m?'selected':''}>${esc(x)}</option>`).join('');
      msg.innerHTML=`<div class="note ok">✅ ${kk()?'Кілт жұмыс істейді! Модель:':'Ключ работает! Модель:'} <b>${esc(m)}</b></div>`;App.chrome()}
    catch(e){msg.innerHTML=`<div class="note">❌ ${esc(e.message)}</div>`}};
  main.querySelector('#kModel').onchange=e=>{if(e.target.value!=='auto')localStorage.setItem('uz_model',e.target.value);toast('✅ '+e.target.value)};
  main.querySelector('#kDel').onclick=()=>{localStorage.removeItem('uz_key');localStorage.removeItem('uz_model');main.querySelector('#kKey').value='';App.chrome();toast('🗑')};
  main.querySelector('#pEdit').onclick=()=>{main.innerHTML='';Pages.onboarding(main,true)};
  main.querySelector('#dExp').onclick=()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('uz_')&&k!=='uz_key')o[k]=localStorage.getItem(k)}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o)],{type:'application/json'}));a.download='ustaz-ai-backup.json';a.click()};
  main.querySelector('#dImp').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(s=>{const o=JSON.parse(s);Object.keys(o).forEach(k=>{if(k.startsWith('uz_'))localStorage.setItem(k,o[k])});location.reload()}).catch(()=>toast('❌'))};
  main.querySelector('#dReset').onclick=()=>{if(!confirm(kk()?'Барлық деректер өшіріледі. Сенімдісіз бе?':'Все данные будут удалены. Уверены?'))return;Object.keys(localStorage).filter(k=>k.startsWith('uz_')).forEach(k=>localStorage.removeItem(k));location.reload()};
};

/* ---------- Іске қосу ---------- */
document.documentElement.lang=LANG==='ru'?'ru':'kk';
App.theme();App.chrome();
window.addEventListener('hashchange',()=>App.render());
document.getElementById('menuBtn').onclick=()=>document.getElementById('sidebar').classList.toggle('open');
document.getElementById('modal').addEventListener('click',e=>{if(e.target.id==='modal')App.closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.getElementById('modal').classList.contains('hidden'))App.closeModal()});
if(window.speechSynthesis)speechSynthesis.getVoices();
App.render();
