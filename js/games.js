/* ===== Ойын студиясы ===== */
(function(){
const TEAM_COLORS=['#ff4d6d','#4dabf7','#51cf66','#fcc419','#be4bdb','#ff922b'];
const TEAM_NAMES={kk:['Жұлдыздар','Бүркіттер','Ғарышкерлер','Тұлпарлар','Данышпандар','Батырлар'],ru:['Звёзды','Орлы','Космонавты','Скакуны','Мудрецы','Батыры']};
const CELL_COLORS=['#ff6b6b','#f06595','#cc5de8','#845ef7','#5c7cfa','#339af0','#22b8cf','#20c997','#51cf66','#94d82d','#fcc419','#ff922b'];
const kk=()=>LANG!=='ru';
const SAMPLE_BOARD={title:{kk:'Информатика: Компьютер әлемі',ru:'Информатика: Мир компьютера'},cells:[
 ['🖥️','Монитор','Монитор','Монитор — енгізу ме, шығару құрылғысы ма?','Монитор — устройство ввода или вывода?','Шығару','Вывода'],
 ['⌨️','Пернетақта','Клавиатура','Пернетақтадан 3 енгізу құрылғысын ата.','Назови 3 устройства ввода, кроме клавиатуры.','Тінтуір, микрофон, сканер...','Мышь, микрофон, сканер...'],
 ['🧠','Процессор','Процессор','Процессордың қызметі қандай?','Какова функция процессора?','Деректерді өңдейді, командаларды орындайды','Обрабатывает данные, выполняет команды'],
 ['💾','Жады','Память','Жедел жады мен ұзақ мерзімді жадының айырмашылығы?','Разница между ОЗУ и долговременной памятью?','RAM өшкенде тазарады, диск сақтайды','ОЗУ очищается при выключении, диск хранит'],
 ['🔢','Бит/Байт','Бит/Байт','1 байт неше бит?','Сколько бит в 1 байте?','8','8'],
 ['🌐','Интернет','Интернет','Браузер дегеніміз не? Мысал келтір.','Что такое браузер? Пример.','Сайттарды ашатын бағдарлама: Chrome, Edge','Программа для сайтов: Chrome, Edge'],
 ['🔐','Құпиясөз','Пароль','Мықты құпиясөздің 3 белгісі?','3 признака надёжного пароля?','Ұзын, әріп+сан+таңба, жеке дерексіз','Длинный, буквы+цифры+символы, без личных данных'],
 ['🐍','Python','Python','print("Сәлем") не шығарады?','Что выведет print("Привет")?','Сәлем','Привет'],
 ['🤖','ЖИ','ИИ','Жасанды интеллектке 2 мысал келтір.','Приведи 2 примера ИИ.','Дауыстық көмекші, аудармашы, чат-бот','Голосовой помощник, переводчик, чат-бот'],
 ['📁','Файл','Файл','.docx, .jpg, .mp3 қандай файлдар?','Что за файлы .docx, .jpg, .mp3?','Мәтін, сурет, дыбыс','Текст, изображение, звук'],
 ['🖱️','Тінтуір','Мышь','Тінтуірдің екі батырмасының айырмашылығы?','Чем отличаются две кнопки мыши?','Сол — таңдау, оң — контекстік мәзір','Левая — выбор, правая — контекстное меню'],
 ['📡','Желі','Сеть','Wi-Fi дегеніміз не?','Что такое Wi-Fi?','Сымсыз желі','Беспроводная сеть'],
 ['🧮','Алгоритм','Алгоритм','Алгоритм деген не? Күнделікті мысал.','Что такое алгоритм? Пример из жизни.','Әрекеттер реті: шай демдеу','Последовательность действий: заварить чай'],
 ['🛡️','Вирус','Вирус','Компьютерді вирустан қалай қорғаймыз?','Как защитить компьютер от вирусов?','Антивирус, белгісіз файлды ашпау','Антивирус, не открывать неизвестные файлы'],
 ['🖨️','Принтер','Принтер','Принтер мен сканердің айырмашылығы?','Разница между принтером и сканером?','Принтер шығарады, сканер енгізеді','Принтер выводит, сканер вводит'],
 ['☁️','Бұлт','Облако','«Бұлттық сақтау» дегеніміз не?','Что такое «облачное хранилище»?','Файлды интернеттегі серверде сақтау','Хранение файлов на серверах в интернете'],
]};
const SAMPLE_QUIZ=[
 ['Қазақстан',{kk:'Қазақстанның елордасы?',ru:'Столица Казахстана?'},{kk:['Алматы','Астана','Шымкент','Атырау'],ru:['Алматы','Астана','Шымкент','Атырау']},1],
 ['Қазақстан',{kk:'Қазақ хандығы қай жылы құрылды?',ru:'В каком году образовано Казахское ханство?'},{kk:['1465','1219','1730','1991'],ru:['1465','1219','1730','1991']},0],
 ['Қазақстан',{kk:'Тәуелсіздік күні?',ru:'День Независимости?'},{kk:['16 желтоқсан','1 мамыр','30 тамыз','22 наурыз'],ru:['16 декабря','1 мая','30 августа','22 марта']},0],
 ['Қазақстан',{kk:'Абай қай жылы туған?',ru:'В каком году родился Абай?'},{kk:['1845','1905','1745','1945'],ru:['1845','1905','1745','1945']},0],
 ['Ғылым',{kk:'Судың химиялық формуласы?',ru:'Химическая формула воды?'},{kk:['CO₂','H₂O','O₂','NaCl'],ru:['CO₂','H₂O','O₂','NaCl']},1],
 ['Ғылым',{kk:'Күнге ең жақын планета?',ru:'Ближайшая к Солнцу планета?'},{kk:['Шолпан','Марс','Меркурий','Жер'],ru:['Венера','Марс','Меркурий','Земля']},2],
 ['Ғылым',{kk:'Фотосинтез кезінде өсімдік не бөледі?',ru:'Что выделяет растение при фотосинтезе?'},{kk:['Оттек','Азот','Көмірқышқыл газ','Сутек'],ru:['Кислород','Азот','Углекислый газ','Водород']},0],
 ['Ғылым',{kk:'Дыбыс қайсысында ең жылдам таралады?',ru:'Где звук распространяется быстрее всего?'},{kk:['Ауада','Суда','Болатта','Вакуумда'],ru:['В воздухе','В воде','В стали','В вакууме']},2],
 ['Математика',{kk:'12 × 12 = ?',ru:'12 × 12 = ?'},{kk:['124','144','132','154'],ru:['124','144','132','154']},1],
 ['Математика',{kk:'Үшбұрыштың ішкі бұрыштарының қосындысы?',ru:'Сумма углов треугольника?'},{kk:['90°','180°','270°','360°'],ru:['90°','180°','270°','360°']},1],
 ['Математика',{kk:'0,5 қандай бөлшекке тең?',ru:'0,5 равно какой дроби?'},{kk:['1/5','1/2','2/5','5/10 емес'],ru:['1/5','1/2','2/5','не 5/10']},1],
 ['Математика',{kk:'Ең кіші жай сан?',ru:'Наименьшее простое число?'},{kk:['0','1','2','3'],ru:['0','1','2','3']},2],
];
const sampleQuiz=()=>SAMPLE_QUIZ.map(x=>({cat:LANG==='ru'?({'Қазақстан':'Казахстан','Ғылым':'Наука','Математика':'Математика'})[x[0]]:x[0],q:L(x[1]),o:L(x[2]),a:x[3]}));

function hdr(root,title){root.innerHTML=`<div class="no-print" style="display:flex;align-items:center;gap:10px;margin-bottom:16px"><button class="btn sm ghost" onclick="App.go('games')">← ${t('back')}</button><h2 style="margin:0;font-size:20px">${title}</h2></div><div id="gBody"></div>`;return root.querySelector('#gBody')}
function setupForm(extra=''){const p=App.profile();return `<div class="card"><div class="form"><div class="row">
 <label class="f">${t('topic')}<input class="inp" id="gTopic" placeholder="${kk()?'мысалы: Шамаларға амалдар қолдану':'например: Действия с величинами'}"></label>
 <label class="f">${t('grade')}<select class="inp" id="gGrade">${GRADES.map(g=>`<option ${g==(p.grades||[])[0]?'selected':''}>${g}</option>`).join('')}</select></label>${extra}</div>
 <div class="btn-row"><button class="btn" id="gAI">✨ ${kk()?'ЖИ-мен жасау':'Создать с ИИ'}</button><button class="btn ghost" id="gSample">🎲 ${t('sample')}</button></div><div id="gOut"></div></div></div>`}
async function aiJSON(prompt,box){const r=await AI.run(box,prompt,{json:true});if(!r)return null;try{return AI.parseJSON(r)}catch(e){box.innerHTML=`<div class="note">${esc(e.message)}</div>`;return null}}
function fsToggle(el){if(el.classList.contains('fs-mode')){el.classList.remove('fs-mode');if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}else{el.classList.add('fs-mode');if(el.requestFullscreen)el.requestFullscreen().catch(()=>{})}}
function confetti(){const c=document.createElement('canvas');c.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:300';document.body.appendChild(c);c.width=innerWidth;c.height=innerHeight;const x=c.getContext('2d');const ps=Array.from({length:160},()=>({x:Math.random()*c.width,y:-20-Math.random()*c.height*.5,v:2+Math.random()*4,r:4+Math.random()*6,c:CELL_COLORS[Math.random()*12|0],a:Math.random()*6}));let n=0;(function f(){x.clearRect(0,0,c.width,c.height);ps.forEach(p=>{p.y+=p.v;p.a+=.1;x.fillStyle=p.c;x.save();x.translate(p.x+Math.sin(p.a)*10,p.y);x.rotate(p.a);x.fillRect(-p.r/2,-p.r/2,p.r,p.r*.6);x.restore()});if(n++<200)requestAnimationFrame(f);else c.remove()})()}

/* ========== 1. Монополия-ойын алаңы ========== */
function board(root){
  const body=hdr(root,'🎲 '+(kk()?'«Монополия» ойын алаңы':'Игровое поле «Монополия»'));
  body.innerHTML=setupForm(`<label class="f">${t('teamCount')}<select class="inp" id="gTeams">${[2,3,4,5,6].map(n=>`<option ${n===3?'selected':''}>${n}</option>`).join('')}</select></label>`)+
   `<p class="note info" style="margin-top:14px">${kk()?'ЖИ тақырыпқа 16 тапсырма-карта құрастырады. Топтар кезекпен тас лақтырып, түскен ұяшықтағы тапсырманы орындайды. Мұғалім «Дұрыс/Қате» батырмасымен ұпай береді. Интерактивті тақтада «Толық экран» режимін қосыңыз.':'ИИ составит 16 карточек-заданий. Команды по очереди бросают кубик и выполняют задание клетки. Учитель начисляет баллы кнопками «Верно/Неверно».'}</p>`;
  const go=data=>startBoard(body,data,+body.querySelector('#gTeams').value);
  body.querySelector('#gSample').onclick=()=>go({title:L(SAMPLE_BOARD.title),cells:SAMPLE_BOARD.cells.map(c=>({emoji:c[0],label:kk()?c[1]:c[2],q:kk()?c[3]:c[4],a:kk()?c[5]:c[6]}))});
  body.querySelector('#gAI').onclick=async()=>{
    const topic=body.querySelector('#gTopic').value.trim();if(!topic)return toast(kk()?'Тақырыпты жазыңыз':'Введите тему');
    const p=App.profile(),g=body.querySelector('#gGrade').value;
    const prompt=`Сыныптағы топтық «Монополия» ойынына тапсырма-карталар жаса. Пән: ${App.subjName()}. Сынып: ${g}. Тақырып: «${topic}». ${g<=4?'Бастауыш сынып балаларына лайық, қарапайым тілмен.':''}
16 ұяшық керек. Әр ұяшықта: label (1-3 сөзден тұратын қысқа атау), emoji (бір эмодзи), q (тапсырма немесе сұрақ: есеп, сұрақ, «түсіндір», «мысал келтір», шағын шығармашылық тапсырма — әртүрлі болсын), a (қысқа дұрыс жауап немесе мұғалімге бағдар).
Тек JSON қайтар: {"title":"ойынның қысқа атауы","cells":[{"label":"...","emoji":"...","q":"...","a":"..."}]}. Барлық мәтін ${AI.langName()} тілінде.`;
    const d=await aiJSON(prompt,body.querySelector('#gOut'));if(d&&d.cells&&d.cells.length)go(d);
  };
}
function startBoard(body,data,nTeams){
  const special=[{t:'start',e:'🚀',l:kk()?'СТАРТ':'СТАРТ'},{t:'bonus',e:'💎',l:kk()?'Бонус +20':'Бонус +20'},{t:'chance',e:'🎁',l:kk()?'Тосын сый':'Сюрприз'},{t:'rest',e:'☕',l:kk()?'Демалыс':'Отдых'},{t:'chance',e:'🎁',l:kk()?'Тосын сый':'Сюрприз'},{t:'double',e:'⚡',l:kk()?'Қиын ×2':'Сложно ×2'},{t:'bonus',e:'💎',l:kk()?'Бонус +20':'Бонус +20'},{t:'double',e:'⚡',l:kk()?'Қиын ×2':'Сложно ×2'}];
  const qs=data.cells.slice(0,16);while(qs.length<16)qs.push(qs[qs.length%Math.max(1,data.cells.length)]||{label:'?',emoji:'❓',q:'?',a:''});
  // 24 ұяшық: 0-старт, арнайы ұяшықтар 3,6,9,12,15,18,21-ге
  const cells=[];let qi=0,si=1;for(let i=0;i<24;i++){if(i===0)cells.push(special[0]);else if(i%3===0)cells.push(special[si++]);else cells.push(Object.assign({t:'q'},qs[qi++]))}
  const pos=i=>{if(i<7)return[7,7-i];if(i<13)return[7-(i-6),1];if(i<19)return[1,i-11];return[i-17,7]}; // [row,col]
  const teams=Array.from({length:nTeams},(_,i)=>({n:TEAM_NAMES[LANG][i]||TEAM_NAMES.kk[i],c:TEAM_COLORS[i],s:0,p:0,skip:false}));
  let cur=0,busy=false;const log=[];
  body.innerHTML=`<div id="bWrap"><div class="btn-row no-print" style="margin:0 0 12px"><button class="btn sm ghost" id="bFs">⛶ ${t('fullscreen')}</button><button class="btn sm ghost" id="bNew">↺ ${t('newGame')}</button><button class="btn sm green" id="bEnd">🏆 ${kk()?'Ойынды аяқтау':'Завершить игру'}</button></div>
  <div class="board-wrap"><div class="board" id="bBoard"></div><div class="side-panel"><div style="font-weight:800;font-size:16px">🏅 ${t('teams')}</div><div id="bTeams"></div><div style="font-weight:700;margin-top:6px">📜 ${t('history')}</div><div class="log" id="bLog"></div>
  <div style="font-size:12px;opacity:.8;margin-top:auto">💎 +20 · 🎁 ${kk()?'тосын сый':'сюрприз'} · ☕ ${kk()?'кезек өтеді':'пропуск'} · ⚡ ${kk()?'ұпай ×2':'баллы ×2'} · 🚀 ${kk()?'старттан өтсе +10':'через старт +10'}</div></div></div></div>`;
  const B=body.querySelector('#bBoard');
  const draw=()=>{
    B.innerHTML=cells.map((c,i)=>{const[r,col]=pos(i);const bg=c.t==='q'?CELL_COLORS[i%12]:c.t==='start'?'#2b8a3e':c.t==='bonus'?'#1971c2':c.t==='chance'?'#e8590c':c.t==='rest'?'#868e96':'#c2255c';
      const tk=teams.map((tm,k)=>tm.p===i?`<span class="tk" style="background:${tm.c}"></span>`:'').join('');
      return `<div class="cell ${c.used?'used':''}" style="grid-row:${r};grid-column:${col};background:${bg}" data-i="${i}"><span class="ce">${esc(c.emoji||c.e||'❓')}</span>${esc(c.label||c.l||'')}<span class="tokens">${tk}</span></div>`}).join('')+
      `<div class="board-center"><div style="opacity:.8;font-size:13px">${esc(App.subjName())}</div><h2>${esc(data.title||'')}</h2><div class="dice" id="bDice">🎲</div><div style="margin-top:8px;font-weight:700;font-size:clamp(13px,2vw,18px)"><span style="color:${teams[cur].c}">●</span> ${esc(teams[cur].n)} — ${t('rollDice')}</div></div>`;
    B.querySelector('#bDice').onclick=roll;
    B.querySelectorAll('.cell').forEach(el=>el.onclick=()=>{const c=cells[+el.dataset.i];if(c.t==='q')ask(c,null)});
    body.querySelector('#bTeams').innerHTML=teams.map((tm,k)=>`<div class="team-row ${k===cur?'cur':''}"><span class="tk" style="width:14px;height:14px;border-radius:50%;background:${tm.c};display:inline-block"></span>${esc(tm.n)}<span class="sc">${tm.s}</span></div>`).join('');
    body.querySelector('#bLog').innerHTML=log.slice(-30).reverse().map(x=>`<div>${esc(x)}</div>`).join('');
  };
  const next=()=>{cur=(cur+1)%teams.length;let guard=0;while(teams[cur].skip&&guard++<10){teams[cur].skip=false;log.push(`${teams[cur].n}: ☕ ${kk()?'кезек өтті':'пропуск'}`);cur=(cur+1)%teams.length}busy=false;draw()};
  const ask=(c,tm,mult=1)=>{
    App.modal(`<div style="text-align:center"><div style="font-size:54px">${esc(c.emoji||'❓')}</div><div style="color:var(--muted);font-weight:600">${esc(c.label||'')}${mult>1?' · ⚡×2':''}</div>
     <div style="font-size:clamp(18px,2.6vw,26px);font-weight:700;margin:16px 0 8px">${esc(c.q)}</div>
     <div id="qTimer" style="font-size:30px;font-weight:800;color:var(--accent)">60</div>
     <div id="qAns" class="note ok hidden" style="font-size:17px;margin-top:10px">✅ ${esc(c.a||'')}</div>
     <div class="btn-row" style="justify-content:center;margin-top:18px"><button class="btn ghost" id="qShow">👁 ${t('showAnswer')}</button>${tm?`<button class="btn green" id="qOk">✔ ${t('right')} +${10*mult}</button><button class="btn danger" id="qNo">✖ ${t('wrong')}</button>`:''}</div></div>`);
    let s=60;const ti=setInterval(()=>{const el=document.getElementById('qTimer');if(!el)return clearInterval(ti);s--;el.textContent=s>0?s:'⏰';if(s<=0)clearInterval(ti)},1000);
    document.getElementById('qShow').onclick=()=>document.getElementById('qAns').classList.remove('hidden');
    if(tm){const fin=ok=>{clearInterval(ti);if(ok){tm.s+=10*mult;c.used=true}log.push(`${tm.n}: ${c.label} — ${ok?('✔ +'+10*mult):'✖'}`);App.closeModal(true);next()};
      document.getElementById('qOk').onclick=()=>fin(true);document.getElementById('qNo').onclick=()=>fin(false);
      App._onModalClose=()=>{clearInterval(ti);if(busy){log.push(`${tm.n}: ${c.label} — ✖`);next()}}}
    else App._onModalClose=()=>clearInterval(ti);
  };
  const land=()=>{
    const tm=teams[cur],c=cells[tm.p];
    if(c.t==='q')return ask(c,tm);
    if(c.t==='double'){const pool=cells.filter(x=>x.t==='q');return ask(pool[Math.random()*pool.length|0],tm,2)}
    if(c.t==='bonus'){tm.s+=20;log.push(`${tm.n}: 💎 +20`);toast('💎 +20');return next()}
    if(c.t==='rest'){tm.skip=true;log.push(`${tm.n}: ☕`);toast(kk()?'☕ Келесі кезек өтеді':'☕ Пропуск хода');return next()}
    if(c.t==='chance'){const ev=[[15,kk()?'Командаңды мақтадың! +15':'Похвалил команду! +15'],[-10,kk()?'Шу шығардыңдар... −10':'Шумели... −10'],[10,kk()?'Сыйлық! +10':'Подарок! +10'],[0,kk()?'Келесі топқа +5 сыйла 🤝':'Подари +5 следующей команде 🤝']][Math.random()*4|0];
      if(ev[0]===0)teams[(cur+1)%teams.length].s+=5;else tm.s=Math.max(0,tm.s+ev[0]);log.push(`${tm.n}: 🎁 ${ev[1]}`);
      App.modal(`<div style="text-align:center;font-size:60px">🎁</div><h2 style="text-align:center">${esc(ev[1])}</h2>`);App._onModalClose=()=>next();return}
    next();
  };
  function roll(){if(busy)return;busy=true;const d=B.querySelector('#bDice');d.classList.add('roll');const n=1+Math.random()*6|0;const faces=['⚀','⚁','⚂','⚃','⚄','⚅'];
    setTimeout(()=>{d.classList.remove('roll');d.textContent=faces[n-1];const tm=teams[cur];log.push(`${tm.n}: 🎲 ${n}`);let k=0;
      const step=()=>{tm.p=(tm.p+1)%24;if(tm.p===0){tm.s+=10;log.push(`${tm.n}: 🚀 +10`)}draw();B.querySelector('#bDice').textContent=faces[n-1];if(++k<n)setTimeout(step,260);else setTimeout(land,350)};step()},650)}
  body.querySelector('#bFs').onclick=()=>fsToggle(body.querySelector('#bWrap'));
  body.querySelector('#bNew').onclick=()=>App.go('games/board');
  body.querySelector('#bEnd').onclick=()=>{const w=[...teams].sort((a,b)=>b.s-a.s);confetti();App.modal(`<div style="text-align:center"><div style="font-size:70px">🏆</div><h2>${esc(w[0].n)}!</h2>${w.map((x,i)=>`<div class="team-row" style="background:var(--bg);margin:6px 0"><b>${i+1}.</b> <span style="color:${x.c}">●</span> ${esc(x.n)}<span class="sc">${x.s}</span></div>`).join('')}<p class="note info" style="margin-top:14px">💬 ${kk()?'Рефлексия: Бүгін не үйрендік? Қай тапсырма қиын болды?':'Рефлексия: Что узнали? Какое задание было трудным?'}</p></div>`)};
  draw();
}

/* ========== 2. Анимациялық кітапша ========== */
const svgUrl=s=>{s=String(s||'').trim();if(!/^<svg/i.test(s))return '';if(!/xmlns=/.test(s))s=s.replace(/<svg/i,'<svg xmlns="http://www.w3.org/2000/svg"');return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)};
function sampleBook(){
  const sun='<svg viewBox="0 0 200 140"><circle cx="100" cy="70" r="30" fill="#ffd43b"><animate attributeName="r" values="28;33;28" dur="2s" repeatCount="indefinite"/></circle><g stroke="#fab005" stroke-width="5"><line x1="100" y1="15" x2="100" y2="30"/><line x1="100" y1="110" x2="100" y2="125"/><line x1="45" y1="70" x2="60" y2="70"/><line x1="140" y1="70" x2="155" y2="70"/><animateTransform attributeName="transform" type="rotate" from="0 100 70" to="360 100 70" dur="8s" repeatCount="indefinite"/></g></svg>';
  const sea='<svg viewBox="0 0 200 140"><rect width="200" height="140" fill="#e7f5ff"/><circle cx="160" cy="30" r="16" fill="#ffd43b"/><path d="M0 90 Q25 80 50 90 T100 90 T150 90 T200 90 V140 H0Z" fill="#339af0"><animate attributeName="d" values="M0 90 Q25 80 50 90 T100 90 T150 90 T200 90 V140 H0Z;M0 90 Q25 100 50 90 T100 90 T150 90 T200 90 V140 H0Z;M0 90 Q25 80 50 90 T100 90 T150 90 T200 90 V140 H0Z" dur="2s" repeatCount="indefinite"/></path><g fill="#a5d8ff"><circle cx="70" cy="70" r="4"><animate attributeName="cy" values="85;30" dur="2s" repeatCount="indefinite"/></circle><circle cx="110" cy="70" r="4"><animate attributeName="cy" values="85;30" dur="2.6s" repeatCount="indefinite"/></circle></g></svg>';
  const cloud='<svg viewBox="0 0 200 140"><rect width="200" height="140" fill="#f1f3f5"/><g fill="#fff" stroke="#adb5bd" stroke-width="2"><ellipse cx="100" cy="55" rx="55" ry="25"/><circle cx="75" cy="45" r="22"/><circle cx="115" cy="38" r="26"/><animateTransform attributeName="transform" type="translate" values="-10 0;10 0;-10 0" dur="4s" repeatCount="indefinite"/></g></svg>';
  const rain='<svg viewBox="0 0 200 140"><rect width="200" height="140" fill="#dee2e6"/><ellipse cx="100" cy="35" rx="60" ry="22" fill="#868e96"/><g stroke="#339af0" stroke-width="3" stroke-linecap="round">'+[50,75,100,125,150].map((x,i)=>`<line x1="${x}" y1="60" x2="${x-4}" y2="72"><animateTransform attributeName="transform" type="translate" values="0 0;0 60" dur="${0.8+i*0.1}s" repeatCount="indefinite"/></line>`).join('')+'</g></svg>';
  const river='<svg viewBox="0 0 200 140"><rect width="200" height="140" fill="#d3f9d8"/><path d="M0 40 L50 10 L100 40 L150 5 L200 40 V140 H0Z" fill="#8ce99a"/><path d="M90 140 C100 100 80 80 120 60 S150 40 160 20" stroke="#4dabf7" stroke-width="10" fill="none" stroke-dasharray="12 8"><animate attributeName="stroke-dashoffset" values="40;0" dur="1s" repeatCount="indefinite"/></path></svg>';
  const cycle='<svg viewBox="0 0 200 140"><circle cx="100" cy="70" r="50" fill="none" stroke="#74c0fc" stroke-width="6" stroke-dasharray="20 10"><animateTransform attributeName="transform" type="rotate" from="0 100 70" to="360 100 70" dur="6s" repeatCount="indefinite"/></circle><text x="100" y="78" font-size="28" text-anchor="middle">💧</text></svg>';
  const K=kk();
  return {title:K?'Су қайда саяхаттайды?':'Куда путешествует вода?',pages:[
   {text:K?'Күн жылы сәулесін шашады. Ол — су саяхатының басты көмекшісі!':'Солнце дарит тепло. Оно — главный помощник в путешествии воды!',svg:sun},
   {text:K?'Күн жылытқанда теңіз бен көлдегі су буға айналып, жоғары көтеріледі. Бұл — булану.':'Солнце нагревает воду, и она превращается в пар и поднимается вверх. Это испарение.',svg:sea},
   {text:K?'Биікте бу салқындап, ұсақ тамшыларға айналады. Тамшылар жиналып, бұлт пайда болады.':'Наверху пар охлаждается и превращается в капельки — так появляются облака.',svg:cloud},
   {text:K?'Тамшылар ауырлағанда жерге жаңбыр немесе қар болып түседі.':'Когда капли тяжелеют, они падают дождём или снегом.',svg:rain},
   {text:K?'Жаңбыр суы өзендерге құйып, қайтадан теңізге ағады.':'Дождевая вода стекает в реки и снова в море.',svg:river},
   {text:K?'Саяхат қайта басталады! Бұл — табиғаттағы су айналымы. Сұрақ: су айналымының кезеңдерін ата.':'Путешествие начинается снова! Это круговорот воды. Вопрос: назови этапы круговорота.',svg:cycle}]};
}
function book(root){
  const body=hdr(root,'📖 '+(kk()?'Анимациялық кітапша':'Анимированная книжка'));
  body.innerHTML=setupForm(`<label class="f">${kk()?'Бет саны':'Страниц'}<select class="inp" id="gPages"><option>6</option><option selected>8</option><option>10</option></select></label>`)+`<p class="note info" style="margin-top:14px">${kk()?'ЖИ ертегі/түсіндірме түрінде кітапша жазып, әр бетке қозғалатын сурет салады. Беттер парақталады, мәтінді дауыстап оқуға болады.':'ИИ напишет книжку-объяснение с движущимися картинками на каждой странице. Страницы перелистываются, текст можно озвучить.'}</p>`;
  body.querySelector('#gSample').onclick=()=>showBook(body,sampleBook());
  body.querySelector('#gAI').onclick=async()=>{
    const topic=body.querySelector('#gTopic').value.trim();if(!topic)return toast(kk()?'Тақырыпты жазыңыз':'Введите тему');
    const g=body.querySelector('#gGrade').value,n=body.querySelector('#gPages').value;
    const prompt=`${g}-сынып оқушыларына арналған «${topic}» тақырыбында (${App.subjName()} пәні) ${n} беттен тұратын қызықты анимациялық кітапша жаса. Әр бетте: text (2-3 қысқа, түсінікті сөйлем, ${g<=4?'ертегі стилінде, кейіпкермен':'қызықты түсіндірме'}), svg (осы бетке арналған қарапайым, түрлі-түсті, жалпақ стильдегі SVG сурет: viewBox="0 0 200 140", тек негізгі пішіндер, ішінде <animate> немесе <animateTransform> арқылы жеңіл қозғалыс болсын, script пен сыртқы сілтеме болмасын, мәтінсіз немесе 1-2 сөзбен). Соңғы бетте тексеру сұрағы болсын.
Тек JSON: {"title":"...","pages":[{"text":"...","svg":"<svg ...>...</svg>"}]}. Мәтін ${AI.langName()} тілінде.`;
    const d=await aiJSON(prompt,body.querySelector('#gOut'));if(d&&d.pages)showBook(body,d);
  };
}
function showBook(body,d){
  const faces=[{cover:true}].concat(d.pages).concat([{end:true}]);if(faces.length%2)faces.push({blank:true});
  const leaves=[];for(let i=0;i<faces.length;i+=2)leaves.push([faces[i],faces[i+1]]);
  const face=(f,i,back)=>{if(f.cover)return `<div class="face cover"><div class="float" style="font-size:70px">📖</div><h2>${esc(d.title)}</h2><div style="opacity:.85">${esc(App.subjName())}</div></div>`;
    if(f.end)return `<div class="face ${back?'back':''}" style="justify-content:center;align-items:center;text-align:center"><div style="font-size:60px" class="float">⭐</div><h2>${kk()?'Жарайсың!':'Молодец!'}</h2><p>${kk()?'Не үйрендің? Досыңа айтып бер.':'Что ты узнал? Расскажи другу.'}</p></div>`;
    if(f.blank)return `<div class="face ${back?'back':''}"></div>`;
    const u=svgUrl(f.svg);return `<div class="face ${back?'back':''}"><div class="ill">${u?`<img src="${u}" alt="">`:'<div style="font-size:60px">🖼️</div>'}</div><div class="txt">${esc(f.text)}</div><span class="pn">${i}</span></div>`};
  body.innerHTML=`<div id="bkWrap"><div class="btn-row no-print" style="justify-content:center"><button class="btn ghost" id="bkPrev">◀</button><button class="btn" id="bkRead">🔊 ${kk()?'Оқып беру':'Озвучить'}</button><button class="btn ghost" id="bkFs">⛶</button><button class="btn ghost" id="bkPrint">🖨</button><button class="btn ghost" id="bkNext">▶</button></div>
  <div class="book-stage"><div class="book" id="bk"><div class="book-base"></div>${leaves.map((l,i)=>`<div class="page" data-i="${i}">${face(l[0],2*i)}${face(l[1],2*i+1,true)}</div>`).join('')}</div></div>
  <p style="text-align:center;color:var(--muted);font-size:13px">${kk()?'Бетті басып немесе ◀ ▶ батырмаларымен парақтаңыз':'Листайте нажатием на страницу или кнопками ◀ ▶'}</p></div>`;
  let cur=0;const pages=[...body.querySelectorAll('.page')];
  const upd=()=>pages.forEach((p,i)=>{p.classList.toggle('flipped',i<cur);p.style.zIndex=i<cur?i:pages.length-i})
  ;upd();
  const nx=()=>{if(cur<pages.length){cur++;upd()}},pv=()=>{if(cur>0){cur--;upd()}};
  body.querySelector('#bkNext').onclick=nx;body.querySelector('#bkPrev').onclick=pv;pages.forEach((p,i)=>p.onclick=()=>{i<cur?pv():nx()});
  body.querySelector('#bkFs').onclick=()=>fsToggle(body.querySelector('#bkWrap'));
  body.querySelector('#bkRead').onclick=()=>{const vis=[];const l=leaves[cur-1],r=leaves[cur];if(l&&l[1].text)vis.push(l[1].text);if(r&&r[0].text)vis.push(r[0].text);if(!vis.length)vis.push(d.title);speak(vis.join('. '))};
  body.querySelector('#bkPrint').onclick=()=>Export.print(`<h1>${esc(d.title)}</h1>`+d.pages.map((p,i)=>`<div style="display:flex;gap:16px;align-items:center;border:1px solid #ddd;border-radius:14px;padding:12px;margin:10px 0;page-break-inside:avoid"><img src="${svgUrl(p.svg)}" style="width:200px"><div><b>${i+1}.</b> ${esc(p.text)}</div></div>`).join(''),d.title);
}
window.speak=function(text,lang){
  if(!('speechSynthesis' in window))return toast('Speech API жоқ');
  speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);const want=lang||(LANG==='ru'?'ru':'kk');
  const vs=speechSynthesis.getVoices();const v=vs.find(x=>x.lang.toLowerCase().startsWith(want))||(want==='kk'?vs.find(x=>/^(tr|ru)/i.test(x.lang)):null);
  if(v){u.voice=v;u.lang=v.lang}else u.lang=want==='kk'?'kk-KZ':want;u.rate=.95;speechSynthesis.speak(u);
};

/* ========== 3. Кім миллионер? ========== */
function quizGen(body,n,cb,extraNote){
  body.querySelector('#gSample').onclick=()=>cb(sampleQuiz());
  body.querySelector('#gAI').onclick=async()=>{
    const topic=body.querySelector('#gTopic').value.trim();if(!topic)return toast(kk()?'Тақырыпты жазыңыз':'Введите тему');
    const g=body.querySelector('#gGrade').value;
    const prompt=`Пән: ${App.subjName()}, ${g}-сынып, тақырып «${topic}». ${n} тест сұрағын жаса, 4 нұсқа, бір дұрыс. ${extraNote||'Сұрақтар оңайдан қиынға қарай реттелсін.'} Нұсқалардың орнын араластыр.
Тек JSON: {"items":[{"cat":"санат (3-4 санат)","q":"...","o":["...","...","...","..."],"a":0}]} — a дұрыс нұсқаның индексі (0-3). ${AI.langName()} тілінде. Фактілер дәл болсын.`;
    const d=await aiJSON(prompt,body.querySelector('#gOut'));if(d){const items=(d.items||d).filter(x=>x&&x.q&&Array.isArray(x.o));if(items.length)cb(items)}
  };
}
function millionaire(root){
  const body=hdr(root,'💰 '+(kk()?'Кім миллионер болғысы келеді?':'Кто хочет стать миллионером?'));
  body.innerHTML=setupForm();quizGen(body,10,items=>playMil(body,items.slice(0,10)));
}
function playMil(body,items){
  const ladder=[100,200,300,500,1000,2000,4000,8000,16000,32000,64000,125000,250000,500000,1000000].slice(0,items.length);
  let i=0,used5050=false,usedHall=false;
  const render=()=>{const it=items[i];
    body.innerHTML=`<div class="mil" id="milWrap"><div style="display:grid;grid-template-columns:1fr 190px;gap:20px">
    <div><div class="btn-row" style="margin:0 0 14px"><button class="btn glass sm" id="m50" ${used5050?'disabled':''}>50 : 50</button><button class="btn glass sm" id="mHall" ${usedHall?'disabled':''}>👥 ${kk()?'Сыныптан көмек':'Помощь класса'}</button><button class="btn glass sm" id="mFs">⛶</button><span id="mT" style="margin-left:auto;font-size:26px;font-weight:800;color:#ffb400">30</span></div>
    <div class="mil-q">${esc(it.q)}</div><div class="mil-opts">${it.o.map((o,k)=>`<button class="mil-opt" data-k="${k}"><b>${'ABCD'[k]}:</b>${esc(o)}</button>`).join('')}</div><div id="mMsg" style="text-align:center;margin-top:16px;min-height:40px"></div></div>
    <div class="ladder">${ladder.map((v,k)=>`<div class="${k===i?'cur':''}" style="${k<i?'opacity:.5':''}">${k+1}. ${v.toLocaleString()}</div>`).join('')}</div></div></div>`;
    let s=30;const T=setInterval(()=>{const el=body.querySelector('#mT');if(!el)return clearInterval(T);el.textContent=--s;if(s<=0){clearInterval(T);lose()}},1000);
    const lose=()=>{clearInterval(T);body.querySelectorAll('.mil-opt')[it.a].classList.add('right');body.querySelector('#mMsg').innerHTML=`<h2>😔 ${kk()?'Ойын аяқталды':'Игра окончена'}: ${i?ladder[i-1].toLocaleString():0}</h2><button class="btn white" onclick="App.go('games/millionaire')">↺ ${t('newGame')}</button>`};
    body.querySelectorAll('.mil-opt').forEach(b=>b.onclick=()=>{clearInterval(T);const k=+b.dataset.k;b.classList.add('sel');body.querySelectorAll('.mil-opt').forEach(x=>x.disabled=true);
      setTimeout(()=>{if(k===it.a){b.classList.remove('sel');b.classList.add('right');if(i===items.length-1){confetti();body.querySelector('#mMsg').innerHTML=`<h2>🏆 ${kk()?'ЖЕҢІС!':'ПОБЕДА!'} ${ladder[i].toLocaleString()}</h2>`}else setTimeout(()=>{i++;render()},1200)}else{b.classList.remove('sel');b.classList.add('wrong');lose()}},1300)});
    body.querySelector('#m50').onclick=()=>{used5050=true;let wrong=shuffle([0,1,2,3].filter(k=>k!==it.a)).slice(0,2);wrong.forEach(k=>body.querySelectorAll('.mil-opt')[k].style.visibility='hidden');body.querySelector('#m50').disabled=true};
    body.querySelector('#mHall').onclick=()=>{usedHall=true;body.querySelector('#mHall').disabled=true;body.querySelector('#mMsg').innerHTML=`<b>👥 ${kk()?'Сынып қол көтеріп дауыс берсін! (A, B, C, D)':'Класс голосует поднятием рук! (A, B, C, D)'}</b>`};
    body.querySelector('#mFs').onclick=()=>fsToggle(body.querySelector('#milWrap'));
  };render();
}

/* ========== 4. Свояк (Jeopardy) ========== */
function jeopardy(root){
  const body=hdr(root,'🧠 '+(kk()?'«Өз ойын» (Свояк)':'«Своя игра»'));
  body.innerHTML=setupForm(`<label class="f">${t('teamCount')}<select class="inp" id="gTeams">${[2,3,4].map(n=>`<option>${n}</option>`).join('')}</select></label>`);
  quizGen(body,16,items=>playJp(body,items,+body.querySelector('#gTeams').value),'4 санат, әр санатта 4 сұрақ (оңайдан қиынға).');
}
function playJp(body,items,nT){
  const cats={};items.forEach(it=>{const c=it.cat||'—';(cats[c]=cats[c]||[]).push(it)});const names=Object.keys(cats).slice(0,5);
  const teams=Array.from({length:nT},(_,i)=>({n:TEAM_NAMES[LANG][i],c:TEAM_COLORS[i],s:0}));
  body.innerHTML=`<div id="jpWrap" style="background:#060b3a;padding:16px;border-radius:22px"><div class="jp" style="grid-template-columns:repeat(${names.length},1fr)">${names.map(n=>`<div class="jp-head">${esc(n)}</div>`).join('')}
  ${[0,1,2,3].map(r=>names.map((n,c)=>cats[n][r]?`<button class="jp-cell" data-c="${c}" data-r="${r}">${(r+1)*100}</button>`:'<div></div>').join('')).join('')}</div>
  <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap" id="jpT"></div><div class="btn-row"><button class="btn glass sm" id="jpFs">⛶ ${t('fullscreen')}</button></div></div>`;
  const drawT=()=>body.querySelector('#jpT').innerHTML=teams.map(x=>`<div class="team-row" style="color:#fff;flex:1;min-width:140px"><span style="color:${x.c}">●</span> ${esc(x.n)}<span class="sc">${x.s}</span></div>`).join('');drawT();
  body.querySelector('#jpFs').onclick=()=>fsToggle(body.querySelector('#jpWrap'));
  body.querySelectorAll('.jp-cell').forEach(b=>b.onclick=()=>{const it=cats[names[+b.dataset.c]][+b.dataset.r],pts=(+b.dataset.r+1)*100;b.classList.add('used');
    App.modal(`<div style="text-align:center"><div class="badge">${esc(names[+b.dataset.c])} · ${pts}</div><h2 style="margin:14px 0">${esc(it.q)}</h2>${it.o.map((o,k)=>`<div class="q-opt" data-k="${k}">${'ABCD'[k]}) ${esc(o)}</div>`).join('')}
    <div class="btn-row" style="justify-content:center"><button class="btn ghost" id="jpShow">👁 ${t('showAnswer')}</button></div><p style="margin:14px 0 6px;font-weight:600">${kk()?'Ұпайды кім алады?':'Кто получает баллы?'}</p><div class="btn-row" style="justify-content:center">${teams.map((x,k)=>`<button class="btn sm" style="background:${x.c}" data-t="${k}">${esc(x.n)} +${pts}</button>`).join('')}<button class="btn sm ghost" data-t="-1">${kk()?'Ешкім':'Никто'}</button></div></div>`);
    const box=document.getElementById('modalBody');box.querySelector('#jpShow').onclick=()=>box.querySelectorAll('.q-opt')[it.a].classList.add('right');
    box.querySelectorAll('[data-t]').forEach(x=>x.onclick=()=>{const k=+x.dataset.t;if(k>=0)teams[k].s+=pts;drawT();App.closeModal()})});
}

/* ========== 5. Сәттілік дөңгелегі ========== */
function wheel(root){
  const body=hdr(root,'🎡 '+(kk()?'Сәттілік дөңгелегі':'Колесо фортуны'));
  const saved=Store.get('wheel',kk()?'Айгерім\nДәулет\nМадина\nАрман\nЖансая\nНұрлан\nАружан\nЕрасыл':'Айгерим\nДаулет\nМадина\nАрман\nЖансая\nНурлан\nАружан\nЕрасыл');
  body.innerHTML=`<div class="wheel-wrap"><div class="wheel-box"><div class="wheel-pointer">🔻</div><canvas id="wC" width="880" height="880"></canvas></div>
  <div class="card" style="flex:1;min-width:260px"><label class="f">${kk()?'Тізім (әр жолға бір есім немесе сұрақ)':'Список (по одному имени/вопросу в строке)'}<textarea class="inp" id="wL" style="min-height:220px">${esc(saved)}</textarea></label>
  <label style="display:flex;gap:8px;align-items:center;margin:10px 0;font-size:14px"><input type="checkbox" id="wR"> ${kk()?'Таңдалғанды тізімнен алып тастау':'Удалять выбранное'}</label>
  <button class="btn" id="wS" style="width:100%;justify-content:center;padding:14px;font-size:16px">🎡 ${kk()?'Айналдыру!':'Крутить!'}</button></div></div>`;
  const C=body.querySelector('#wC'),x=C.getContext('2d');let ang=0,spinning=false;
  const list=()=>body.querySelector('#wL').value.split('\n').map(s=>s.trim()).filter(Boolean);
  const draw=()=>{const L_=list(),n=Math.max(1,L_.length),R=430;x.clearRect(0,0,880,880);
    L_.forEach((s,i)=>{const a0=ang+i*2*Math.PI/n,a1=a0+2*Math.PI/n;x.beginPath();x.moveTo(440,440);x.arc(440,440,R,a0,a1);x.fillStyle=CELL_COLORS[i%12];x.fill();x.strokeStyle='#fff';x.lineWidth=4;x.stroke();
      x.save();x.translate(440,440);x.rotate(a0+Math.PI/n);x.fillStyle='#fff';x.font=`700 ${Math.max(18,Math.min(36,320/n))}px Montserrat,sans-serif`;x.textAlign='right';x.fillText(s.length>22?s.slice(0,21)+'…':s,R-24,10);x.restore()});
    x.beginPath();x.arc(440,440,46,0,7);x.fillStyle='#1d2033';x.fill();x.fillStyle='#fff';x.font='40px sans-serif';x.textAlign='center';x.fillText('★',440,454)};
  draw();body.querySelector('#wL').oninput=()=>{Store.set('wheel',body.querySelector('#wL').value);draw()};
  body.querySelector('#wS').onclick=()=>{if(spinning)return;const L_=list();if(!L_.length)return;spinning=true;const start=ang,total=8*Math.PI+Math.random()*2*Math.PI,dur=4200,t0=performance.now();
    const f=now=>{const p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,4);ang=start+total*e;draw();if(p<1)requestAnimationFrame(f);else{spinning=false;
      const n=L_.length;const a=((-Math.PI/2-ang)%(2*Math.PI)+4*Math.PI)%(2*Math.PI);const idx=Math.floor(a/(2*Math.PI/n))%n;confetti();
      App.modal(`<div style="text-align:center"><div style="font-size:60px">🎉</div><h1>${esc(L_[idx])}</h1></div>`);
      if(body.querySelector('#wR').checked){L_.splice(idx,1);body.querySelector('#wL').value=L_.join('\n');Store.set('wheel',L_.join('\n'));draw()}}};requestAnimationFrame(f)};
}

/* ========== 6. Топқа бөлу ========== */
const GROUP_THEMES={kk:{'🚀 Ғарыш':['Жұлдыздар','Планеталар','Кометалар','Галактика','Ракеталар','Метеорлар'],'🐾 Жануарлар':['Барыстар','Бүркіттер','Тұлпарлар','Арыстандар','Дельфиндер','Аққулар'],'⚗️ Элементтер':['Сутек','Оттек','Көміртек','Алтын','Күміс','Темір'],'📚 Ұлы тұлғалар':['Абай','Әл-Фараби','Шоқан','Ахмет','Мағжан','Қаныш']},
 ru:{'🚀 Космос':['Звёзды','Планеты','Кометы','Галактика','Ракеты','Метеоры'],'🐾 Животные':['Барсы','Орлы','Скакуны','Львы','Дельфины','Лебеди'],'⚗️ Элементы':['Водород','Кислород','Углерод','Золото','Серебро','Железо'],'📚 Великие люди':['Абай','Аль-Фараби','Шокан','Ахмет','Магжан','Каныш']}};
const ROLES={kk:['🎤 Спикер','✍️ Хатшы','⏱ Уақыт сақшысы','✅ Тексеруші','🎨 Дизайнер','💡 Идея генераторы'],ru:['🎤 Спикер','✍️ Секретарь','⏱ Хранитель времени','✅ Проверяющий','🎨 Дизайнер','💡 Генератор идей']};
function groups(root){
  const body=hdr(root,'👥 '+(kk()?'Топқа бөлу':'Деление на группы'));
  const th=GROUP_THEMES[LANG]||GROUP_THEMES.kk;
  body.innerHTML=`<div class="card"><div class="form"><div class="row"><label class="f" style="grid-column:1/-1">${kk()?'Оқушылар тізімі (әр жолға бір есім)':'Список учеников (по одному в строке)'}<textarea class="inp" id="grL" style="min-height:150px">${esc(Store.get('wheel',kk()?'Айгерім\nДәулет\nМадина\nАрман\nЖансая\nНұрлан\nАружан\nЕрасыл\nТомирис\nАлихан\nДиана\nСанжар':'Айгерим\nДаулет\nМадина\nАрман\nЖансая\nНурлан\nАружан\nЕрасыл\nТомирис\nАлихан\nДиана\nСанжар'))}</textarea></label></div>
  <div class="row"><label class="f">${kk()?'Топ саны':'Число групп'}<select class="inp" id="grN">${[2,3,4,5,6].map(n=>`<option ${n===3?'selected':''}>${n}</option>`).join('')}</select></label>
  <label class="f">${kk()?'Топ атаулары':'Названия групп'}<select class="inp" id="grT">${Object.keys(th).map(k=>`<option>${k}</option>`).join('')}</select></label>
  <label class="f">${kk()?'Рөлдер':'Роли'}<select class="inp" id="grR"><option value="1">${kk()?'Рөл беру':'Назначить роли'}</option><option value="0">${kk()?'Рөлсіз':'Без ролей'}</option></select></label></div>
  <div class="btn-row"><button class="btn" id="grGo">🔀 ${kk()?'Бөлу':'Разделить'}</button><button class="btn ghost" id="grFs">⛶ ${t('fullscreen')}</button></div></div></div><div id="grOut" style="margin-top:18px"></div>`;
  body.querySelector('#grGo').onclick=()=>{const L_=shuffle(body.querySelector('#grL').value.split('\n').map(s=>s.trim()).filter(Boolean));if(L_.length<2)return toast(kk()?'Кемінде 2 есім жазыңыз':'Нужно минимум 2 имени');
    const n=+body.querySelector('#grN').value,names=th[body.querySelector('#grT').value],roles=body.querySelector('#grR').value==='1';
    const G=Array.from({length:n},()=>[]);L_.forEach((s,i)=>G[i%n].push(s));
    body.querySelector('#grOut').innerHTML=`<div class="groups">${G.map((g,i)=>{const rl=shuffle(ROLES[LANG]||ROLES.kk);return `<div class="grp" style="background:linear-gradient(135deg,${TEAM_COLORS[i%6]},${CELL_COLORS[(i*3+5)%12]});animation-delay:${i*.12}s"><h4>${esc(names[i%names.length])} <small>(${g.length})</small></h4><ul>${g.map((s,k)=>`<li>${esc(s)}${roles&&rl[k]?`<small>${rl[k]}</small>`:''}</li>`).join('')}</ul></div>`}).join('')}</div>`};
  body.querySelector('#grFs').onclick=()=>fsToggle(body.querySelector('#grOut'));
}

/* ========== 7. Таймер ========== */
function timer(root){
  const body=hdr(root,'⏱ '+(kk()?'Сабақ таймері':'Таймер урока'));
  body.innerHTML=`<div class="card" id="tmWrap" style="text-align:center;padding:40px"><div id="tmD" style="font-size:clamp(70px,16vw,180px);font-weight:800;color:var(--accent);font-variant-numeric:tabular-nums">05:00</div>
  <div class="btn-row" style="justify-content:center">${[1,2,3,5,10,15].map(m=>`<button class="btn ghost" data-m="${m}">${m} ${kk()?'мин':'мин'}</button>`).join('')}</div>
  <div class="btn-row" style="justify-content:center"><button class="btn" id="tmS">▶ Start</button><button class="btn ghost" id="tmP">⏸</button><button class="btn ghost" id="tmF">⛶</button></div></div>`;
  let left=300,iv=null;const D=body.querySelector('#tmD');const show=()=>{D.textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');D.style.color=left<=10?'#ef4565':'var(--accent)'};
  body.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{clearInterval(iv);iv=null;left=+b.dataset.m*60;show()});
  body.querySelector('#tmS').onclick=()=>{if(iv)return;iv=setInterval(()=>{if(!document.body.contains(D))return clearInterval(iv);left--;show();if(left<=0){clearInterval(iv);iv=null;confetti();toast('⏰')}},1000)};
  body.querySelector('#tmP').onclick=()=>{clearInterval(iv);iv=null};body.querySelector('#tmF').onclick=()=>fsToggle(body.querySelector('#tmWrap'));
}

window.GAMES=[
 {id:'board',e:'🎲',n:{kk:'«Монополия» ойын алаңы',ru:'Поле «Монополия»'},d:{kk:'Топтар тас лақтырып, тапсырма-карталарды орындайды. Тренд!',ru:'Команды бросают кубик и выполняют задания. Тренд!'},tag:'🔥',f:board},
 {id:'book',e:'📖',n:{kk:'Анимациялық кітапша',ru:'Анимированная книжка'},d:{kk:'Қозғалатын суретті, парақталатын кітап, дауыстап оқиды',ru:'Листаемая книжка с движущимися картинками и озвучкой'},tag:'🔥',f:book},
 {id:'millionaire',e:'💰',n:{kk:'Кім миллионер?',ru:'Кто хочет стать миллионером?'},d:{kk:'50:50, сыныптан көмек, таймер',ru:'50:50, помощь класса, таймер'},f:millionaire},
 {id:'jeopardy',e:'🧠',n:{kk:'«Өз ойын» (Свояк)',ru:'«Своя игра»'},d:{kk:'Санаттар × ұпайлар, командалық жарыс',ru:'Категории × баллы, командная игра'},f:jeopardy},
 {id:'wheel',e:'🎡',n:{kk:'Сәттілік дөңгелегі',ru:'Колесо фортуны'},d:{kk:'Оқушыны немесе сұрақты кездейсоқ таңдау',ru:'Случайный выбор ученика или вопроса'},f:wheel},
 {id:'groups',e:'👥',n:{kk:'Топқа бөлу + рөлдер',ru:'Деление на группы + роли'},d:{kk:'Кездейсоқ, атаулы топтар, рөлдермен',ru:'Случайно, с названиями и ролями'},f:groups},
 {id:'timer',e:'⏱',n:{kk:'Сабақ таймері',ru:'Таймер урока'},d:{kk:'Үлкен экранға арналған таймер',ru:'Большой таймер для экрана'},f:timer},
];
window.Games={open(id,root){const g=GAMES.find(x=>x.id===id);if(g)g.f(root)}};
})();
