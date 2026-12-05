const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const lab=n=>n==null?"":n<=2?"🗑️ Lixo":n<=4?"😒 Medíocre":["","","","","","👎 É ruim","👍 É bom","📋 Passa de ano","⭐ Bonzinho","🍆 Pica","👑 GOAT"][n];
const GL=n=>n>=10?"#e8b94a":n>=9?"#b46cff":n>=7?"#4cd964":n>=5?"#4aa3ff":"#ff4a4a";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const hue=t=>[...t].reduce((a,c)=>a+c.charCodeAt(0)*37,0)%360;
const img=k=>(D&&D.imgBase?D.imgBase:"/api/img")+"/"+k;
let D={items:[],settings:{},icons:[]},FIL={},z=10,T,snd,OPEN=["w-oi"];const tasks=$("#tasks");
const shelf=k=>D.icons.find(i=>i.slug==k)||{};
const icoH=i=>i.icon?`<img src="${img(i.icon)}" alt="">`:`<span>${esc(i.emoji)}</span>`;
const mi=i=>i.icon?`<img class="mi" src="${img(i.icon)}" alt="">`:esc(i.emoji);
const wid=i=>i.type=="sys"?i.target:"w-s-"+i.slug;
const cvH=(it,mode)=>`<div class="cv${it.cover?" has":""}${it.score==10?" goat":""}" tabindex="0" data-id="${it.id}" style="--h:${hue(it.title)};${it.cover?`background:url(${img(it.cover)}) center/cover`:""}"><em>${it.score??"?"}</em><b>${esc(it.title)}</b><i>${esc(mode=="status"?it.status:lab(it.score))}</i></div>`;
function renderShelf(ic){
  const w=$("#"+wid(ic)),f=FIL[ic.slug]||"todos",its=D.items.filter(i=>i.kind==ic.slug);
  if(ic.type=="trash"){w.querySelector(".body").innerHTML=`<ul class="fl">${its.map(i=>`<li>${i.cover?`<img class="mi" src="${img(i.cover)}" alt="">`:"📄"} ${esc(i.title)} <small>${esc(i.review?"("+i.review+")":"")}</small></li>`).join("")}</ul><p><small>${its.length} objeto(s) · Esvaziar a lixeira não resolve.</small></p>`;return}
  const ss=(ic.statuses||"").split(",").map(x=>x.trim()).filter(Boolean);
  w.querySelector(".body").innerHTML=(ic.mode=="status"&&ss.length?`<div class="chips">${["todos",...ss].map(x=>`<button class="${x==f?"a":""}" data-k="${ic.slug}" data-s="${esc(x)}">${esc(x)}</button>`).join("")}</div>`:"")+`<div class="grid">${its.filter(i=>f=="todos"||i.status==f).map(i=>cvH(i,ic.mode)).join("")||"<p>Nada por aqui ainda.</p>"}</div>`;
}
function build(){
  $("#icons").innerHTML=D.icons.map(i=>`<button class="ico" data-o="${wid(i)}">${icoH(i)}${esc(i.label)}</button>`).join("");
  D.icons.filter(i=>i.type!="sys").forEach((ic,n)=>{
    const w=document.createElement("section"),tr=ic.type=="trash";
    w.className="win"+(ic.type=="shelf"&&ic.mode=="nota"?" dark":"");w.id=wid(ic);w.dataset.t=ic.label;
    w.style.cssText=`left:${130+n*30}px;top:${60+n*30}px;width:${tr?380:520}px;height:${tr?300:440}px`;
    w.innerHTML=`<div class="tb"><b>${esc(ic.emoji)} ${esc(ic.label)}</b><button class="m" aria-label="Minimizar">_</button><button class="x" aria-label="Fechar">✕</button></div><div class="body"></div>`;
    $("#desk").append(w);wire(w);renderShelf(ic)});
  const mk=i=>`<button data-o="${wid(i)}">${mi(i)} ${esc(i.label)}</button>`;
  $(".ml").innerHTML=D.icons.filter(i=>i.type=="shelf").map(mk).join("");
  $(".mr").innerHTML=D.icons.filter(i=>i.type!="shelf").map(mk).join("");
}

function conf(x,y){for(let i=0;i<34;i++){const c=document.createElement("div");c.className="cf";c.style.cssText=`left:${x}px;top:${y}px;--dx:${(Math.random()-.5)*300}px;--dy:${Math.random()*260-60}px`;document.body.append(c);setTimeout(()=>c.remove(),1500)}}

function focus(w){w.style.zIndex=++z;$$("#tasks button").forEach(b=>b.classList.toggle("f",b.dataset.w==w.id))}
function open(id){
  const w=$("#"+id);w.classList.add("on");focus(w);if(HOOK[id])HOOK[id]();
  if(!$(`#tasks [data-w="${id}"]`)){const b=document.createElement("button");b.dataset.w=id;b.textContent=w.dataset.t;
    b.onclick=()=>{w.classList.contains("on")&&+w.style.zIndex==z?w.classList.remove("on"):(w.classList.add("on"),focus(w))};tasks.append(b)}
  $("#menu").classList.remove("on");
}
function wire(w){
  w.addEventListener("pointerdown",()=>focus(w));
  w.querySelector(".m").onclick=()=>w.classList.remove("on");
  w.querySelector(".x").onclick=()=>{w.classList.remove("on");$(`#tasks [data-w="${w.id}"]`)?.remove();if(w.classList.contains("it"))w.remove()};
  const tb=w.querySelector(".tb");let d=null;
  tb.addEventListener("pointerdown",e=>{if(innerWidth<=700||e.target.closest("button"))return;d=[e.clientX-w.offsetLeft,e.clientY-w.offsetTop];tb.setPointerCapture(e.pointerId)});
  tb.addEventListener("pointermove",e=>{if(d){w.style.left=Math.max(0,e.clientX-d[0])+"px";w.style.top=Math.max(0,e.clientY-d[1])+"px"}});
  tb.addEventListener("pointerup",()=>d=null);
}
$$(".win").forEach(wire);

function openItem(id,e){
  const it=D.items.find(i=>i.id==id);if(!it)return;const ic=shelf(it.kind);
  const wid="w-i"+id;let w=$("#"+wid);
  if(!w){
    w=document.createElement("section");w.className="win it";w.id=wid;w.dataset.t=it.title;
    w.style.cssText=`left:${160+(id%5)*26}px;top:${50+(id%5)*26}px;width:580px;height:430px;--gl:${it.score==null?"#4aa3ff":GL(it.score)}`;
    w.innerHTML=`<div class="tb"><b>${esc(ic.emoji||"📁")} ${esc(it.title)}</b><button class="m" aria-label="Minimizar">_</button><button class="x" aria-label="Fechar">✕</button></div><div class="body itb"><div class="pic" style="${it.cover?`background-image:url(${img(it.cover)})`:`background:linear-gradient(160deg,hsl(${hue(it.title)} 70% 45%),#000)`}"></div><div class="txt"><h2>${esc(it.title)}</h2><p><b>Nota ${it.score??"?"}</b> ${lab(it.score)}</p>${it.status?`<p>${esc(it.status)}</p>`:""}<p class="rvt">${esc(it.review)}</p></div></div>`;
    $("#desk").append(w);wire(w);
  }
  open(wid);
  if(it.score==10&&e)conf(e.clientX||innerWidth/2,e.clientY||innerHeight/2);
}
document.addEventListener("click",e=>{
  const c=e.target.closest(".cv"),o=e.target.closest("[data-o]");
  if(c)openItem(+c.dataset.id,e);
  if(o)open(o.dataset.o);
  if(e.target.dataset&&e.target.dataset.ot){okTab=e.target.dataset.ot;loadOrkut()}
  if(e.target.dataset&&e.target.dataset.s){FIL[e.target.dataset.k]=e.target.dataset.s;renderShelf(shelf(e.target.dataset.k))}
  if(!e.target.closest("#menu"))$("#menu").classList.remove("on");
});

document.addEventListener("mousemove",e=>{
  const c=e.target.closest&&e.target.closest(".cv");
  if(c){const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform=`rotateY(${x*18}deg) rotateX(${-y*18}deg) scale(1.06)`}
  $$(".cv").forEach(k=>{if(k!==c)k.style.transform=""});
  if(Math.random()<.25&&!matchMedia("(prefers-reduced-motion:reduce)").matches){const s=document.createElement("div");s.className="sp";s.textContent="✦";s.style.cssText=`left:${e.clientX}px;top:${e.clientY}px`;document.body.append(s);setTimeout(()=>s.remove(),800)}
});

$("#st").onclick=e=>{e.stopPropagation();$("#menu").classList.toggle("on")};
const tick=()=>$("#clk").textContent=new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});tick();setInterval(tick,30000);

const LOGO='<div class="flag"><i></i><i></i><i></i><i></i></div><div class="wx">Windows<sup>xp</sup></div>';$$(".lg").forEach(e=>e.innerHTML=LOGO);
const login=()=>{$("#login").classList.remove("gone");$("#pw").textContent="";let i=0;clearInterval(T);T=setInterval(()=>{$("#pw").textContent="●".repeat(++i);if(i>=8)clearInterval(T)},130)};
$("#go").onclick=()=>{if(snd)snd.play().catch(()=>{});$("#login").classList.add("gone");OPEN.filter(i=>$("#"+i)).forEach(open)};
$("#lo").onclick=()=>{$$(".win").forEach(w=>w.classList.remove("on"));tasks.innerHTML="";$("#menu").classList.remove("on");login()};
$("#off").onclick=()=>location.reload();

const HOOK={"w-blog":loadBlog,"w-orkut":loadOrkut};let okTab="scraps";
const fdate=x=>{const d=new Date(String(x||"").replace(" ","T")+"Z");return isNaN(d)?"":d.toLocaleDateString("pt-BR")};
const yt=id=>`<div class="yt"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="Vídeo" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
async function loadBlog(){
  let P=[];try{P=await(await fetch("/api/posts")).json()}catch{}
  $("#blogp").innerHTML=`<header><h1>★ Blog do Narry ★</h1><marquee scrollamount="4">bem-vindo ao meu cantinho da internet · jogos · filmes · memes · textos</marquee></header>`+(P.map(p=>`<article class="post"><h2>${esc(p.title)}</h2><small>postado em ${fdate(p.created_at)}</small><p>${esc(p.body)}</p>${(p.media||[]).map(m=>m.t=="yt"?yt(m.id):`<img src="${img(m.k)}" alt="" loading="lazy">`).join("")}</article>`).join("")||"<p style='padding:14px'>Nenhum post ainda.</p>");
}
async function loadOrkut(){
  const S=D.settings||{};let R=[];try{R=await(await fetch("/api/scraps")).json()}catch{}
  const name=esc(S.orkut_name||"Narry"),ph=S.orkut_photo?`background-image:url(${img(S.orkut_photo)})`:"";
  const tab=(k,l)=>`<button class="${okTab==k?"a":""}" data-ot="${k}">${l}</button>`;
  const body=okTab=="perfil"?`<h3 style="margin:0 0 6px">${name}</h3><p style="white-space:pre-wrap">${esc(S.orkut_bio||"")}</p>`
   :`<form id="scf"><b>Deixe seu recado:</b><input name="name" maxlength="30" placeholder="Seu nome" required><textarea name="body" maxlength="300" rows="3" placeholder="Escreva seu scrap…" required></textarea><input class="hp" name="hp" tabindex="-1" autocomplete="off" aria-hidden="true"><button>Enviar scrap</button> <small id="scm"></small></form><h4>Scraps (${R.length})</h4>${R.map(r=>`<div class="sc"><b>${esc(r.name)}</b> <small>${fdate(r.created_at)}</small><p>${esc(r.body)}</p></div>`).join("")||"<p>Nenhum scrap ainda. Seja o primeiro!</p>"}`;
  $("#orkb").innerHTML=`<div class="okh"><span>or<b>kut</b></span><small>perfil de ${name}</small></div><div class="okb"><div class="okc"><div class="ph" style="${ph}">${S.orkut_photo?"":"🙂"}</div><b>${name}</b></div><div><div class="okt">${tab("scraps","Scraps")}${tab("perfil","Perfil")}</div><div class="okm">${body}</div></div></div>`;
}
document.addEventListener("submit",async e=>{
  if(e.target.id!="scf")return;e.preventDefault();
  const f=e.target,m=$("#scm"),d=Object.fromEntries(new FormData(f));m.textContent="Enviando…";
  try{const r=await fetch("/api/scraps",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(d)}),j=await r.json();
    if(r.ok){f.reset();m.textContent="Recado enviado! Ele aparece assim que o Narry aprovar."}else m.textContent=j.error||"Erro ao enviar."}
  catch{m.textContent="Falha de conexão."}
});
document.addEventListener("keydown",e=>{if((e.key=="Enter"||e.key==" ")&&e.target.classList&&e.target.classList.contains("cv")){e.preventDefault();e.target.click()}});
(async()=>{
  const t0=Date.now();
  try{D=await(await fetch("/api/data",{signal:AbortSignal.timeout?.(6000)})).json()}catch{}D.icons=D.icons||[];D.items=D.items||[];
  const S=D.settings||{},set=(id,v)=>{if(v)$(id).textContent=v};
  set("#luser",S.login_user);set("#lhint",S.login_hint);set("#lside",S.login_side);set("#lfoot",S.login_footer);
  if(S.login_user)$("#menu header").lastChild.textContent=S.login_user;
  if(S.avatar)$$("#lav,#mav").forEach(e=>e.innerHTML=`<img src="${img(S.avatar)}" alt="">`);
  OPEN=D.icons.filter(i=>i.startup).map(wid);
  build();
  if(!D.icons.length)$("#icons").innerHTML='<p style="color:#fff;text-shadow:1px 1px #000;width:230px">Não consegui carregar o site agora. Tente recarregar a página.</p>';
  const setN=n=>{if(n)$(".cnt").textContent=String(n).padStart(6,"0")};
  try{if(sessionStorage.getItem("v"))setN(S.visits);else{sessionStorage.setItem("v","1");fetch("/api/hit",{method:"POST"}).then(r=>r.json()).then(j=>setN(j.n)).catch(()=>{})}}catch{}
  const wp=()=>{const m=matchMedia("(max-width:700px)").matches,k=m?(S.wp_mobile||S.wp_desktop):(S.wp_desktop||S.wp_mobile);if(k){$("#desk").style.background=`url(${img(k)}) center/cover no-repeat`;$$(".cloud").forEach(c=>c.remove())}};
  wp();addEventListener("resize",wp);
  if(S.startup_sound)fetch("/api/img/"+S.startup_sound).then(r=>r.blob()).then(b=>{snd=new Audio(URL.createObjectURL(b))}).catch(()=>{});
  setTimeout(()=>{$("#boot").classList.add("gone");login()},Math.max(0,(+S.boot_ms||2200)-(Date.now()-t0)));
})();
