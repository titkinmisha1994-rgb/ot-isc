const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const ROOT=document.documentElement.dataset.root;
const KEY="isc-zayavka";
const cart={get(){try{return JSON.parse(localStorage.getItem(KEY))||[]}catch{return[]}},set(v){try{localStorage.setItem(KEY,JSON.stringify(v))}catch{}paint()}};
const rub=n=>n.toLocaleString("ru-RU").replace(/\s/g," ")+" ₽";
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function paint(){const c=cart.get(),b=$("#cart");if(b){b.hidden=!c.length||!!$("#order");b.textContent="Заявка: "+c.length}
 const ids=new Set(c.map(x=>x.id));$$(".add[data-id]").forEach(a=>{const on=ids.has(a.dataset.id);a.classList.toggle("on",on);a.textContent=on?"В заявке ✓":"В заявку";a.setAttribute("aria-pressed",on)});if($("#order"))order()}
document.addEventListener("click",e=>{const a=e.target.closest(".add[data-id]");if(a){const c=cart.get(),i=c.findIndex(x=>x.id===a.dataset.id);if(i>=0)c.splice(i,1);else c.push({id:a.dataset.id,n:a.dataset.n,t:a.dataset.t,p:+a.dataset.p||0,q:1});cart.set(c)}
 const k=e.target.closest("[data-kit]");if(k){const c=cart.get();JSON.parse(k.dataset.kit).forEach(x=>{if(!c.some(y=>y.id===x.id))c.push({...x,q:1})});cart.set(c);location.href=ROOT+"zayavka/"}
 const z=e.target.closest("[data-big]");if(z){const d=$("#dlg");$("img",d).src=z.dataset.big;$("img",d).alt=z.getAttribute("aria-label")||"";d.showModal()}
 const fr=e.target.closest("[data-frame]");if(fr){const i=document.createElement("iframe");i.src=fr.dataset.frame;i.title=fr.dataset.title;i.allowFullscreen=true;fr.closest(".lz").replaceWith(i)}
 if(e.target.id==="dlg")e.target.close()});
$("#burger")?.addEventListener("click",e=>{const o=$("nav.main").classList.toggle("open");e.currentTarget.setAttribute("aria-expanded",o)});
const norm=s=>s.toLowerCase().replace(/ё/g,"е");const stem=w=>w.length>5?w.slice(0,-2):w.length>4?w.slice(0,-1):w;
let idx;const load=()=>idx||=fetch(ROOT+"search.json").then(r=>r.json()).then(a=>a.map(x=>[...x,norm(x[1])]));
$$(".search input").forEach(inp=>{const box=inp.parentNode.querySelector(".res");inp.addEventListener("focus",load);
 inp.addEventListener("input",async()=>{const q=norm(inp.value.trim());if(q.length<2){box.hidden=true;return}const a=await load();if(norm(inp.value.trim())!==q)return;const w=q.split(/\s+/).map(stem);const f=a.filter(x=>w.every(y=>x[4].includes(y)));
 box.innerHTML=f.slice(0,30).map(x=>`<a href="${ROOT}katalog/${x[0].replace(/-\d+-[^-]+$/,"")}/#${x[0]}"><span>${esc(x[1])}<small>${esc(x[3])}</small></span><b>${esc(x[2])}</b></a>`).join("")+`<p class="muted small">${f.length?(f.length>30?`Показаны 30 из ${f.length}. Уточните запрос.`:`Найдено: ${f.length}`):"Ничего не нашлось. Позвоните: +7 (861) 221-35-34"}</p>`;box.hidden=false});
 document.addEventListener("click",e=>{if(!inp.parentNode.contains(e.target))box.hidden=true});inp.addEventListener("keydown",e=>{if(e.key==="Escape")box.hidden=true})});
$(".filter")?.addEventListener("input",e=>{const w=norm(e.target.value.trim()).split(/\s+/).filter(Boolean).map(stem);let n=0;$$("[data-s]").forEach(x=>{const ok=w.every(y=>norm(x.dataset.s).includes(y));x.hidden=!ok;n+=ok});$$(".sub").forEach(s=>s.hidden=!$$("[data-s]:not([hidden])",s).length);$("#none").hidden=!!n});
function order(){const c=cart.get(),l=$("#list");l.innerHTML=c.length?c.map((x,i)=>`<div class="cr"><span class="n">${esc(x.n)}</span><span class="pr">${esc(x.t)}</span><input class="qty" type="number" min="1" max="99999" value="${x.q}" data-q="${i}" aria-label="Количество"><button class="x" type="button" data-x="${i}" aria-label="Убрать">✕</button></div>`).join(""):`<p>Пока пусто. Добавьте товары в <a href="${ROOT}katalog/">каталоге</a> или просто опишите, что нужно.</p>`;sum()}
function sum(){const c=cart.get(),k=c.reduce((s,x)=>s+x.p*x.q,0),u=c.some(x=>!x.p);$("#sum").textContent=c.length?`Предварительно: ${rub(k)}${u?" + позиции с ценой по запросу или на выбор":""}`:""}
if($("#order")){const F=$("#order");
 $("#list").addEventListener("input",e=>{if(e.target.dataset.q){const c=cart.get();c[e.target.dataset.q].q=Math.max(1,parseInt(e.target.value)||1);try{localStorage.setItem(KEY,JSON.stringify(c))}catch{}sum()}});
 $("#list").addEventListener("click",e=>{const b=e.target.closest("[data-x]");if(b){const c=cart.get();c.splice(b.dataset.x,1);cart.set(c)}});
 const text=()=>{const d=new FormData(F),c=cart.get();return["Здравствуйте! Прошу выставить счёт.","",...c.map((x,i)=>`${i+1}. ${x.n} — ${x.q} шт. (${x.t})`),"",d.get("what")&&"Дополнительно: "+d.get("what"),"Имя или компания: "+d.get("name"),"Связь: "+d.get("contact"),d.get("inn")&&"ИНН: "+d.get("inn")].filter(x=>x!==null&&x!==""||x==="").filter(Boolean).join("\n")};
 const say=t=>$("#msg").textContent=t;const copy=async()=>{try{await navigator.clipboard.writeText(text());return true}catch{const t=$("#out");t.hidden=false;t.value=text();t.select();return false}};
 F.addEventListener("submit",async e=>{e.preventDefault();if(!cart.get().length&&!F.what.value.trim()){say("Добавьте товары или напишите, что нужно.");F.what.focus();return}
  const s=encodeURIComponent("Заявка на счёт с сайта"),full=`mailto:ot-isc@narod.ru?subject=${s}&body=${encodeURIComponent(text())}`;
  if(full.length<1900){location.href=full;say("Открылось письмо: проверьте и нажмите «Отправить». Если письмо не открылось, нажмите «Скопировать заявку».")}
  else{const ok=await copy();location.href=`mailto:ot-isc@narod.ru?subject=${s}&body=${encodeURIComponent("Вставьте сюда скопированную заявку")}`;say(ok?"Заявка длинная, поэтому она скопирована. Вставьте её в открывшееся письмо и отправьте.":"Скопируйте текст ниже и вставьте в письмо.")}});
 $("#copy").addEventListener("click",async()=>say(await copy()?"Заявка скопирована. Отправьте её на ot-isc@narod.ru":"Скопируйте текст ниже и отправьте на ot-isc@narod.ru"))}
paint();
