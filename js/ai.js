/* ===== Көмекші функциялар ===== */
window.esc = s => String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
window.Store = {
  get(k,d){try{const v=localStorage.getItem('uz_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem('uz_'+k,JSON.stringify(v))}catch(e){}}
};
window.toast = (msg)=>{const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),2600)};
window.copyText = async (txt)=>{
  try{await navigator.clipboard.writeText(txt)}catch(e){const a=document.createElement('textarea');a.value=txt;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove()}
  toast(t('copied'));
};
window.shuffle = a => {a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* ===== Шағын Markdown → HTML ===== */
window.md = function(src){
  const lines = String(src||'').replace(/\r/g,'').split('\n');
  let html='', i=0;
  const inline = s => esc(s)
    .replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/(^|[^*])\*(?!\s)(.+?)\*(?!\*)/g,'$1<i>$2</i>')
    .replace(/`([^`]+)`/g,'<code>$1</code>')
    .replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>')
    .replace(/&lt;br\s*\/?&gt;/g,'<br>');
  while(i<lines.length){
    let l=lines[i];
    if(/^\s*$/.test(l)){i++;continue}
    if(/^```/.test(l)){let c=[];i++;while(i<lines.length&&!/^```/.test(lines[i]))c.push(lines[i++]);i++;html+='<pre><code>'+esc(c.join('\n'))+'</code></pre>';continue}
    let h=l.match(/^(#{1,6})\s+(.*)/); if(h){const n=Math.min(h[1].length,4);html+=`<h${n}>${inline(h[2])}</h${n}>`;i++;continue}
    if(/^\s*(-{3,}|\*{3,})\s*$/.test(l)){html+='<hr>';i++;continue}
    if(/^\s*\|/.test(l)){
      let rows=[];while(i<lines.length&&/^\s*\|/.test(lines[i]))rows.push(lines[i++]);
      const cells=r=>r.trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim());
      let out='<table>',body=rows;
      if(rows.length>1&&/^[\s|:-]+$/.test(rows[1])){out+='<thead><tr>'+cells(rows[0]).map(c=>'<th>'+inline(c)+'</th>').join('')+'</tr></thead>';body=rows.slice(2)}
      out+='<tbody>'+body.map(r=>'<tr>'+cells(r).map(c=>'<td>'+inline(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
      html+=out;continue;
    }
    if(/^\s*>/.test(l)){let q=[];while(i<lines.length&&/^\s*>/.test(lines[i]))q.push(lines[i++].replace(/^\s*>\s?/,''));html+='<blockquote>'+q.map(inline).join('<br>')+'</blockquote>';continue}
    if(/^\s*([-*+•]|\d+[.)])\s+/.test(l)){
      const ordered=/^\s*\d+[.)]/.test(l);let items=[];
      while(i<lines.length&&/^\s*([-*+•]|\d+[.)])\s+/.test(lines[i])){items.push(lines[i].replace(/^\s*([-*+•]|\d+[.)])\s+/,''));i++}
      html+=(ordered?'<ol>':'<ul>')+items.map(x=>'<li>'+inline(x)+'</li>').join('')+(ordered?'</ol>':'</ul>');continue;
    }
    let p=[l];i++;while(i<lines.length&&lines[i].trim()&&!/^(#|\s*\||\s*>|\s*([-*+•]|\d+[.)])\s|```)/.test(lines[i]))p.push(lines[i++]);
    html+='<p>'+p.map(inline).join('<br>')+'</p>';
  }
  return html;
};

/* ===== Экспорт ===== */
window.Export = {
  word(html,title){
    const doc=`<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${esc(title)}</title>
<style>body{font-family:'Times New Roman';font-size:12pt}table{border-collapse:collapse;width:100%}td,th{border:1px solid #000;padding:4px;vertical-align:top}h1,h2,h3{font-family:Arial}</style></head><body>${html}</body></html>`;
    const b=new Blob(['﻿',doc],{type:'application/msword'});
    const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=(title||'document').replace(/[\\/:*?"<>|]/g,'').slice(0,60)+'.doc';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  },
  print(html,title){
    const w=window.open('','_blank');
    if(!w){window.print();return}
    const accent=getComputedStyle(document.documentElement).getPropertyValue('--accent');
    w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(title)}</title><link rel="stylesheet" href="${location.href.replace(/[#?].*$/,'').replace(/[^/]*$/,'')}css/style.css">
<style>:root{--accent:${accent}}body{background:#fff;padding:24px;font-size:14px}.md table{font-size:12.5px}</style></head><body><div class="md ws">${html}</div><script>setTimeout(()=>print(),700)<\/script></body></html>`);
    w.document.close();
  }
};

/* ===== Gemini клиенті ===== */
window.AI = {
  base:'https://generativelanguage.googleapis.com/v1beta',
  key(){return (localStorage.getItem('uz_key')||'').trim()},
  hasKey(){return !!this.key()},
  async detectModel(key){
    key=key||this.key();
    const r=await fetch(`${this.base}/models?pageSize=200&key=${encodeURIComponent(key)}`);
    const d=await r.json().catch(()=>({}));
    if(!r.ok) throw new Error((d.error&&d.error.message)||('HTTP '+r.status));
    const ms=(d.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent'))
      .map(m=>m.name.replace('models/',''))
      .filter(n=>/gemini/.test(n)&&/flash/.test(n)&&!/(image|tts|audio|live|embed|vision|exp|thinking|robotics|native|computer)/.test(n));
    const ver=n=>{const m=n.match(/gemini-(\d+(?:\.\d+)?)/);return m?parseFloat(m[1]):0};
    ms.sort((a,b)=>{
      const sc=n=>ver(n)*10-(/lite/.test(n)?3:0)-(/preview/.test(n)?1:0)-(/\d{3}$|-\d{2}-\d{2}/.test(n)?0.5:0);
      return sc(b)-sc(a);
    });
    if(!ms.length) throw new Error('Gemini Flash моделі табылмады');
    localStorage.setItem('uz_model',ms[0]);
    localStorage.setItem('uz_models',JSON.stringify(ms));
    return ms[0];
  },
  async ask(prompt,opt={}){
    if(!this.hasKey()) {const e=new Error('nokey');e.code='nokey';throw e}
    let model=localStorage.getItem('uz_model');
    if(!model) model=await this.detectModel();
    const contents = opt.history ? opt.history.map(m=>({role:m.role==='assistant'?'model':'user',parts:[{text:m.content}]})) : [{role:'user',parts:[{text:prompt}]}];
    const body={contents,generationConfig:{temperature:opt.temperature??0.8,maxOutputTokens:opt.maxTokens||16384}};
    if(opt.json) body.generationConfig.responseMimeType='application/json';
    if(opt.system) body.systemInstruction={parts:[{text:opt.system}]};
    const call=async(m)=>fetch(`${this.base}/models/${m}:generateContent?key=${encodeURIComponent(this.key())}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:opt.signal});
    let r=await call(model);
    if(r.status===404){model=await this.detectModel();r=await call(model)}
    const d=await r.json().catch(()=>({}));
    if(!r.ok){
      const msg=(d.error&&d.error.message)||('HTTP '+r.status);
      const e=new Error(r.status===429?(LANG==='ru'?'Лимит запросов исчерпан. Подождите минуту и попробуйте снова.':'Сұраныс лимиті бітті. 1 минут күтіп, қайталаңыз.'):(r.status===400&&/key/i.test(msg)?(LANG==='ru'?'Ключ API недействителен. Проверьте в настройках.':'API кілті жарамсыз. Баптауларда тексеріңіз.'):msg));
      e.code=r.status;throw e;
    }
    const c=d.candidates&&d.candidates[0];
    const txt=c&&c.content&&c.content.parts?c.content.parts.map(p=>p.text||'').join(''):'';
    if(!txt) throw new Error(c&&c.finishReason==='SAFETY'?'ЖИ бұл сұраққа жауап бермеді (қауіпсіздік сүзгісі).':'Бос жауап. Қайталап көріңіз.');
    return txt;
  },
  parseJSON(txt){
    let s=String(txt).replace(/```json|```/g,'').trim();
    try{return JSON.parse(s)}catch(e){}
    const a=s.indexOf('{'),b=s.lastIndexOf('}'),c=s.indexOf('['),d=s.lastIndexOf(']');
    const tryP=(x,y)=>{try{return JSON.parse(s.slice(x,y+1))}catch(e){return null}};
    let r=null; if(a>=0&&b>a) r=tryP(a,b); if(!r&&c>=0&&d>c) r=tryP(c,d);
    if(!r) throw new Error('ЖИ жауабын оқу мүмкін болмады. «Қайта жасау» батырмасын басыңыз.');
    return r;
  },
  langName(){return LANG==='ru'?'орыс':'қазақ'},
  /* Кілт жоқ кезде: промптты көшіру блогы */
  noKeyBox(prompt){
    return `<div class="note"><b>🔑 ${t('noKey')}</b>
    <div class="btn-row"><button class="btn sm" onclick="App.go('settings')">${t('goSettings')}</button>
    <button class="btn sm ghost" data-copy-prompt>📋 ${t('copyPrompt')}</button>
    <a class="btn sm ghost" href="https://gemini.google.com" target="_blank" rel="noopener">Gemini ↗</a>
    <a class="btn sm ghost" href="https://chatgpt.com" target="_blank" rel="noopener">ChatGPT ↗</a></div></div>
    <details style="margin-top:10px"><summary style="cursor:pointer;color:var(--muted);font-size:13px">Промпт</summary><pre style="white-space:pre-wrap;font-size:12.5px;background:#f6f7fb;padding:12px;border-radius:12px">${esc(prompt)}</pre></details>`;
  },
  /* Контейнерге жүктелу/қате/кілтсіз күйлерді көрсететін ортақ орындаушы */
  async run(box,prompt,opt={}){
    box.innerHTML=`<div class="loading"><div class="spinner"></div>${t('thinking')}</div>`;
    if(!this.hasKey()){box.innerHTML=this.noKeyBox(prompt);const b=box.querySelector('[data-copy-prompt]');if(b)b.onclick=()=>copyText(prompt);return null}
    try{const r=await this.ask(prompt,opt);box.innerHTML='';return r}
    catch(e){box.innerHTML=`<div class="note"><b>${t('aiError')}:</b> ${esc(e.message)}</div>`;return null}
  }
};
