/* Professor Cansado — interatividade (vanilla, sem dependências) */
(function(){
"use strict";
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
const norm=s=>(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");

/* ---------- cabeçalho: menu mobile + esconde ao rolar ---------- */
(function(){
  /* Fallback p/ páginas antigas no ar (HTML sem a estrutura nova):
     monta hambúrguer + painel agrupado + fundo a partir do nav.menu,
     para bastar trocar style.css/app.js/sw.js sem republicar os HTMLs.
     Clona os links (href relativo, classe ativo/fav e aria-current
     preservados) e só cria o que faltar — página nova não duplica. */
  if(!$("#topo-site")||!$("#abrir-menu")||!$("#painel-menu")||!$("#menu-fundo")){
    const header=$("header.site");
    if(header){
      if(!header.id)header.id="topo-site";
      const dentro=$(".header-in",header)||header;
      if(!$("#abrir-menu")){
        const btnMenu=document.createElement("button");
        btnMenu.className="btn-menu"; btnMenu.id="abrir-menu"; btnMenu.type="button";
        btnMenu.setAttribute("aria-expanded","false");
        btnMenu.setAttribute("aria-controls","painel-menu");
        btnMenu.setAttribute("aria-label","Abrir menu");
        btnMenu.innerHTML="<span></span><span></span><span></span>";
        const btnTema=$("#alternar-tema",dentro);
        if(btnTema)dentro.insertBefore(btnMenu,btnTema); else dentro.appendChild(btnMenu);
      }
      if(!$("#painel-menu")){
        const SECOES=["index.html","dinamicas-e-jogos.html","planejamentos-e-bncc.html",
          "noticias-da-educacao.html","dicas-de-aula.html","escola-publica-e-cansaco.html"];
        const grupos=[["Seções do blog",[]],["Ferramentas e acervo",[]]];
        $$("nav.menu a",header).forEach(a=>{
          const arquivo=(a.getAttribute("href")||"").split(/[?#]/)[0].split("/").pop();
          grupos[SECOES.includes(arquivo)?0:1][1].push(a.cloneNode(true));
        });
        const painelNovo=document.createElement("nav");
        painelNovo.className="menu-painel"; painelNovo.id="painel-menu";
        painelNovo.setAttribute("aria-label","Menu principal"); painelNovo.hidden=true;
        grupos.forEach(([titulo,links])=>{
          const grupo=document.createElement("div"); grupo.className="menu-grupo";
          const h2=document.createElement("h2"); h2.textContent=titulo;
          const caixa=document.createElement("div"); caixa.className="menu-links";
          links.forEach(a=>caixa.appendChild(a));
          grupo.append(h2,caixa); painelNovo.appendChild(grupo);
        });
        header.appendChild(painelNovo);
      }
      if(!$("#menu-fundo")){
        const fundoNovo=document.createElement("div");
        fundoNovo.className="menu-fundo"; fundoNovo.id="menu-fundo"; fundoNovo.hidden=true;
        header.after(fundoNovo);
      }
    }
  }
  const topo=$("#topo-site"), btn=$("#abrir-menu"),
        painel=$("#painel-menu"), fundo=$("#menu-fundo");
  if(!topo||!btn||!painel||!fundo)return;
  let aberto=false;
  function fecha(devolveFoco){
    if(!aberto)return;
    aberto=false;
    painel.hidden=true; fundo.hidden=true;
    btn.setAttribute("aria-expanded","false");
    btn.setAttribute("aria-label","Abrir menu");
    if(devolveFoco)btn.focus();
  }
  function abre(){
    aberto=true;
    painel.hidden=false; fundo.hidden=false;
    btn.setAttribute("aria-expanded","true");
    btn.setAttribute("aria-label","Fechar menu");
    topo.classList.remove("escondido");
    const primeiro=$("a",painel);
    if(primeiro)primeiro.focus({preventScroll:true});
  }
  btn.addEventListener("click",()=>aberto?fecha(true):abre());
  fundo.addEventListener("click",()=>fecha(true));
  $$("a",painel).forEach(a=>a.addEventListener("click",()=>fecha(false)));
  addEventListener("keydown",e=>{
    if(e.key==="Escape"&&aberto)fecha(true);
  });
  /* fecha se a tela crescer para desktop com o painel aberto */
  const mq=matchMedia("(max-width:860px)");
  const aoMudar=()=>{if(!mq.matches)fecha(false);};
  if(mq.addEventListener)mq.addEventListener("change",aoMudar);

  /* smart header: some rolando para baixo, volta rolando para cima;
     no topo (e com o menu aberto) fica sempre visível */
  let ultimoY=scrollY, acumulado=0, ticking=false;
  function aoRolar(){
    ticking=false;
    const y=Math.max(0,scrollY), dy=y-ultimoY;
    ultimoY=y;
    if(aberto||y<90){topo.classList.remove("escondido");acumulado=0;return;}
    if(Math.sign(dy)!==Math.sign(acumulado))acumulado=0;
    acumulado+=dy;
    if(acumulado>14){topo.classList.add("escondido");acumulado=0;}
    else if(acumulado<-8){topo.classList.remove("escondido");acumulado=0;}
  }
  addEventListener("scroll",()=>{
    if(!ticking){ticking=true;requestAnimationFrame(aoRolar);}
  },{passive:true});
})();

/* ---------- busca + filtros de cards ---------- */
const cards=$$(".card[data-busca]");
if(cards.length){
  const busca=$("#busca"), contagem=$("#contagem");
  const estado={secao:"todas",etapa:"todas",tempo:"todos"};
  function aplica(){
    const q=norm(busca?busca.value:"");
    let vis=0;
    cards.forEach(c=>{
      const okQ=!q||norm(c.dataset.busca).includes(q);
      const okS=estado.secao==="todas"||c.dataset.secao===estado.secao;
      const okE=estado.etapa==="todas"||c.dataset.etapa===estado.etapa||c.dataset.etapa==="Todos";
      const t=parseInt(c.dataset.tempo||"0",10);
      const okT=estado.tempo==="todos"||(estado.tempo==="curto"&&t<=15)||
                (estado.tempo==="medio"&&t>15&&t<=30)||(estado.tempo==="longo"&&t>30);
      const mostra=okQ&&okS&&okE&&okT;
      c.classList.toggle("oculto",!mostra);
      if(mostra)vis++;
    });
    if(contagem)contagem.textContent=vis===1?"1 conteúdo encontrado":vis+" conteúdos encontrados";
    $$("[data-bloco-secao]").forEach(b=>{
      const algum=$$(".card[data-busca]",b).some(c=>!c.classList.contains("oculto"));
      b.classList.toggle("oculto",!algum);
    });
  }
  if(busca)busca.addEventListener("input",aplica);
  $$(".chip[data-filtro]").forEach(chip=>{
    chip.addEventListener("click",()=>{
      const grupo=chip.dataset.filtro;
      $$(`.chip[data-filtro="${grupo}"]`).forEach(c=>c.setAttribute("aria-pressed","false"));
      chip.setAttribute("aria-pressed","true");
      estado[grupo]=chip.dataset.valor;
      aplica();
    });
  });
  aplica();
}

/* ---------- sortear dinâmica ---------- */
const btnSortear=$("#sortear-dinamica");
if(btnSortear&&window.DINAMICAS&&window.DINAMICAS.length){
  const saida=$("#sorteio-resultado");
  btnSortear.addEventListener("click",()=>{
    btnSortear.disabled=true;
    let n=0;
    const gira=setInterval(()=>{
      const d=window.DINAMICAS[Math.floor(Math.random()*window.DINAMICAS.length)];
      if(saida)saida.textContent=d.titulo;
      if(++n>11){
        clearInterval(gira);
        const d=window.DINAMICAS[Math.floor(Math.random()*window.DINAMICAS.length)];
        if(saida)saida.innerHTML='<a href="'+d.url+'">'+d.titulo+'</a>';
        btnSortear.disabled=false;
      }
    },90);
  });
}

/* ---------- favoritos ---------- */
const CHAVE="pc-favoritos";
const lerFav=()=>{try{return JSON.parse(localStorage.getItem(CHAVE))||[]}catch(e){return[]}};
const salvarFav=f=>localStorage.setItem(CHAVE,JSON.stringify(f));
$$("[data-favoritar]").forEach(btn=>{
  const slug=btn.dataset.favoritar;
  const pinta=()=>{const on=lerFav().includes(slug);
    btn.textContent=on?"★ Favoritado":"☆ Favoritar";
    btn.setAttribute("aria-pressed",on?"true":"false");};
  btn.addEventListener("click",()=>{
    let f=lerFav();
    f=f.includes(slug)?f.filter(s=>s!==slug):[...f,slug];
    salvarFav(f);pinta();
  });
  pinta();
});
const gradeFav=$("#grade-favoritos");
if(gradeFav&&window.TODOS_POSTS){
  const favs=lerFav();
  const posts=window.TODOS_POSTS.filter(p=>favs.includes(p.slug));
  gradeFav.innerHTML=posts.length?posts.map(p=>
    '<article class="card"><div class="corpo"><span class="etiqueta" style="background:'+p.cor+'">'+p.secaoNome+'</span>'+
    '<h3><a href="'+p.url+'">'+p.titulo+'</a></h3><p>'+p.resumo+'</p></div></article>').join("")
    :'<p style="font-weight:600">Você ainda não favoritou nada. Abra um artigo e toque em "☆ Favoritar" — fica salvo neste aparelho, sem cadastro.</p>';
}

/* ---------- artigo: progresso, fonte, compartilhar ---------- */
const barra=$("#progresso-leitura");
if(barra){
  addEventListener("scroll",()=>{
    const h=document.documentElement;
    const max=h.scrollHeight-h.clientHeight;
    barra.style.width=(max>0?(h.scrollTop/max)*100:0)+"%";
  },{passive:true});
}
const texto=$(".texto");
if(texto){
  let tam=parseFloat(localStorage.getItem("pc-fonte")||"18.5");
  const aplicaFonte=()=>{texto.style.fontSize=tam+"px";localStorage.setItem("pc-fonte",tam)};
  aplicaFonte();
  const menos=$("#fonte-menos"),mais=$("#fonte-mais");
  if(menos)menos.addEventListener("click",()=>{tam=Math.max(15,tam-1.5);aplicaFonte()});
  if(mais)mais.addEventListener("click",()=>{tam=Math.min(24,tam+1.5);aplicaFonte()});
}
const btnCopiar=$("#copiar-link");
if(btnCopiar)btnCopiar.addEventListener("click",async()=>{
  try{await navigator.clipboard.writeText(location.href);btnCopiar.textContent="Link copiado ✓";}
  catch(e){btnCopiar.textContent=location.href;}
  setTimeout(()=>btnCopiar.textContent="Copiar link",2200);
});
const btnImprimir=$("#imprimir-ficha");
if(btnImprimir)btnImprimir.addEventListener("click",()=>print());

/* ---------- ferramentas: cronômetro ---------- */
const tNum=$("#timer-num");
if(tNum){
  const tBarra=$("#timer-barra"),tMin=$("#timer-min");
  let total=0,restante=0,intervalo=null;
  const fmt=s=>String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");
  const pinta=()=>{
    tNum.textContent=fmt(Math.max(0,restante));
    const pct=total>0?(restante/total)*100:100;
    tBarra.style.width=pct+"%";
    tBarra.classList.toggle("perto",pct<=20);
  };
  const para=()=>{clearInterval(intervalo);intervalo=null};
  $("#timer-iniciar").addEventListener("click",()=>{
    if(intervalo){para();$("#timer-iniciar").textContent="Continuar";return;}
    if(restante<=0){total=restante=Math.max(1,parseInt(tMin.value||"5",10))*60;}
    $("#timer-iniciar").textContent="Pausar";
    intervalo=setInterval(()=>{
      restante--;pinta();
      if(restante<=0){para();$("#timer-iniciar").textContent="Começar de novo";
        tNum.textContent="ACABOU!";
        try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}
      }
    },1000);
    pinta();
  });
  $("#timer-zerar").addEventListener("click",()=>{
    para();total=restante=0;$("#timer-iniciar").textContent="Iniciar";pinta();
  });
  $$("[data-min]").forEach(b=>b.addEventListener("click",()=>{
    tMin.value=b.dataset.min;para();total=restante=parseInt(b.dataset.min,10)*60;
    $("#timer-iniciar").textContent="Iniciar";pinta();
  }));
  total=restante=300;pinta();
}

/* ---------- ferramentas: sorteador de nomes ---------- */
const btnNome=$("#sortear-nome");
if(btnNome){
  let restantes=[];
  const area=$("#nomes-lista"),saida=$("#nome-sorteado"),info=$("#nomes-info");
  const lista=()=>area.value.split("\n").map(s=>s.trim()).filter(Boolean);
  btnNome.addEventListener("click",()=>{
    if(!restantes.length){
      restantes=lista();
      if(!restantes.length){saida.textContent="Cole a lista de nomes primeiro";return;}
    }
    let n=0;
    const gira=setInterval(()=>{
      saida.textContent=restantes[Math.floor(Math.random()*restantes.length)];
      if(++n>11){
        clearInterval(gira);
        const i=Math.floor(Math.random()*restantes.length);
        saida.textContent=restantes.splice(i,1)[0];
        info.textContent=restantes.length?restantes.length+" nome(s) ainda na fila (sem repetir)":"Todos já foram sorteados. Toque de novo para recomeçar.";
      }
    },85);
  });
  $("#nomes-embaralhar").addEventListener("click",()=>{
    const l=lista();
    for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]];}
    area.value=l.join("\n");restantes=[];
    info.textContent="Lista embaralhada: "+l.length+" nomes.";
  });
}

/* ---------- ferramentas: dado ---------- */
const dado=$("#dado");
if(dado){
  const rola=()=>{
    dado.classList.remove("rolando");void dado.offsetWidth;dado.classList.add("rolando");
    let n=0;
    const gira=setInterval(()=>{
      dado.textContent=1+Math.floor(Math.random()*6);
      if(++n>9)clearInterval(gira);
    },70);
  };
  dado.addEventListener("click",rola);
  $("#rolar-dado").addEventListener("click",rola);
}

/* ---------- ferramentas: semáforo ---------- */
const luzes=$$(".luz");
if(luzes.length){
  const full=$("#semaforo-full"),msg=$("#semaforo-msg");
  const dados={vermelho:["#E63B2E","Silêncio e atenção"],amarelo:["#FFC400","Voz baixinha"],verde:["#159A6C","Pode conversar"]};
  luzes.forEach(l=>l.addEventListener("click",()=>{
    luzes.forEach(x=>x.classList.remove("acesa"));
    l.classList.add("acesa");
    const d=dados[l.dataset.cor];
    full.style.background=d[0];msg.textContent=d[1];
    full.classList.add("aberto");
  }));
  full.addEventListener("click",()=>full.classList.remove("aberto"));
}

/* ================= v2 ================= */
const reduzMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;
const escHtml = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- modo escuro ---------- */
const btnTema = $("#alternar-tema");
function pintaTema(){
  const escuro = document.documentElement.dataset.tema === "escuro";
  if(btnTema){ btnTema.textContent = escuro ? "☀️" : "🌙";
    btnTema.setAttribute("aria-pressed", escuro ? "true" : "false"); }
}
if(btnTema) btnTema.addEventListener("click", () => {
  const escuro = document.documentElement.dataset.tema === "escuro";
  if(escuro){ delete document.documentElement.dataset.tema; localStorage.setItem("pc-tema","claro"); }
  else { document.documentElement.dataset.tema = "escuro"; localStorage.setItem("pc-tema","escuro"); }
  pintaTema();
});
pintaTema();

/* ---------- PWA: service worker ---------- */
if("serviceWorker" in navigator && location.protocol.startsWith("http")){
  const script = document.querySelector('script[src$="assets/app.js"]');
  const prefixo = script ? script.getAttribute("src").replace("assets/app.js","") : "";
  addEventListener("load", () => {
    navigator.serviceWorker.register(prefixo + "sw.js").catch(()=>{});
  });
}

/* ---------- busca: autocomplete, atalho "/", ?q=, tags ---------- */
const campoBusca = $("#busca");
if(campoBusca && window.BUSCA_INDEX){
  const caixa = $("#busca-sugestoes");
  let indiceAtivo = -1, sugestoesAtuais = [];
  const fecha = () => { caixa.classList.add("oculto"); caixa.innerHTML = "";
    campoBusca.setAttribute("aria-expanded","false"); indiceAtivo = -1; };
  function mostra(){
    const q = norm(campoBusca.value.trim());
    if(q.length < 2){ fecha(); return; }
    sugestoesAtuais = window.BUSCA_INDEX.filter(p =>
      norm(p.titulo).includes(q) || norm(p.secao).includes(q) ||
      (p.tags||[]).some(t => norm(t).includes(q))).slice(0, 7);
    if(!sugestoesAtuais.length){ fecha(); return; }
    caixa.innerHTML = sugestoesAtuais.map((p,i) =>
      '<a role="option" data-i="'+i+'" href="'+p.url+'"><strong>'+escHtml(p.titulo)+
      '</strong><span>'+escHtml(p.secao)+'</span></a>').join("");
    caixa.classList.remove("oculto");
    campoBusca.setAttribute("aria-expanded","true");
    indiceAtivo = -1;
  }
  campoBusca.addEventListener("input", mostra);
  campoBusca.addEventListener("focus", mostra);
  campoBusca.addEventListener("keydown", e => {
    const itens = $$("a", caixa);
    if(e.key === "ArrowDown" || e.key === "ArrowUp"){
      e.preventDefault();
      indiceAtivo = e.key === "ArrowDown"
        ? Math.min(itens.length - 1, indiceAtivo + 1)
        : Math.max(-1, indiceAtivo - 1);
      itens.forEach((a,i) => a.classList.toggle("ativa", i === indiceAtivo));
    } else if(e.key === "Enter" && indiceAtivo >= 0 && sugestoesAtuais[indiceAtivo]){
      e.preventDefault(); location.href = sugestoesAtuais[indiceAtivo].url;
    } else if(e.key === "Escape"){ fecha(); }
  });
  document.addEventListener("click", e => {
    if(!e.target.closest(".busca-wrap")) fecha();
  });
  const qParam = new URLSearchParams(location.search).get("q");
  if(qParam){ campoBusca.value = qParam;
    campoBusca.dispatchEvent(new Event("input", {bubbles:true})); }
}
document.addEventListener("keydown", e => {
  if(e.key === "/" && campoBusca &&
     !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){
    e.preventDefault(); campoBusca.focus(); campoBusca.scrollIntoView({block:"center"});
  }
});
$$(".tag[data-tag]").forEach(tag => tag.addEventListener("click", () => {
  if(campoBusca){
    campoBusca.value = tag.dataset.tag;
    campoBusca.dispatchEvent(new Event("input", {bubbles:true}));
    campoBusca.scrollIntoView({block:"center"});
  } else {
    const script = document.querySelector('script[src$="assets/app.js"]');
    const prefixo = script ? script.getAttribute("src").replace("assets/app.js","") : "";
    location.href = prefixo + "index.html?q=" + encodeURIComponent(tag.dataset.tag);
  }
}));

/* ---------- kit da semana ---------- */
const CHAVE_KIT = "pc-kit";
const DIAS = ["seg","ter","qua","qui","sex"];
const DIA_NOME = {seg:"Segunda",ter:"Terça",qua:"Quarta",qui:"Quinta",sex:"Sexta"};
const lerKit = () => { try { return JSON.parse(localStorage.getItem(CHAVE_KIT)) || []; } catch(e){ return []; } };
const salvarKit = k => { localStorage.setItem(CHAVE_KIT, JSON.stringify(k)); pintaContadorKit(); };
function pintaContadorKit(){
  const n = lerKit().length;
  $$('nav.menu a[href$="kit.html"], .menu-links a[href$="kit.html"]').forEach(a => {
    a.innerHTML = "🧺 Kit da Semana" + (n ? ' <span class="kit-badge">'+n+"</span>" : "");
  });
}
pintaContadorKit();
function pintaBotoesKit(){
  const slugs = lerKit().map(i => i.slug);
  $$("[data-kit-add]").forEach(b => {
    const dentro = slugs.includes(b.dataset.slug);
    b.textContent = dentro ? "✓ No kit da semana" : "🧺 Adicionar ao kit";
    b.classList.toggle("no-kit", dentro);
    b.setAttribute("aria-pressed", dentro ? "true" : "false");
  });
}
$$("[data-kit-add]").forEach(btn => btn.addEventListener("click", () => {
  let kit = lerKit();
  if(kit.some(i => i.slug === btn.dataset.slug)){
    kit = kit.filter(i => i.slug !== btn.dataset.slug);
  } else {
    const usados = new Set(kit.map(i => i.dia));
    const dia = DIAS.find(d => !usados.has(d)) || "seg";
    kit.push({slug: btn.dataset.slug, titulo: btn.dataset.titulo,
              url: btn.dataset.url.replace(/^(\.\.\/)+/, ""),
              tempo: parseInt(btn.dataset.tempo || "15", 10), dia});
  }
  salvarKit(kit); pintaBotoesKit();
  if($("#kit-grade")) desenhaKit();
}));
pintaBotoesKit();

function desenhaKit(){
  const grade = $("#kit-grade"); if(!grade) return;
  const kit = lerKit();
  const resumo = $("#kit-resumo");
  if(resumo) resumo.textContent = kit.length
    ? kit.length + " dinâmica(s) no kit · " + kit.reduce((s,i)=>s+i.tempo,0) + " min no total da semana"
    : "Kit vazio por enquanto — adicione dinâmicas pelo botão 🧺 nos cards.";
  grade.innerHTML = DIAS.map(dia => {
    const itens = kit.map((item, idx) => ({item, idx})).filter(x => x.item.dia === dia);
    const total = itens.reduce((s,x)=>s+x.item.tempo,0);
    return '<section class="kit-dia" data-dia="'+dia+'"><h2>'+DIA_NOME[dia]+
      (total ? ' <span class="kit-total">'+total+' min</span>' : "") + '</h2>' +
      (itens.length ? itens.map(({item, idx}) =>
        '<article class="kit-item"><a href="'+item.url+'">'+escHtml(item.titulo)+'</a>'+
        '<span class="kit-meta">⏱ '+item.tempo+' min</span>'+
        '<label>Dia <select data-kit-dia="'+idx+'">' +
          DIAS.map(d => '<option value="'+d+'"'+(d===item.dia?" selected":"")+'>'+DIA_NOME[d]+'</option>').join("") +
        '</select></label>'+
        '<span class="kit-botoes">'+
        '<button type="button" data-kit-sobe="'+idx+'" aria-label="Subir">↑</button>'+
        '<button type="button" data-kit-desce="'+idx+'" aria-label="Descer">↓</button>'+
        '<button type="button" data-kit-remove="'+idx+'" aria-label="Remover do kit">✕</button>'+
        '</span></article>').join("")
      : '<p class="kit-vazio">Nada aqui ainda.</p>') + '</section>';
  }).join("");
  $$("[data-kit-dia]", grade).forEach(sel => sel.addEventListener("change", () => {
    const kit2 = lerKit(); kit2[+sel.dataset.kitDia].dia = sel.value;
    salvarKit(kit2); desenhaKit();
  }));
  $$("[data-kit-remove]", grade).forEach(b => b.addEventListener("click", () => {
    const kit2 = lerKit(); kit2.splice(+b.dataset.kitRemove, 1);
    salvarKit(kit2); desenhaKit(); pintaBotoesKit();
  }));
  const move = (idx, delta) => {
    const kit2 = lerKit(); const j = idx + delta;
    if(j < 0 || j >= kit2.length) return;
    [kit2[idx], kit2[j]] = [kit2[j], kit2[idx]];
    salvarKit(kit2); desenhaKit();
  };
  $$("[data-kit-sobe]", grade).forEach(b => b.addEventListener("click", () => move(+b.dataset.kitSobe, -1)));
  $$("[data-kit-desce]", grade).forEach(b => b.addEventListener("click", () => move(+b.dataset.kitDesce, 1)));
}
if($("#kit-grade")){
  desenhaKit();
  const imp = $("#kit-imprimir");
  if(imp) imp.addEventListener("click", () => { document.body.classList.add("imprimir-kit"); print();
    setTimeout(()=>document.body.classList.remove("imprimir-kit"), 500); });
  const lim = $("#kit-limpar");
  if(lim) lim.addEventListener("click", () => { salvarKit([]); desenhaKit(); pintaBotoesKit(); });
}

/* ---------- contadores animados + artigo do dia + revelar ao rolar ---------- */
const contadores = $$("[data-contador]");
if(contadores.length){
  const anima = el => {
    const alvo = parseInt(el.dataset.contador, 10);
    if(reduzMovimento){ el.textContent = alvo.toLocaleString("pt-BR"); return; }
    const ini = performance.now(), dur = 1100;
    const passo = t => {
      const p = Math.min(1, (t - ini) / dur);
      el.textContent = Math.round(alvo * (1 - Math.pow(1 - p, 3))).toLocaleString("pt-BR");
      if(p < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if(e.isIntersecting){ anima(e.target); io.unobserve(e.target); }
  }), {threshold:.4});
  contadores.forEach(c => io.observe(c));
}
/* ---------- painel vivo: sugestão do momento + curiosidades ---------- */
(function(){
  const textoEl = $("#momento-texto"), linkEl = $("#momento-link");
  if(textoEl && linkEl){
    const agora = new Date(), dia = agora.getDay(), hora = agora.getHours();
    const S = (texto, rotulo, href) => ({texto, rotulo, href});
    let s;
    if(dia === 0 && hora >= 16) s = S("Domingo à noite não precisa virar plantão de planejamento: monte a semana em 20 minutos e feche o caderno.", "Planejar a semana em 20 min", "artigos/planeje-a-semana-em-20-minutos.html");
    else if(dia === 0) s = S("Domingo é dia de recarregar: uma leitura curta da seção Leitura, sem compromisso com a segunda.", "Ler um texto curto", "leitura.html");
    else if(dia === 1 && hora < 12) s = S("Segunda de manhã pede abertura rápida: gere uma dinâmica de papel e caneta para acordar a turma sem preparar nada.", "Dinâmica de abertura", "dinamica.html");
    else if(dia === 6) s = S("Sábado, professor: nada de corrigir prova hoje. Que tal o quiz rápido ou uma leitura leve?", "Fazer o quiz do professor", "quiz.html");
    else if(dia === 5 && hora >= 12) s = S("Sexta à tarde: feche a semana com uma dinâmica leve e deixe a correção para segunda — sábado não é dia de corrigir prova.", "Fechamento leve de sexta", "dinamica.html");
    else if(dia === 4 && hora >= 16) s = S("Quinta no fim do dia é a hora de montar o Kit da Semana e entrar na sexta com tudo escolhido.", "Montar o Kit da Semana", "kit.html");
    else if(hora >= 20) s = S("Já é noite: em vez de planejar do zero, gere a dinâmica de amanhã em um minuto e vá viver sua vida.", "Gerar a dinâmica de amanhã", "dinamica.html");
    else if(hora < 12) s = S("Bom dia! Antes da primeira aula, uma dinâmica rápida de abertura muda o clima da turma inteira.", "Dinâmica rápida de abertura", "dinamica.html");
    else if(hora >= 17) s = S("Fim de tarde: o medidor de barulho projetado na parede faz a turma se autorregular sem você gritar.", "Abrir o medidor de barulho", "ferramentas.html#medidor-decibeis");
    else s = S("No meio do dia, uma leitura de poucos minutos rende ideia para a próxima aula — a seção Leitura tem textos curtos por tema.", "Ler algo rápido", "leitura.html");
    textoEl.textContent = s.texto;
    linkEl.textContent = s.rotulo;
    linkEl.href = s.href;
  }
  const itens = $$("#curiosidades .curiosidade");
  if(itens.length > 1){
    let atual = 0, timer = null;
    const mostra = i => {
      atual = (i + itens.length) % itens.length;
      itens.forEach((li, j) => li.classList.toggle("ativa", j === atual));
    };
    const gira = () => { if(!reduzMovimento) timer = setInterval(() => mostra(atual + 1), 7000); };
    const para = () => { if(timer) clearInterval(timer); timer = null; };
    const ant = $("#curiosidade-anterior"), prox = $("#curiosidade-proxima");
    if(ant) ant.addEventListener("click", () => { para(); mostra(atual - 1); gira(); });
    if(prox) prox.addEventListener("click", () => { para(); mostra(atual + 1); gira(); });
    gira();
  }
})();
const destaqueDia = $("#artigo-do-dia");
if(destaqueDia && window.TODOS_POSTS && window.TODOS_POSTS.length){
  const hoje = new Date();
  const semente = hoje.getFullYear()*372 + (hoje.getMonth()+1)*31 + hoje.getDate();
  const p = window.TODOS_POSTS[semente % window.TODOS_POSTS.length];
  destaqueDia.innerHTML =
    '<span class="etiqueta" style="background:'+p.cor+'">⭐ Artigo do dia · '+escHtml(p.secaoNome)+'</span>'+
    '<h2><a href="'+p.url+'">'+escHtml(p.titulo)+'</a></h2><p>'+escHtml(p.resumo)+'</p>'+
    '<a class="btn btn-amarelo" href="'+p.url+'">Ler agora</a>';
}
if(!reduzMovimento && "IntersectionObserver" in window){
  const alvos = $$(".card, .secao-bloco, .venda, .ferr, .quiz-teaser, .destaque-dia");
  alvos.forEach(a => a.classList.add("revelar"));
  const io2 = new IntersectionObserver(es => es.forEach(e => {
    if(e.isIntersecting){ e.target.classList.add("visivel"); io2.unobserve(e.target); }
  }), {threshold:.08});
  alvos.forEach(a => io2.observe(a));
  setTimeout(() => alvos.forEach(a => {
    const r = a.getBoundingClientRect();
    if(r.top < innerHeight && r.bottom > 0) a.classList.add("visivel");
  }), 900);
}

/* ---------- sumário automático do artigo (TOC + scrollspy) ---------- */
const toc = $("#toc");
if(toc && texto){
  const titulos = $$("h2, h3", texto);
  if(titulos.length >= 3){
    titulos.forEach((h,i) => { h.id = "secao-" + i; });
    toc.innerHTML = "<strong>Neste artigo</strong><ol>" + titulos.map((h,i) =>
      '<li class="'+(h.tagName==="H3"?"sub":"")+'"><a href="#secao-'+i+'" data-toc="'+i+'">'+
      escHtml(h.textContent)+"</a></li>").join("") + "</ol>";
    toc.classList.remove("oculto");
    const links = $$("[data-toc]", toc);
    const io3 = new IntersectionObserver(es => es.forEach(e => {
      if(e.isIntersecting){
        const i = titulos.indexOf(e.target);
        links.forEach((a,j) => a.classList.toggle("atual", j === i));
      }
    }), {rootMargin:"-15% 0px -70% 0px"});
    titulos.forEach(h => io3.observe(h));
  }
}

/* ---------- modo apresentação da dinâmica ---------- */
const btnApresentar = $("#modo-apresentacao");
if(btnApresentar && texto){
  btnApresentar.addEventListener("click", () => {
    let passos = $$("ol li", texto).map(li => li.textContent.trim()).filter(Boolean);
    if(passos.length < 2)
      passos = $$("h2", texto).map(h => h.textContent.trim()).filter(Boolean);
    if(!passos.length) passos = ["Abra o artigo e siga o passo a passo com a turma."];
    const titulo = ($(".artigo h1") || {}).textContent || "Dinâmica";
    let atual = 0;
    const tela = document.createElement("div");
    tela.className = "apresentacao"; tela.setAttribute("role","dialog");
    tela.setAttribute("aria-label","Modo apresentação: " + titulo);
    tela.innerHTML =
      '<div class="ap-topo"><span>'+escHtml(titulo)+'</span>'+
      '<button type="button" class="ap-fechar" aria-label="Fechar apresentação">✕</button></div>'+
      '<div class="ap-passo" aria-live="polite"></div>'+
      '<div class="ap-pontos"></div>'+
      '<div class="ap-nav"><button type="button" class="btn ap-antes">← Anterior</button>'+
      '<span class="ap-conta"></span>'+
      '<button type="button" class="btn btn-amarelo ap-depois">Próximo →</button></div>';
    document.body.appendChild(tela);
    document.body.style.overflow = "hidden";
    const passoEl = $(".ap-passo", tela), conta = $(".ap-conta", tela), pontos = $(".ap-pontos", tela);
    function pinta(){
      passoEl.innerHTML = '<span class="ap-num">Passo '+(atual+1)+'</span><p>'+escHtml(passos[atual])+"</p>";
      conta.textContent = (atual+1) + " de " + passos.length;
      pontos.innerHTML = passos.map((_,i) =>
        '<i class="'+(i===atual?"atual":"")+'"></i>').join("");
      $(".ap-antes", tela).disabled = atual === 0;
      $(".ap-depois", tela).textContent = atual === passos.length-1 ? "Terminar ✓" : "Próximo →";
    }
    function fecha(){
      tela.remove(); document.body.style.overflow = "";
      document.removeEventListener("keydown", teclas);
      btnApresentar.focus();
    }
    function avanca(d){
      if(d > 0 && atual === passos.length-1){ fecha(); return; }
      atual = Math.max(0, Math.min(passos.length-1, atual + d)); pinta();
    }
    function teclas(e){
      if(e.key === "ArrowRight" || e.key === " "){ e.preventDefault(); avanca(1); }
      else if(e.key === "ArrowLeft") avanca(-1);
      else if(e.key === "Escape") fecha();
    }
    document.addEventListener("keydown", teclas);
    $(".ap-depois", tela).addEventListener("click", () => avanca(1));
    $(".ap-antes", tela).addEventListener("click", () => avanca(-1));
    $(".ap-fechar", tela).addEventListener("click", fecha);
    tela.addEventListener("click", e => { if(e.target === tela) avanca(1); });
    if(tela.requestFullscreen) tela.requestFullscreen().catch(()=>{});
    pinta();
  });
}

/* ---------- ferramentas: formador de grupos ---------- */
const btnGrupos = $("#formar-grupos");
if(btnGrupos){
  let ultimoResultado = "";
  btnGrupos.addEventListener("click", () => {
    const nomes = $("#grupos-nomes").value.split("\n").map(s=>s.trim()).filter(Boolean);
    const saida = $("#grupos-saida");
    if(nomes.length < 2){ saida.innerHTML = "<p><strong>Cole pelo menos 2 nomes.</strong></p>"; return; }
    const tamanho = parseInt($("#grupos-tamanho").value, 10);
    let qtd = parseInt($("#grupos-qtd").value, 10) || 4;
    if(tamanho >= 2) qtd = Math.max(1, Math.ceil(nomes.length / tamanho));
    qtd = Math.min(qtd, nomes.length);
    const embaralhados = [...nomes];
    for(let i = embaralhados.length - 1; i > 0; i--){
      const j = Math.floor(Math.random() * (i + 1));
      [embaralhados[i], embaralhados[j]] = [embaralhados[j], embaralhados[i]];
    }
    const grupos = Array.from({length: qtd}, () => []);
    embaralhados.forEach((nome, i) => grupos[i % qtd].push(nome));
    const cores = ["#FFC400","#7ED3A7","#FF9D94","#9DB8F2","#FFC48F","#C9A7EB"];
    saida.innerHTML = grupos.map((g, i) =>
      '<div class="grupo"><h3><span class="ponto" style="background:'+cores[i % cores.length]+'"></span> Grupo '+(i+1)+
      ' <span class="kit-total">'+g.length+' alunos</span></h3><ol>'+
      g.map(n => "<li>"+escHtml(n)+"</li>").join("")+"</ol></div>").join("");
    ultimoResultado = grupos.map((g,i) => "Grupo " + (i+1) + ": " + g.join(", ")).join("\n");
  });
  const copiarG = $("#grupos-copiar");
  if(copiarG) copiarG.addEventListener("click", async () => {
    if(!ultimoResultado){ copiarG.textContent = "Forme os grupos primeiro"; }
    else {
      try { await navigator.clipboard.writeText(ultimoResultado); copiarG.textContent = "Grupos copiados ✓"; }
      catch(e){ copiarG.textContent = "Não consegui copiar"; }
    }
    setTimeout(() => copiarG.textContent = "Copiar resultado", 2400);
  });
}

/* ---------- ferramentas: calculadora de média ---------- */
const mediaLinhas = $("#media-linhas");
if(mediaLinhas){
  let contadorLinha = 0;
  function novaLinha(nota, peso){
    contadorLinha++;
    const div = document.createElement("div");
    div.className = "linha media-linha";
    div.innerHTML =
      '<label style="font-weight:700">Nota '+contadorLinha+
      ' <input type="number" class="media-nota" min="0" max="10" step="0.1" value="'+(nota ?? "")+'" placeholder="0–10"></label>'+
      '<label style="font-weight:700">Peso <input type="number" class="media-peso" min="0" step="0.5" value="'+(peso ?? 1)+'"></label>'+
      '<button type="button" class="chip media-remove" aria-label="Remover nota">✕</button>';
    mediaLinhas.appendChild(div);
    $$("input", div).forEach(i => i.addEventListener("input", calculaMedia));
    $(".media-remove", div).addEventListener("click", () => { div.remove(); calculaMedia(); });
  }
  function calculaMedia(){
    const notas = $$(".media-linha", mediaLinhas).map(l => ({
      nota: parseFloat($(".media-nota", l).value),
      peso: parseFloat($(".media-peso", l).value)
    })).filter(x => !isNaN(x.nota) && !isNaN(x.peso) && x.peso > 0);
    const meta = parseFloat($("#media-meta").value) || 6;
    const saida = $("#media-resultado"), falta = $("#media-falta");
    if(!notas.length){ saida.textContent = ""; falta.textContent = "Digite as notas para calcular."; return; }
    const somaPesos = notas.reduce((s,x)=>s+x.peso,0);
    const media = notas.reduce((s,x)=>s+x.nota*x.peso,0) / somaPesos;
    saida.textContent = "Média atual: " + media.toFixed(2).replace(".", ",");
    saida.style.color = media >= meta ? "var(--verde)" : "var(--vermelho)";
    if(media >= meta){
      falta.textContent = "✅ Já atingiu a média " + meta.toString().replace(".", ",") + " para passar.";
    } else {
      const precisa = meta * (somaPesos + 1) - notas.reduce((s,x)=>s+x.nota*x.peso,0);
      falta.textContent = precisa > 10
        ? "⚠️ Com uma próxima nota de peso 1, nem 10 alcança a média " + meta + ". Vale conversar sobre recuperação e trabalhos extras."
        : "Para fechar em " + meta.toString().replace(".", ",") + ", precisa de " +
          precisa.toFixed(2).replace(".", ",") + " na próxima avaliação (peso 1).";
    }
  }
  novaLinha(7, 1); novaLinha(5.5, 2); novaLinha("", 1);
  $("#media-add").addEventListener("click", () => novaLinha("", 1));
  $("#media-meta").addEventListener("input", calculaMedia);
  calculaMedia();
}

/* ---------- ferramentas: roleta de temas/perguntas ---------- */
const roletaSaida = $("#roleta-saida");
if(roletaSaida){
  const TEMAS_REDACAO = [
    "O celular na sala de aula: proibição, uso pedagógico ou meio-termo?",
    "A escola pública que eu quero para os meus filhos",
    "Trabalhar e estudar ao mesmo tempo: o que a escola pode fazer?",
    "Inteligência artificial na lição de casa: ajuda ou atalho?",
    "O bairro onde moro daqui a 20 anos",
    "Por que tantos jovens desistem da escola — e como mudar isso",
    "Água, lixo e o futuro da nossa cidade",
    "O professor que marcou a minha vida",
    "Redes sociais e saúde mental dos adolescentes",
    "Ler um livro inteiro ainda faz sentido na era do vídeo curto?",
    "Esporte na escola: lazer, disciplina ou caminho profissional?",
    "A merenda escolar e o direito de aprender sem fome"
  ];
  const PERGUNTAS = [
    "Se você pudesse mudar uma regra da escola, qual seria e por quê?",
    "Qual foi a coisa mais difícil que você já aprendeu? Como conseguiu?",
    "Se a turma fosse uma cidade, quem seria o prefeito e por quê?",
    "Que objeto da sala de aula contaria a melhor história?",
    "Você prefere errar tentando ou acertar sem tentar? Por quê?",
    "Que profissão você inventaria se pudesse criar uma nova?",
    "Qual cheiro te lembra a infância?",
    "Se pudesse almoçar com qualquer pessoa da história, quem seria?",
    "O que você faria com um dia a mais na semana?",
    "Qual é a maior injustiça que você já viu de perto?",
    "Que palavra da nossa língua você acha mais bonita?",
    "Se a escola fosse um jogo, qual seria a fase mais difícil?"
  ];
  function gira(lista){
    let n = 0;
    const t = setInterval(() => {
      roletaSaida.textContent = lista[Math.floor(Math.random()*lista.length)];
      if(++n > 12){ clearInterval(t);
        roletaSaida.textContent = lista[Math.floor(Math.random()*lista.length)]; }
    }, 85);
  }
  $("#roleta-redacao").addEventListener("click", () => gira(TEMAS_REDACAO));
  $("#roleta-pergunta").addEventListener("click", () => gira(PERGUNTAS));
}

/* ---------- ferramentas: checklist semanal ---------- */
const checkLista = $("#check-lista");
if(checkLista){
  const ITENS = [
    "Objetivos da semana definidos por turma",
    "Planejamentos das aulas prontos (ou separados no app)",
    "Atividades para imprimir separadas",
    "Diário de classe atualizado",
    "Correções em dia (ou pilha sob controle)",
    "Material das dinâmicas separado",
    "Recados para as famílias enviados",
    "Avaliação da semana preparada",
    "Uma coisa boa anotada da semana que passou"
  ];
  const CHAVE_CHECK = "pc-checklist";
  const ler = () => { try { return JSON.parse(localStorage.getItem(CHAVE_CHECK)) || []; } catch(e){ return []; } };
  function desenha(){
    const feitos = ler();
    checkLista.innerHTML = ITENS.map((item, i) =>
      '<label class="check-item"><input type="checkbox" data-check="'+i+'"'+
      (feitos.includes(i) ? " checked" : "")+"> <span>"+escHtml(item)+"</span></label>").join("");
    $$("[data-check]", checkLista).forEach(c => c.addEventListener("change", () => {
      let f = ler();
      const i = +c.dataset.check;
      f = c.checked ? [...new Set([...f, i])] : f.filter(x => x !== i);
      localStorage.setItem(CHAVE_CHECK, JSON.stringify(f));
      desenha();
    }));
    const pct = Math.round(feitos.length / ITENS.length * 100);
    $("#check-barra").style.width = pct + "%";
    $("#check-resumo").textContent = feitos.length + " de " + ITENS.length +
      " feitos (" + pct + "%)" + (pct === 100 ? " — semana fechada, domingo livre! 🎉" : "");
  }
  $("#check-zerar").addEventListener("click", () => {
    localStorage.removeItem(CHAVE_CHECK); desenha();
  });
  desenha();
}

/* ---------- ferramentas: calculadora de tempo ---------- */
const btnTempo = $("#tempo-calcular");
if(btnTempo){
  btnTempo.addEventListener("click", () => {
    const planejar = Math.max(0, parseFloat($("#tempo-planejar").value) || 0);
    const corrigir = Math.max(0, parseFloat($("#tempo-corrigir").value) || 0);
    const semanas = Math.max(1, parseFloat($("#tempo-semanas").value) || 40);
    const anoPlanejar = planejar * semanas, anoCorrigir = corrigir * semanas;
    const total = anoPlanejar + anoCorrigir;
    const dias = (total / 24).toFixed(1).replace(".", ",");
    const domingos = Math.round(anoPlanejar / 4);
    $("#tempo-saida").innerHTML =
      '<div class="sorteado" style="font-size:28px">' + total.toLocaleString("pt-BR") +
      ' horas por ano</div>' +
      "<p>São <strong>" + anoPlanejar.toLocaleString("pt-BR") + " h planejando</strong> e <strong>" +
      anoCorrigir.toLocaleString("pt-BR") + " h corrigindo</strong> — o equivalente a <strong>" + dias +
      " dias inteiros</strong> da sua vida por ano letivo. Só o planejamento, a 4 horas por domingo, " +
      "consome uns <strong>" + domingos + " domingos</strong>.</p>" +
      "<p>Com planejamentos prontos para adaptar (em vez de criar do zero), boa parte dessas " +
      anoPlanejar.toLocaleString("pt-BR") + " horas volta para você. É exatamente para isso que existe o " +
      "<strong>App Professor Cansado</strong>: app vivo com 3.560 planejamentos BNCC, dinâmicas e ferramentas por R$ 37.</p>" +
      '<div class="linha"><a class="btn btn-amarelo" href="https://profcansado.github.io/">Quero o App — Kiwify</a>' +
      '<a class="btn" href="https://pay.hotmart.com/V108846732U?checkoutMode=10">Comprar na Hotmart</a></div>';
  });
}

/* ---------- quiz do professor ---------- */
const quizPergunta = $("#quiz-pergunta");
if(quizPergunta){
  const PERGUNTAS_QUIZ = [
    {p:"Em que ano a BNCC da Educação Infantil e do Ensino Fundamental foi homologada?",
     o:["2015","2017","2020","2023"], certa:1,
     exp:"A BNCC da Educação Infantil e do Ensino Fundamental foi homologada em dezembro de 2017; a do Ensino Médio veio em 2018."},
    {p:"Quantos dias letivos mínimos a LDB exige por ano na educação básica?",
     o:["180 dias","190 dias","200 dias","220 dias"], certa:2,
     exp:"A LDB (Lei 9.394/1996) exige no mínimo 200 dias de efetivo trabalho escolar."},
    {p:"A CAPES é responsável principalmente por quê?",
     o:["Construir escolas municipais","Fomentar e avaliar a pós-graduação stricto sensu",
        "Definir o calendário escolar","Pagar o piso salarial dos professores"], certa:1,
     exp:"A CAPES fomenta e avalia a pós-graduação (mestrado e doutorado) e também apoia a formação de professores da educação básica."},
    {p:"O CNPq financia principalmente…",
     o:["Merenda escolar","Transporte dos alunos","Pesquisa científica e bolsas de iniciação científica",
        "Reforma de quadras"], certa:2,
     exp:"O CNPq é a agência federal de fomento à pesquisa científica, com bolsas inclusive de iniciação científica."},
    {p:"A lei do piso salarial nacional do magistério é de que ano?",
     o:["1996","2008","2015","2022"], certa:1,
     exp:"O piso salarial profissional nacional do magistério foi criado pela Lei 11.738/2008."},
    {p:"O que aconteceu com o FUNDEB em 2020?",
     o:["Foi extinto","Virou permanente, com mais recursos da União",
        "Passou a valer só para o Ensino Médio","Virou um programa de merenda"], certa:1,
     exp:"A Emenda Constitucional 108/2020 tornou o FUNDEB permanente e ampliou a complementação da União."}
  ];
  let atual = 0, acertos = 0, respondeu = false;
  const opcoesEl = $("#quiz-opcoes"), feedback = $("#quiz-feedback"),
        proxima = $("#quiz-proxima"), contagem = $("#quiz-contagem"),
        barraQ = $("#quiz-barra"), resultado = $("#quiz-resultado");
  function desenhaPergunta(){
    respondeu = false;
    const q = PERGUNTAS_QUIZ[atual];
    contagem.textContent = "Pergunta " + (atual+1) + " de " + PERGUNTAS_QUIZ.length +
      " · Acertos: " + acertos;
    barraQ.style.width = (atual / PERGUNTAS_QUIZ.length * 100) + "%";
    quizPergunta.textContent = q.p;
    feedback.textContent = "";
    proxima.classList.add("oculto");
    opcoesEl.innerHTML = q.o.map((op,i) =>
      '<button type="button" class="quiz-opcao" data-op="'+i+'">'+escHtml(op)+"</button>").join("");
    $$(".quiz-opcao", opcoesEl).forEach(b => b.addEventListener("click", () => {
      if(respondeu) return; respondeu = true;
      const i = +b.dataset.op, ok = i === q.certa;
      if(ok) acertos++;
      $$(".quiz-opcao", opcoesEl).forEach((x,j) => {
        x.disabled = true;
        if(j === q.certa) x.classList.add("certa");
        else if(j === i) x.classList.add("errada");
      });
      feedback.innerHTML = (ok ? "✅ <strong>Isso!</strong> " : "❌ <strong>Quase.</strong> ") + escHtml(q.exp);
      contagem.textContent = "Pergunta " + (atual+1) + " de " + PERGUNTAS_QUIZ.length +
        " · Acertos: " + acertos;
      proxima.textContent = atual === PERGUNTAS_QUIZ.length-1 ? "Ver meu resultado" : "Próxima pergunta";
      proxima.classList.remove("oculto");
    }));
  }
  proxima.addEventListener("click", () => {
    atual++;
    if(atual < PERGUNTAS_QUIZ.length){ desenhaPergunta(); return; }
    barraQ.style.width = "100%";
    quizPergunta.textContent = "Seu resultado";
    opcoesEl.innerHTML = ""; feedback.textContent = ""; proxima.classList.add("oculto");
    contagem.textContent = acertos + " de " + PERGUNTAS_QUIZ.length + " acertos";
    const perfil = acertos === 6 ? "🏆 Gabaritou! Você domina a educação brasileira."
      : acertos >= 4 ? "🎓 Professor antenado: você acompanha a educação de verdade."
      : acertos >= 2 ? "📚 No caminho: a sala de aula ensina o que o papel não mostra."
      : "🌱 Começando agora — e tudo bem: é para isso que este blog existe.";
    const textoWhats = "Fiz o Quiz do Professor no Blog Professor Cansado e acertei " +
      acertos + " de " + PERGUNTAS_QUIZ.length + "! " + perfil +
      " Tenta aí: https://profcansado.github.io/blog/quiz.html";
    resultado.innerHTML = '<div class="sorteado">' + acertos + "/" + PERGUNTAS_QUIZ.length + "</div>" +
      "<p style='text-align:center;font-weight:700'>" + perfil + "</p>" +
      '<div class="linha" style="justify-content:center">' +
      '<a class="btn btn-verde" target="_blank" rel="noopener" href="https://wa.me/?text=' +
        encodeURIComponent(textoWhats) + '">Compartilhar no WhatsApp</a>' +
      '<button class="btn" type="button" id="quiz-refazer">Refazer o quiz</button></div>' +
      "<p style='margin-top:16px'>E para o planejamento não roubar seu domingo: <strong>App Professor Cansado</strong>, " +
      "app vivo com 3.560 planejamentos BNCC, dinâmicas e ferramentas por R$ 37.</p>" +
      '<div class="linha"><a class="btn btn-amarelo" href="https://profcansado.github.io/">Quero o App — Kiwify</a>' +
      '<a class="btn" href="https://pay.hotmart.com/V108846732U?checkoutMode=10">Comprar na Hotmart</a></div>';
    resultado.classList.remove("oculto");
    $("#quiz-refazer").addEventListener("click", () => {
      atual = 0; acertos = 0; resultado.classList.add("oculto"); desenhaPergunta();
    });
  });
  desenhaPergunta();
}


/* ---------- ferramentas: medidor de decibéis ---------- */
(function(){
  const palco = $("#db-palco");
  // lógica pura (testável com dados sintéticos)
  function rmsParaDb(rms, calibracao){
    if(!rms || rms <= 0) return 30;
    const db = 20 * Math.log10(rms) + (calibracao == null ? 90 : calibracao);
    return Math.max(30, Math.min(110, db));
  }
  function faixaDoDb(db, limiteAmarelo, limiteVermelho){
    if(db >= limiteVermelho) return "vermelho";
    if(db >= limiteAmarelo) return "amarelo";
    return "verde";
  }
  // comparativo com sons reais (dBA típicos CDC/NIOSH/OMS)
  const COMPARATIVOS = [
    {ate:35,  frase:"Isso é o barulho de um sussurro a 1 metro. Silêncio de prova — momento raro, registrem."},
    {ate:45,  frase:"Isso é o barulho de uma biblioteca. Dá para ouvir a página virando."},
    {ate:55,  frase:"Isso é o barulho de uma chuva moderada lá fora. Clima de concentração."},
    {ate:63,  frase:"Isso é o barulho de uma conversa normal, de pertinho. Uma conversa por vez e funciona."},
    {ate:68,  frase:"Isso é o barulho de uma conversa animada, com risadas. A energia subiu — segurem as rédeas."},
    {ate:73,  frase:"A turma está competindo com um aspirador de pó ligado. Spoiler: ninguém ganha essa disputa."},
    {ate:78,  frase:"Isso é o barulho de um restaurante lotado na hora do almoço. Cadê o garçom dessa sala?"},
    {ate:88,  frase:"Isso é o barulho do trânsito pesado — ou de um secador de cabelo no máximo. Para falar, só gritando."},
    {ate:95,  frase:"Isso é o barulho de um cortador de grama — ou de uma motocicleta passando. A aula virou obra."},
    {ate:105, frase:"Isso é o barulho de um show — ou do trem do metrô chegando. E ninguém pagou ingresso."},
    {ate:115, frase:"Isso é o barulho de uma motosserra, ou de uma buzina bem do lado. Socorro, tímpanos."},
    {ate:125, frase:"Isso é o barulho de uma sirene de ambulância de perto — ou de um avião decolando a 300 metros."},
    {ate:135, frase:"Isso é o barulho de uma turbina de avião a 30 metros. É o limiar da dor — impossível numa sala, ainda bem."},
    {ate:Infinity, frase:"Isso é o barulho de um jato decolando de perto, ou de fogos estourando ao lado. Nem pensar."}
  ];
  function comparativoDoDb(db){
    const i = COMPARATIVOS.findIndex(c => db < c.ate);
    return {indice: i, frase: COMPARATIVOS[i].frase};
  }
  window.PCDecibel = {rmsParaDb, faixaDoDb, comparativoDoDb};
  if(!palco) return;

  const valorEl = $("#db-valor"), barraEl = $("#db-barra-preenche"),
        medidorEl = $("#db-medidor"), picoEl = $("#db-pico"), mediaEl = $("#db-media"),
        estadoEl = $("#db-estado"), erroEl = $("#db-erro"),
        btnIniciar = $("#db-iniciar"), btnParar = $("#db-parar"),
        canvas = $("#db-historico"), ctx = canvas.getContext ? canvas.getContext("2d") : null;
  const luzesDb = {verde: $("#db-luz-verde"), amarelo: $("#db-luz-amarelo"), vermelho: $("#db-luz-vermelho")};
  const comparativoEl = $("#db-comparativo"), seloOuvidoEl = $("#db-selo-ouvido");
  const reguaItens = $$("[data-db-faixa]");
  const FRASE_NEUTRA = comparativoEl ? comparativoEl.textContent : "";
  let ultimaFaixaComp = -1;
  function mostraComparativo(db){
    const comp = comparativoDoDb(db);
    if(comp.indice !== ultimaFaixaComp){
      ultimaFaixaComp = comp.indice;
      if(comparativoEl) comparativoEl.textContent = comp.frase;
      reguaItens.forEach((li, i) => {
        li.classList.toggle("atual", i === comp.indice);
        if(i === comp.indice) li.setAttribute("aria-current", "true");
        else li.removeAttribute("aria-current");
      });
    }
    if(seloOuvidoEl) seloOuvidoEl.hidden = db < 85;
  }
  function limpaComparativo(){
    ultimaFaixaComp = -1;
    if(comparativoEl) comparativoEl.textContent = FRASE_NEUTRA;
    if(seloOuvidoEl) seloOuvidoEl.hidden = true;
    reguaItens.forEach(li => { li.classList.remove("atual"); li.removeAttribute("aria-current"); });
  }
  const ESTADOS = {verde:["🟢 Tranquilo","#159A6C"], amarelo:["🟡 Atenção, voz baixinha","#B8860B"],
                   vermelho:["🔴 Barulho demais!","#E63B2E"]};

  // calibração e limites salvos
  const calibEl = $("#db-calibracao"), calibValor = $("#db-calibracao-valor");
  const limA = $("#db-limite-amarelo"), limV = $("#db-limite-vermelho");
  try{
    const cal = localStorage.getItem("pc-db-calibracao");
    if(cal) calibEl.value = cal;
    const lims = JSON.parse(localStorage.getItem("pc-db-limites") || "null");
    if(lims){ limA.value = lims.amarelo; limV.value = lims.vermelho; }
  }catch(e){}
  calibValor.textContent = calibEl.value;
  calibEl.addEventListener("input", () => {
    calibValor.textContent = calibEl.value;
    localStorage.setItem("pc-db-calibracao", calibEl.value);
  });
  const salvaLimites = () => localStorage.setItem("pc-db-limites",
    JSON.stringify({amarelo:+limA.value || 55, vermelho:+limV.value || 70}));
  limA.addEventListener("input", salvaLimites);
  limV.addEventListener("input", salvaLimites);

  let stream = null, audioCtx = null, analyser = null, raf = null;
  let pico = 0, historico = [], ultimos = [], ultimoDesenho = 0, ultimaAmostra = 0;

  function desenhaHistorico(){
    if(!ctx) return;
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--creme") || "#FFF6E9";
    ctx.fillRect(0,0,W,H);
    // faixas de fundo
    const y = db => H - ((Math.max(30,Math.min(100,db)) - 30) / 70) * H;
    ctx.fillStyle = "rgba(21,154,108,.18)"; ctx.fillRect(0, y(+limA.value||55), W, H - y(+limA.value||55));
    ctx.fillStyle = "rgba(255,196,0,.25)"; ctx.fillRect(0, y(+limV.value||70), W, y(+limA.value||55) - y(+limV.value||70));
    ctx.fillStyle = "rgba(230,59,46,.18)"; ctx.fillRect(0, 0, W, y(+limV.value||70));
    if(historico.length < 2) return;
    ctx.beginPath();
    historico.forEach((db,i) => {
      const x = (i / 119) * W;
      i === 0 ? ctx.moveTo(x, y(db)) : ctx.lineTo(x, y(db));
    });
    ctx.strokeStyle = "#1649C8"; ctx.lineWidth = 3; ctx.stroke();
  }
  desenhaHistorico();

  function mostraDb(db){
    const faixa = faixaDoDb(db, +limA.value || 55, +limV.value || 70);
    valorEl.textContent = Math.round(db);
    valorEl.style.color = ESTADOS[faixa][1];
    const pct = Math.max(0, Math.min(100, ((db - 30) / 70) * 100));
    barraEl.style.width = pct + "%";
    medidorEl.setAttribute("aria-valuenow", Math.round(db));
    Object.entries(luzesDb).forEach(([nome, el]) =>
      el.classList.toggle("acesa", nome === faixa));
    estadoEl.textContent = ESTADOS[faixa][0];
    estadoEl.style.color = ESTADOS[faixa][1];
    mostraComparativo(db);
    palco.classList.toggle("alerta", faixa === "vermelho");
    if(db > pico){ pico = db; picoEl.textContent = Math.round(pico); }
    const agora = performance.now();
    ultimos.push({t: agora, db});
    ultimos = ultimos.filter(u => agora - u.t <= 10000);
    mediaEl.textContent = Math.round(ultimos.reduce((s,u)=>s+u.db,0) / ultimos.length);
    if(agora - ultimaAmostra >= 250){
      ultimaAmostra = agora;
      historico.push(db);
      if(historico.length > 120) historico.shift();
      desenhaHistorico();
    }
    return faixa;
  }
  // estado simulado (testes e demonstração sem microfone)
  window.PCDecibel.simularDb = db => mostraDb(db);
  window.PCDecibel.simularRms = rms => mostraDb(rmsParaDb(rms, +calibEl.value));

  function loop(){
    raf = requestAnimationFrame(loop);
    const agora = performance.now();
    if(agora - ultimoDesenho < 100) return;
    ultimoDesenho = agora;
    let rms;
    if(analyser.getFloatTimeDomainData){
      const dados = new Float32Array(analyser.fftSize);
      analyser.getFloatTimeDomainData(dados);
      rms = Math.sqrt(dados.reduce((s,v)=>s+v*v,0) / dados.length);
    } else {
      const dados = new Uint8Array(analyser.fftSize);
      analyser.getByteTimeDomainData(dados);
      rms = Math.sqrt(dados.reduce((s,v)=>{const x=(v-128)/128;return s+x*x;},0) / dados.length);
    }
    mostraDb(rmsParaDb(rms, +calibEl.value));
  }

  async function iniciar(){
    erroEl.textContent = "";
    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia ||
       !(window.AudioContext || window.webkitAudioContext)){
      erroEl.textContent = "Este navegador não suporta medição pelo microfone. Tente no Chrome ou Edge atualizados, de preferência em HTTPS.";
      return;
    }
    try{
      stream = await navigator.mediaDevices.getUserMedia({audio:{
        echoCancellation:false, noiseSuppression:false, autoGainControl:false}});
    }catch(e){
      erroEl.textContent = e && e.name === "NotAllowedError"
        ? "Permissão do microfone negada. Toque no cadeado da barra de endereço, permita o microfone para este site e tente de novo. Nada é gravado nem enviado."
        : "Não consegui acessar o microfone (" + (e && e.name ? e.name : "erro") + "). Confira se outro aplicativo não está usando o microfone e tente de novo.";
      return;
    }
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const fonte = audioCtx.createMediaStreamSource(stream);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 2048;
    fonte.connect(analyser);
    pico = 0; historico = []; ultimos = [];
    picoEl.textContent = "—"; mediaEl.textContent = "—";
    btnIniciar.disabled = true; btnParar.disabled = false;
    estadoEl.textContent = "Medindo…";
    loop();
  }
  function parar(){
    if(raf) cancelAnimationFrame(raf);
    raf = null;
    if(stream) stream.getTracks().forEach(t => t.stop());
    stream = null;
    if(audioCtx) audioCtx.close().catch(()=>{});
    audioCtx = null; analyser = null;
    btnIniciar.disabled = false; btnParar.disabled = true;
    valorEl.textContent = "—"; barraEl.style.width = "0%";
    Object.values(luzesDb).forEach(el => el.classList.remove("acesa"));
    palco.classList.remove("alerta");
    estadoEl.textContent = "Microfone desligado";
    estadoEl.style.color = "";
    limpaComparativo();
  }
  btnIniciar.addEventListener("click", iniciar);
  btnParar.addEventListener("click", parar);
  $("#db-zerar-pico").addEventListener("click", () => { pico = 0; picoEl.textContent = "—"; });
  $("#db-tela-cheia").addEventListener("click", () => {
    palco.classList.toggle("projetando");
    if(palco.requestFullscreen && !document.fullscreenElement)
      palco.requestFullscreen().catch(()=>{});
    else if(document.fullscreenElement) document.exitFullscreen().catch(()=>{});
  });
  document.addEventListener("fullscreenchange", () => {
    if(!document.fullscreenElement) palco.classList.remove("projetando");
  });
  addEventListener("pagehide", () => { if(stream) parar(); });
})();



/* ---------- seção Leitura: busca, temas, ordenação, surpresa, continuar ---------- */
(function(){
  const grade = $("#leitura-grade");
  if(grade){
    const cards = $$("[data-leitura-card]", grade);
    const busca = $("#leitura-busca"), ordem = $("#leitura-ordem"),
          contagem = $("#leitura-contagem"), vazio = $("#leitura-vazio");
    let tema = new URLSearchParams(location.search).get("tema") || "todos";
    const aplica = () => {
      const q = norm(busca ? busca.value : "");
      let visiveis = 0;
      cards.forEach(c => {
        const ok = (tema === "todos" || c.dataset.tema === tema) &&
                   (!q || norm(c.dataset.busca).includes(q));
        c.classList.toggle("oculto", !ok);
        if(ok) visiveis++;
      });
      const ordenados = [...cards].sort((a, b) =>
        ordem.value === "curtos" ? (+a.dataset.minutos - +b.dataset.minutos) ||
                                   b.dataset.data.localeCompare(a.dataset.data)
        : ordem.value === "az" ? a.dataset.titulo.localeCompare(b.dataset.titulo, "pt-BR")
        : b.dataset.data.localeCompare(a.dataset.data));
      ordenados.forEach(c => grade.appendChild(c));
      if(contagem) contagem.textContent = visiveis === cards.length
        ? cards.length + " textos para ler"
        : visiveis + " de " + cards.length + " textos";
      if(vazio) vazio.classList.toggle("oculto", visiveis > 0);
      $$("[data-leitura-tema]").forEach(chip =>
        chip.setAttribute("aria-pressed", chip.dataset.leituraTema === tema ? "true" : "false"));
    };
    $$("[data-leitura-tema]").forEach(chip => chip.addEventListener("click", () => {
      tema = chip.dataset.leituraTema; aplica();
    }));
    if(busca) busca.addEventListener("input", aplica);
    if(ordem) ordem.addEventListener("change", aplica);
    aplica();
    const surpresa = $("#leitura-surpresa");
    if(surpresa && window.LEITURA_TEXTOS && window.LEITURA_TEXTOS.length)
      surpresa.addEventListener("click", () => {
        const t = window.LEITURA_TEXTOS[Math.floor(Math.random() * window.LEITURA_TEXTOS.length)];
        location.href = t.url;
      });
    // continuar lendo (progresso salvo na página do texto)
    const caixa = $("#continuar-lendo");
    if(caixa){
      let progresso = {};
      try { progresso = JSON.parse(localStorage.getItem("pc-leitura-progresso")) || {}; } catch(e){}
      const recentes = Object.values(progresso)
        .filter(p => p.pct > 2 && p.pct < 95)
        .sort((a, b) => b.quando - a.quando).slice(0, 3);
      if(recentes.length){
        caixa.innerHTML = "<h2>▶ Continuar lendo</h2><div class=\"continuar-lista\">" +
          recentes.map(p => '<a class="continuar-item" href="' + p.url + '">' +
            "<strong>" + escHtml(p.titulo) + "</strong>" +
            '<span class="continuar-barra"><i style="width:' + Math.round(p.pct) + '%"></i></span>' +
            "<small>" + Math.round(p.pct) + "% lido</small></a>").join("") + "</div>";
        caixa.classList.remove("oculto");
      }
    }
    // entrada suave dos cards ao rolar (sem esconder se JS/animação falhar)
    if("IntersectionObserver" in window &&
       !matchMedia("(prefers-reduced-motion: reduce)").matches){
      const io = new IntersectionObserver(es => es.forEach(e => {
        if(e.isIntersecting){ e.target.classList.add("visivel"); io.unobserve(e.target); }
      }), {threshold:.06});
      cards.forEach(c => { c.classList.add("revelar"); io.observe(c); });
      setTimeout(() => cards.forEach(c => c.classList.add("visivel")), 1600);
    }
  }
  // página do texto: progresso salvo + tempo restante
  const artigo = $(".leitura-artigo");
  if(artigo){
    const slug = artigo.dataset.leituraSlug;
    const minutos = parseInt(artigo.dataset.leituraMinutos, 10) || 1;
    const restante = $("#leitura-restante");
    const titulo = ($("h1", artigo) || {}).textContent || slug;
    let ultimo = 0;
    const registra = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      const pct = max > 0 ? Math.min(100, h.scrollTop / max * 100) : 100;
      if(restante){
        const faltam = Math.ceil(minutos * (1 - pct / 100));
        restante.textContent = pct >= 98 ? "✓ leitura concluída"
          : "faltam ~" + Math.max(1, faltam) + " min";
      }
      const agora = Date.now();
      if(agora - ultimo < 800) return;
      ultimo = agora;
      let progresso = {};
      try { progresso = JSON.parse(localStorage.getItem("pc-leitura-progresso")) || {}; } catch(e){}
      progresso[slug] = {titulo, url: "leitura/" + slug + ".html", pct, quando: agora};
      try { localStorage.setItem("pc-leitura-progresso", JSON.stringify(progresso)); } catch(e){}
    };
    addEventListener("scroll", registra, {passive:true});
    registra();
  }
})();

/* ---------- gerador inteligente de dinâmica (motor de regras) ----------
   Regra dura (Igor, 2026-12-13): toda dinâmica cabe numa única aula e usa
   NO MÁXIMO papel e caneta/lápis dos alunos. Sem impressos, sem celular,
   sem sair da sala, sem preparação prévia. */
(function(){
  const TODAS_ETAPAS = ["Educação Infantil","Fundamental I","Fundamental II","Ensino Médio"];
  const SEM_INFANTIL = ["Fundamental I","Fundamental II","Ensino Médio"];
  const FUND_MEDIO = ["Fundamental II","Ensino Médio"];
  const SELO = "Papel e caneta · 1 aula · zero preparação";
  // campos: id, nome, acao (o coração da mecânica), etapas, objetivos, momentos,
  // tempo [min,max] (máx. 50 = uma aula), energia, barulho 1-3, formatos,
  // inclusao (facilidades), material ("papel" ou "nenhum"), competicao
  function M(id,nome,acao,etapas,objetivos,momentos,tempo,energia,barulho,formatos,inclusao,extra){
    return Object.assign({id,nome,acao,etapas,objetivos,momentos,tempo,energia,barulho,
      formatos,inclusao,material:"papel",competicao:false}, extra||{});
  }
  const MECANICAS = [
    M("quiz-papel","Quiz no papel","perguntas-relâmpago sobre o tema: cada aluno escreve a resposta na folha e levanta a folha ao mesmo tempo, para ninguém copiar",SEM_INFANTIL,["revisar","fixar","avaliar","ativar"],["desenvolvimento","fechamento"],[10,30],"alta",2,["individual","duplas","grupos"],["tdah","timido","mobilidade"],{competicao:true}),
    M("bilhete-entrada","Bilhete de entrada","na chegada, cada aluno escreve na folha o que lembra do tema e uma dúvida; as dúvidas viram o roteiro da aula",SEM_INFANTIL,["introduzir","revisar","avaliar"],["abertura"],[5,15],"calma",1,["individual"],["autista","timido","mobilidade"]),
    M("antes-depois","Antes e depois","a folha é dividida ao meio: de um lado, o que já sei do tema; do outro, ao fim da aula, o que aprendi de novo",TODAS_ETAPAS,["introduzir","avaliar","fechar"],["abertura","fechamento"],[5,15],"calma",1,["individual"],["autista","timido","mobilidade"]),
    M("pergunta-secreta","Pergunta secreta","cada aluno escreve uma pergunta sobre o tema sem assinar; as folhas são embaralhadas e redistribuídas para responder",SEM_INFANTIL,["revisar","fixar","integrar","avaliar"],["desenvolvimento","fechamento"],[10,25],"moderada",2,["individual","duplas"],["timido","autista"]),
    M("entrevista-papel","Entrevista no papel","a folha circula: cada aluno escreve uma pergunta sobre o tema, passa a folha ao colega, que responde e escreve a próxima pergunta",SEM_INFANTIL,["integrar","introduzir","revisar"],["abertura","desenvolvimento"],[10,25],"moderada",2,["duplas","grupos","turma"],["tdah","mobilidade"]),
    M("historia-cadeia","História em cadeia escrita","cada aluno escreve uma frase de uma história que precisa usar o tema, dobra a folha deixando só a última frase visível e passa adiante",SEM_INFANTIL,["fixar","integrar","ativar"],["desenvolvimento","fechamento"],[10,30],"moderada",2,["turma","grupos"],["timido","visao"]),
    M("telefone-escrito","Telefone sem fio escrito","uma frase sobre o tema é escrita, dobrada e passada de mão em mão, cada um reescrevendo o que entendeu; no fim, compara-se com a original",TODAS_ETAPAS,["integrar","ativar","fechar"],["abertura","fechamento"],[5,15],"moderada",2,["turma","grupos"],["mobilidade","timido"]),
    M("mapa-mental","Mapa mental relâmpago","o tema vai no centro da folha e cada aluno puxa ramificações com palavras, desenhos e setas em tempo marcado; depois compara com a dupla",TODAS_ETAPAS,["introduzir","revisar","fixar"],["abertura","desenvolvimento"],[10,25],"calma",1,["individual","duplas"],["autista","timido","mobilidade"]),
    M("desenho-explica","Desenha e explica","cada aluno desenha o conceito do tema sem escrever a palavra; a dupla adivinha e escreve a explicação do conceito desenhado",TODAS_ETAPAS,["introduzir","revisar","fixar","integrar"],["desenvolvimento","fechamento"],[10,25],"moderada",2,["duplas","individual"],["timido","visao"]),
    M("detetive-erros","Detetive de erros","o professor dita ou escreve frases sobre o tema com erros plantados; cada aluno caça, circula na folha e corrige os erros",SEM_INFANTIL,["revisar","fixar","avaliar"],["desenvolvimento","fechamento"],[10,25],"moderada",1,["individual","duplas"],["autista","timido","mobilidade"]),
    M("detetive-pistas","Detetive das pistas","pistas sobre um conceito do tema são reveladas uma a uma; a cada pista, o aluno anota seu palpite na folha e pode mudar de ideia",TODAS_ETAPAS,["introduzir","revisar","ativar"],["abertura","desenvolvimento"],[10,20],"moderada",2,["individual","turma","grupos"],["autista","timido","mobilidade"]),
    M("tres-dois-um","3-2-1 do tema","cada aluno escreve 3 coisas que aprendeu, 2 exemplos e 1 dúvida sobre o tema; as dúvidas são respondidas em voz alta",SEM_INFANTIL,["revisar","avaliar","fechar"],["fechamento"],[5,15],"calma",1,["individual"],["autista","timido","mobilidade"]),
    M("resumo-uma-frase","Resumo em uma frase","o desafio é resumir o tema numa única frase curta na folha; as melhores frases são lidas e a turma vota na mais completa",FUND_MEDIO,["fixar","avaliar","fechar"],["fechamento","desenvolvimento"],[5,15],"moderada",2,["individual","duplas"],["timido"]),
    M("verdade-mentira","Verdade ou mentira no papel","afirmações sobre o tema: cada aluno escreve V ou M na folha para cada uma e justifica as falsas corrigindo a frase",TODAS_ETAPAS,["revisar","avaliar","ativar","introduzir"],["abertura","fechamento"],[5,20],"alta",2,["individual","turma"],["tdah","timido","mobilidade"]),
    M("semaforo-papel","Semáforo do entendimento","para cada ponto do tema, o aluno escreve na folha verde (entendi), amarelo (mais ou menos) ou vermelho (travei) — sem se expor",TODAS_ETAPAS,["avaliar","fechar","introduzir"],["abertura","fechamento"],[5,10],"calma",1,["individual","turma"],["autista","timido","mobilidade"]),
    M("bingo-papel","Bingo montado na hora","cada aluno desenha a própria cartela 3×3 na folha e preenche com termos do tema; o professor lê definições e a turma marca o termo",TODAS_ETAPAS,["revisar","fixar","avaliar","ativar"],["desenvolvimento","fechamento"],[15,35],"alta",2,["individual","duplas"],["autista","timido","mobilidade"],{competicao:true}),
    M("problema-relogio","Problema contra o relógio","desafio do tema resolvido na folha com tempo marcado; ao final, estratégias diferentes são comparadas",SEM_INFANTIL,["fixar","avaliar","ativar"],["desenvolvimento","fechamento"],[5,20],"moderada",1,["individual","duplas"],["timido","mobilidade"],{competicao:true}),
    M("leilao-ideias","Leilão de ideias","cada dupla recebe 100 pontos fictícios anotados na folha e dá lances nas afirmações sobre o tema que julga verdadeiras; ganha quem investir melhor",FUND_MEDIO,["revisar","fixar","ativar","avaliar"],["desenvolvimento"],[15,35],"alta",3,["duplas","grupos"],["tdah"],{competicao:true}),
    M("tribunal-papel","Tribunal no papel","um caso ligado ao tema é julgado por escrito: acusação e defesa registram argumentos na folha e o júri vota com justificativa",FUND_MEDIO,["fixar","avaliar","introduzir"],["desenvolvimento"],[20,50],"moderada",2,["grupos","turma"],["timido","mobilidade"]),
    M("placar-argumentos","Placar de argumentos","duas posições sobre o tema: cada grupo lista argumentos na folha, troca com o grupo rival e rebate ponto a ponto por escrito",FUND_MEDIO,["introduzir","fixar","avaliar"],["desenvolvimento","fechamento"],[15,40],"moderada",2,["grupos","duplas"],["timido","mobilidade"]),
    M("ranking-justificado","Ranking justificado","cada aluno ordena itens do tema do mais para o menos importante na folha e justifica o primeiro e o último lugar",SEM_INFANTIL,["introduzir","fixar","avaliar"],["abertura","desenvolvimento"],[10,25],"calma",2,["individual","duplas","grupos"],["timido","autista"]),
    M("manchete-tema","Manchete do tema","a turma vira redação: cada grupo escreve a manchete e as três primeiras linhas da notícia do tema, como jornal de verdade",FUND_MEDIO,["fixar","avaliar","introduzir"],["desenvolvimento","fechamento"],[15,40],"moderada",2,["grupos","duplas"],["timido","autista"]),
    M("carta-personagem","Carta ao personagem","cada aluno escreve uma carta curta para um personagem, cientista ou figura ligada ao tema, com uma pergunta e uma opinião",SEM_INFANTIL,["fixar","introduzir","fechar"],["desenvolvimento","fechamento"],[10,30],"calma",1,["individual"],["timido","autista","mobilidade"]),
    M("carta-futuro","Carta para o futuro","cada aluno escreve para si mesmo o que aprendeu do tema e o que quer lembrar na prova ou no próximo ano; a folha fica guardada no caderno",SEM_INFANTIL,["fechar","integrar","avaliar"],["fechamento"],[10,25],"calma",1,["individual"],["timido","autista","mobilidade"]),
    M("contrato-turma","Contrato da turma","a turma negocia e escreve os combinados da aula ou do bimestre; cada aluno assina a folha do grupo como compromisso",TODAS_ETAPAS,["integrar","acalmar","introduzir"],["abertura","fechamento"],[10,30],"calma",2,["grupos","turma"],["autista","mobilidade"]),
    M("ensina-colega","Ensina o colega na folha","cada dupla domina uma parte do tema, escreve a explicação na folha e troca com outra dupla, que lê e escreve uma pergunta de volta",SEM_INFANTIL,["fixar","revisar","avaliar"],["desenvolvimento","fechamento"],[15,35],"moderada",2,["duplas"],["timido","mobilidade"]),
    M("revisao-bilhete","Revisão com bilhete","as produções sobre o tema trocam de mãos: quem recebe deixa um bilhete na folha com um elogio específico e uma sugestão",SEM_INFANTIL,["avaliar","fixar","fechar"],["desenvolvimento","fechamento"],[10,30],"calma",1,["individual","duplas"],["timido","autista","mobilidade"]),
    M("linha-tempo-papel","Linha do tempo na folha","cada aluno desenha uma linha na folha e ordena fatos, etapas ou eventos do tema, ligando com setas de causa e consequência",SEM_INFANTIL,["fixar","revisar","introduzir"],["desenvolvimento"],[10,30],"calma",1,["individual","duplas","grupos"],["autista","mobilidade"]),
    M("quem-sou-eu","Quem sou eu no papel","cada aluno escreve um conceito do tema no topo da folha do colega, que descobre qual é fazendo perguntas de sim ou não por escrito",SEM_INFANTIL,["revisar","fixar","integrar","ativar"],["desenvolvimento","fechamento"],[10,25],"alta",3,["duplas","grupos"],["tdah","mobilidade"],{competicao:true}),
    M("passa-pergunta","Passa a pergunta","a folha gira pelo grupo: cada aluno responde a pergunta anterior sobre o tema e escreve uma nova, mais difícil, para o próximo",SEM_INFANTIL,["revisar","fixar","ativar"],["desenvolvimento"],[10,30],"moderada",2,["grupos"],["tdah","mobilidade"]),
    M("respiracao-escrita","Respira e escreve","respiração guiada de um minuto e, em silêncio, cada aluno escreve uma palavra do tema e o que ela significa para ele",TODAS_ETAPAS,["acalmar","fechar"],["abertura","fechamento"],[5,10],"calma",1,["individual","turma"],["autista","tdah","mobilidade","timido","visao"]),
    M("despedida-bilhete","Bilhete de despedida","cada aluno escreve num pedaço da folha uma palavra ou frase do que leva da aula; os bilhetes são lidos em voz alta sem assinatura",TODAS_ETAPAS,["fechar","integrar","acalmar"],["fechamento"],[5,20],"calma",1,["individual","turma"],["autista","mobilidade","timido"])
  ];

  const TEMAS_SUGERIDOS = {
    "Português":["interpretação de texto","produção de texto","classes gramaticais","leitura em voz alta"],
    "Matemática":["frações equivalentes","tabuada e multiplicação","porcentagem","geometria plana"],
    "Ciências":["ciclo da água","sistema solar","corpo humano","cadeia alimentar"],
    "História":["Brasil Colônia","linha do tempo da República","fontes históricas","Era Vargas"],
    "Geografia":["mapas e localização","regiões do Brasil","clima e tempo","urbanização"],
    "Arte":["cores e composição","desenho de observação","leitura de imagem","música e ritmo"],
    "Educação Física":["jogos cooperativos","coordenação motora","esportes coletivos","alongamento e postura"],
    "Inglês":["vocabulário da escola","apresentações pessoais","verbos no presente","cores e números"],
    "Ensino Religioso":["respeito às diferenças","valores e convivência","festas e tradições"],
    "Projeto de Vida":["autoconhecimento","metas e sonhos","trabalho em equipe","organização dos estudos"]
  };
  const PERGUNTAS_DISCIPLINA = {
    "Matemática": t => ["Desafio rápido: crie um cálculo que use "+t+" na folha e troque com a dupla vizinha para resolver.",
      "Explique "+t+" por escrito para um colega usando um exemplo da vida real (dinheiro, medida, receita).",
      "Onde "+t+" aparece fora da escola? Escreva dois exemplos e justifique."],
    "História": t => ["Escreva três fatos de "+t+" em ordem e explique o que mudou entre o primeiro e o último.",
      "Quem ganhava e quem perdia com "+t+"? Defenda com um argumento escrito.",
      "Se você vivesse na época de "+t+", o que seria diferente no seu dia a dia? Escreva três coisas."],
    "Português": t => ["Reescreva uma frase sobre "+t+" mudando o sentido com uma única palavra.",
      "Escreva um trecho curto que prove sua resposta sobre "+t+" e sublinhe a parte que prova.",
      "Crie um título novo para um texto sobre "+t+" e defenda sua escolha em duas linhas."],
    "Ciências": t => ["Formule uma hipótese sobre "+t+" e escreva como daria para testá-la observando o dia a dia.",
      "Desenhe e rotule o processo de "+t+" em quatro quadros na folha.",
      "O que aconteceria se uma parte de "+t+" deixasse de existir? Escreva a cadeia de efeitos."],
    "Geografia": t => ["Desenhe um croqui simples de "+t+" e escreva o que existe ao redor.",
      "Compare dois lugares ligados a "+t+": o que muda e o que permanece?",
      "Como "+t+" afeta a vida de quem mora aqui na nossa cidade? Escreva um exemplo."],
    "Arte": t => ["Observe a imagem/obra ligada a "+t+": escreva que cores e formas chamam atenção primeiro.",
      "Recrie "+t+" desenhando na folha, mudando uma coisa de propósito, e anote o que mudou.",
      "Que sentimento "+t+" transmite? Escreva onde isso aparece na obra."],
    "Inglês": t => ["Write three words about "+t+" and use one in a sentence.",
      "Write a question about "+t+" in English for your partner to answer.",
      "Describe "+t+" in English without writing the word; your partner guesses."],
    "Educação Física": t => ["Descreva por escrito, passo a passo, o movimento de "+t+" como se fosse ensinar alguém.",
      "Que regra de "+t+" torna o jogo mais justo para todo mundo? Escreva e justifique.",
      "Crie no papel uma variação de "+t+" que inclua quem não pode correr."],
    "Ensino Religioso": t => ["Como "+t+" aparece no respeito entre colegas de crenças diferentes? Escreva um exemplo.",
      "Conte por escrito uma situação de "+t+" que você já viu na escola ou no bairro."],
    "Projeto de Vida": t => ["O que "+t+" tem a ver com o seu futuro? Escreva uma meta pequena e possível.",
      "Quem pode te ajudar com "+t+" e como você pediria essa ajuda? Escreva o pedido."]
  };
  const ADAPTACOES = {
    autista:"Aluno autista: conte a rotina da dinâmica em 3 passos previsíveis e peça que ele copie os passos no topo da folha; avise as transições com antecedência (\"faltam 2 minutos\"), dê uma função clara e permita uma pausa silenciosa sem punição se o barulho apertar.",
    tdah:"TDAH/movimento: quebre a dinâmica em rodadas curtas com micro-pausas para levantar e entregar a folha, dê uma função ativa (controlar o tempo, recolher e redistribuir as folhas) e instruções uma de cada vez, curtas e escritas.",
    visao:"Baixa visão: leia em voz alta tudo que for pedido, peça letras grandes na folha, descreva qualquer desenho ou esquema e garanta um colega-parceiro para leitura sem tirar a autonomia.",
    mobilidade:"Mobilidade reduzida: a dinâmica acontece sentado — quem circula é a folha, não o aluno; garanta que ele receba e entregue as folhas sem precisar se deslocar e tenha função equivalente em todas as rodadas.",
    timido:"Aluno tímido: tudo começa por escrito e sem assinatura quando possível; leitura em voz alta só de voluntários, sem exposição surpresa, e valorize a participação pelo nome quando acontecer."
  };

  function pontuar(mec, esc, avaliacoes, favoritos){
    // filtros duros: só papel e caneta, uma aula (tempo máx. 50), etapa e competição
    if(esc.semCompeticao && mec.competicao) return -1;
    if(mec.tempo[0] > esc.tempo) return -1;
    if(!mec.etapas.includes(esc.etapa)) return -1;
    let pontos = 0, maximo = 0;
    const soma = (peso, ok) => { maximo += peso; if(ok) pontos += peso; };
    soma(30, mec.objetivos.includes(esc.objetivo));
    soma(16, mec.momentos.includes(esc.momento));
    soma(16, esc.tempo >= mec.tempo[0] && esc.tempo <= mec.tempo[1]);
    soma(14, mec.energia === esc.energia);
    soma(10, mec.barulho <= esc.barulho);
    soma(8, mec.formatos.includes(esc.formato));
    if(esc.inclusao.length){
      maximo += 6;
      pontos += 6 * (esc.inclusao.filter(i => mec.inclusao.includes(i)).length / esc.inclusao.length);
    }
    let score = Math.round(pontos / maximo * 100);
    const av = (avaliacoes || {})[mec.id] || 0;
    score += av * 8;                                   // aprende: funcionou/não funcionou
    if(Array.isArray(favoritos) && favoritos.includes(mec.id)) score += 5; // favoritos pesam a favor
    return Math.max(1, Math.min(99, score));
  }
  function ranking(esc, avaliacoes, favoritos){
    return MECANICAS.map(mec => ({mec, score: pontuar(mec, esc, avaliacoes, favoritos)}))
      .filter(x => x.score >= 0)
      .sort((a,b) => b.score - a.score);
  }
  function fases(tempo){
    const abertura = Math.max(1, Math.round(tempo * 0.15));
    const instrucoes = Math.max(1, Math.round(tempo * 0.15));
    const fechamento = Math.max(1, Math.round(tempo * 0.15));
    const execucao = tempo - abertura - instrucoes - fechamento;
    return [{nome:"Abertura", min:abertura}, {nome:"Instruções e organização", min:instrucoes},
            {nome:"Execução da dinâmica", min:execucao}, {nome:"Fechamento e reflexão", min:fechamento}];
  }
  window.PCDinamica = {MECANICAS, pontuar, ranking, fases, SELO};

  const form = $("#dinamica-form");
  if(!form) return;
  const saida = $("#dinamica-saida"), recomendadasEl = $("#dinamica-recomendadas");
  const lerJSON = (k, padrao) => { try { return JSON.parse(localStorage.getItem(k)) ?? padrao; } catch(e){ return padrao; } };
  let historico = lerJSON("pc-dinamica-historico", []);
  let avaliacoes = lerJSON("pc-dinamica-avaliacoes", {});
  let favoritosDin = lerJSON("pc-dinamica-favoritos", []);
  let atual = null, escolhasAtuais = null;

  // chips selecionáveis ligados aos inputs ocultos (d-etapa, d-tempo, ...)
  function sincronizaChips(){
    $$(".din-chip").forEach(chip => {
      const campo = $("#d-" + chip.dataset.grupo);
      chip.setAttribute("aria-pressed", campo && campo.value === chip.dataset.valor ? "true" : "false");
    });
  }
  $$(".din-chip").forEach(chip => chip.addEventListener("click", () => {
    const campo = $("#d-" + chip.dataset.grupo);
    if(campo) campo.value = chip.dataset.valor;
    sincronizaChips();
  }));
  sincronizaChips();

  const disciplinaEl = $("#d-disciplina"), temasEl = $("#d-temas-sugeridos");
  function atualizaTemas(){
    temasEl.innerHTML = (TEMAS_SUGERIDOS[disciplinaEl.value] || [])
      .map(t => '<option value="'+escHtml(t)+'">').join("");
  }
  disciplinaEl.addEventListener("change", atualizaTemas);
  atualizaTemas();

  function lerEscolhas(){
    return {
      etapa: $("#d-etapa").value, ano: $("#d-ano").value.trim() || "minha turma",
      disciplina: disciplinaEl.value,
      tema: $("#d-tema").value.trim() || "o tema da aula",
      objetivo: $("#d-objetivo").value, momento: $("#d-momento").value,
      tempo: Math.min(50, parseInt($("#d-tempo").value, 10) || 15),
      tamanho: $("#d-tamanho").value,
      formato: $("#d-formato").value, energia: $("#d-energia").value,
      barulho: parseInt($("#d-barulho").value, 10),
      inclusao: $$('input[name="d-inclusao"]:checked').map(i => i.value),
      semCompeticao: $("#d-sem-competicao").checked
    };
  }
  const OBJETIVO_TXT = {introduzir:"introduzir o conteúdo despertando curiosidade",
    revisar:"revisar o conteúdo já trabalhado", fixar:"fixar e praticar o conteúdo",
    avaliar:"avaliar a aprendizagem sem prova", integrar:"integrar a turma",
    acalmar:"acalmar e concentrar a turma", ativar:"ativar a energia da turma",
    fechar:"fechar a aula com síntese e despedida"};
  const FORMATO_TXT = {individual:"trabalho individual", duplas:"trabalho em duplas",
    grupos:"trabalho em grupos", turma:"turma toda junta"};
  const ENERGIA_TXT = {calma:"energia calma", moderada:"energia moderada", alta:"energia alta"};
  function organizacao(esc){
    if(esc.formato === "duplas")
      return esc.tamanho === "grande"
        ? "Duplas com o colega do lado, sem arrastar carteira: turma grande pede organização sem deslocamento — quem circula é a folha. Quem sobrar forma um trio."
        : "Duplas por proximidade; se sobrar um aluno, forme um trio. A folha troca de mãos entre a dupla, sem ninguém levantar.";
    if(esc.formato === "grupos")
      return esc.tamanho === "grande"
        ? "Grupos de 5–6 formados por fileiras vizinhas, sem circular pela sala. Defina papéis: leitor, registrador, porta-voz e controlador do tempo."
        : "Grupos de 4 por proximidade, misturando níveis. Defina papéis: leitor, registrador, porta-voz e controlador do tempo.";
    if(esc.formato === "individual")
      return "Cada aluno na sua carteira, com a própria folha; a socialização acontece lendo trechos em voz alta ao final de cada rodada.";
    return "Turma toda sentada, voltada para você, com combinados de fala (um por vez) e registro na folha de cada um.";
  }
  function montar(esc, item){
    const mec = item.mec, fs = fases(esc.tempo);
    const infantil = esc.etapa === "Educação Infantil" || esc.etapa === "Fundamental I";
    const nome = mec.nome + ": " + esc.tema;
    const perguntas = (PERGUNTAS_DISCIPLINA[esc.disciplina] || PERGUNTAS_DISCIPLINA["Português"])(esc.tema);
    const passos = [
      "Zero preparação: peça papel e caneta (vale folha do caderno) e o combinado de atenção. Nada para imprimir, nada para montar — comece agora.",
      "Abra (" + fs[0].min + " min): " + (infantil
        ? "\"Hoje a gente vai brincar de aprender " + esc.tema + " só com papel e caneta. Quem topa?\" Mostre o que vai acontecer em uma frase simples."
        : "\"Em " + esc.tempo + " minutos, vocês vão " + OBJETIVO_TXT[esc.objetivo] + " trabalhando " + esc.tema + " — só com papel e caneta. No fim, cada um sai sabendo explicar o essencial.\""),
      "Explique as regras (" + fs[1].min + " min): a dinâmica é " + mec.acao + ". " + organizacao(esc) +
        " Combine o sinal de silêncio e o tempo de cada rodada antes de começar.",
      "Execute (" + fs[2].min + " min): conduza as rodadas usando as perguntas/exemplos abaixo, circule entre as carteiras observando quem travou e faça perguntas de ajuda em vez de dar a resposta." +
        (mec.competicao ? " Pontuação simples anotada na folha: 1 ponto por acerto ou participação completa; empate se resolve com uma pergunta-desafio. Valorize o esforço, não só o placar." : " Sem placar: o critério é todo mundo participar e registrar na folha."),
      "Feche (" + fs[3].min + " min): peça para 2 ou 3 voluntários lerem o que escreveram sobre " + esc.tema + " e aplique o bilhete de saída (abaixo)."
    ];
    const adaptacoes = esc.inclusao.map(i => ADAPTACOES[i]).filter(Boolean);
    const diario = "Dinâmica \"" + nome + "\" (" + esc.disciplina + ", " + esc.ano + ", " + esc.tempo +
      " min, só papel e caneta): " + mec.acao + ", em " + FORMATO_TXT[esc.formato] + ", para " + OBJETIVO_TXT[esc.objetivo] +
      ". Fechamento com reflexão coletiva e bilhete de saída.";
    return {mec, score:item.score, nome, fases:fs, passos, perguntas, adaptacoes, diario, selo:SELO,
      materiais:"Papel e caneta (ou nada)", preparacao:"Nenhuma — comece agora",
      objetivo:"Ao final, a turma terá trabalhado " + esc.tema + " (" + esc.disciplina + ", " + esc.ano +
        ") com o objetivo de " + OBJETIVO_TXT[esc.objetivo] + ", em " + FORMATO_TXT[esc.formato] +
        ", dentro de uma única aula e usando só papel e caneta."};
  }
  function textoPlano(esc, d){
    return ["DINÂMICA: " + d.nome.toUpperCase(),
      SELO,
      "Combina " + d.score + "% com sua turma · " + esc.disciplina + " · " + esc.ano + " (" + esc.etapa + ") · " + esc.tempo + " min",
      "Materiais: papel e caneta (ou nada) · Preparação: nenhuma — comece agora",
      "Habilidade BNCC (cole o código oficial que você trabalha): __________",
      "", "OBJETIVO", d.objetivo, "",
      "FASES", d.fases.map(f => "- " + f.nome + ": " + f.min + " min").join("\n"),
      "", "PASSO A PASSO", d.passos.map((p,i) => (i+1) + ". " + p).join("\n"),
      "", "PERGUNTAS/EXEMPLOS DO TEMA", d.perguntas.map(p => "- " + p).join("\n"),
      d.adaptacoes.length ? "\nADAPTAÇÕES DE INCLUSÃO\n" + d.adaptacoes.map(a => "- " + a).join("\n") : "",
      "", "BILHETE DE SAÍDA", "Cada aluno escreve (ou desenha, na Educação Infantil): uma coisa que aprendeu sobre " +
        esc.tema + " e uma dúvida que ficou.",
      "", "REGISTRO PARA O DIÁRIO", d.diario].filter(Boolean).join("\n");
  }
  function recomendadas(esc){
    // só recomenda publicada compatível com a promessa papel e caneta
    const posts = (window.DINAMICAS_POSTS || [])
      .filter(p => !/pátio|imprimir|impress|cartas|tampinhas|tabuleiro/i.test(p.titulo + " " + p.resumo));
    return posts.map(p => {
      let s = 0;
      if(p.etapa === esc.etapa) s += 50; else if(p.etapa === "Todos") s += 30;
      if(Math.abs(p.tempo - esc.tempo) <= 5) s += 30; else if(p.tempo <= esc.tempo) s += 15;
      if(norm(p.titulo + " " + p.resumo).includes(norm(esc.tema).split(" ")[0])) s += 20;
      return {p, s};
    }).sort((a,b) => b.s - a.s).slice(0, 3);
  }
  function desenha(esc, d){
    const fav = favoritosDin.includes(d.mec.id);
    const coresFases = ["#FFC400","#FF8FA3","#1649C8","#159A6C"];
    saida.innerHTML =
      '<article class="din-resultado-card">'+
      '<div class="dinamica-cab"><span class="din-selo-grande">✏️ '+SELO+'</span>'+
      '<h3>'+escHtml(d.nome)+'</h3><p>'+escHtml(d.objetivo)+'</p>'+
      '<div class="din-score" role="img" aria-label="Combina '+d.score+'% com sua turma">'+
      '<div class="din-score-topo"><strong>'+d.score+'%</strong><span>combina com sua turma</span></div>'+
      '<div class="din-score-barra"><i style="width:'+d.score+'%"></i></div></div>'+
      '<ul class="din-selos din-selos-resultado">'+
      '<li>🕐 '+esc.tempo+' min · 1 aula</li><li>✏️ Papel e caneta (ou nada)</li>'+
      '<li>⚡ Preparação: nenhuma</li><li>'+escHtml(ENERGIA_TXT[esc.energia])+'</li>'+
      '<li>'+escHtml(FORMATO_TXT[esc.formato])+'</li></ul>'+
      '<div class="din-linha-tempo" aria-label="Linha do tempo das fases">'+
        d.fases.map((f,i) => '<div class="din-fase" style="flex-grow:'+f.min+';background:'+coresFases[i]+'">'+
          '<strong>'+f.min+' min</strong><span>'+escHtml(f.nome)+'</span></div>').join("")+'</div></div>'+
      '<h4>Passo a passo</h4><ol class="dinamica-passos">'+
        d.passos.map(p => '<li>'+escHtml(p)+'</li>').join("")+'</ol>'+
      '<h4>Perguntas e exemplos de '+escHtml(esc.tema)+'</h4><ul class="din-perguntas">'+
        d.perguntas.map(p => '<li>'+escHtml(p)+'</li>').join("")+'</ul>'+
      '<h4>Variações</h4><ul>'+
      '<li><strong>Mais fácil:</strong> reduza as rodadas, dê um exemplo resolvido na folha antes e permita consultar o caderno.</li>'+
      '<li><strong>Mais difícil:</strong> acrescente um desafio final sem consulta e peça justificativa escrita de cada resposta.</li>'+
      '<li><strong>Turma grande (35+):</strong> trabalhe por fileiras, sem deslocamento — a folha circula, porta-voz por grupo e tempo anunciado em voz alta.</li>'+
      '<li><strong>Quem termina antes:</strong> vira a folha e escreve uma pergunta-desafio sobre o tema para um colega responder.</li></ul>'+
      (d.adaptacoes.length ? '<h4>Adaptações de inclusão</h4><ul>'+
        d.adaptacoes.map(a => '<li>'+escHtml(a)+'</li>').join("")+'</ul>' : '')+
      '<h4>Fechamento e avaliação rápida</h4><p>Bilhete de saída: cada aluno escreve'+
        (esc.etapa === "Educação Infantil" ? " (ou desenha)" : "")+
        ' uma coisa que aprendeu sobre '+escHtml(esc.tema)+' e uma dúvida que ficou. '+
        'Competências gerais da BNCC envolvidas: conhecimento, comunicação, pensamento crítico e responsabilidade.</p>'+
      '<label class="campo">Habilidade BNCC (cole o código oficial que você trabalha)' +
      '<input type="text" id="d-bncc-saida" placeholder="Ex.: código conferido no documento oficial"></label>'+
      '<h4>Texto pronto para o diário</h4><p class="dinamica-diario">'+escHtml(d.diario)+'</p>'+
      '<div class="linha dinamica-acoes">'+
      '<button class="btn btn-verde" id="d-copiar" type="button">Copiar dinâmica</button>'+
      '<button class="btn btn-amarelo" id="d-imprimir" type="button">🖨 Imprimir ficha</button>'+
      '<a class="btn" id="d-whats" target="_blank" rel="noopener" href="https://wa.me/?text='+
        encodeURIComponent(textoPlano(esc, d).slice(0, 900))+'">WhatsApp</a>'+
      '<button class="btn" id="d-favoritar" type="button" aria-pressed="'+fav+'">'+(fav?"★ Favoritada":"☆ Favoritar")+'</button>'+
      '<button class="btn" id="d-kit" type="button">🧺 Adicionar ao kit</button>'+
      '<button class="btn btn-azul" id="d-apresentar" type="button">▶ Apresentar na sala</button>'+
      '<button class="btn btn-vermelho" id="d-outra" type="button">🔀 Gerar outra variação</button></div>'+
      '<div class="linha" style="margin-top:14px"><span style="font-weight:800">Funcionou na sua turma?</span>'+
      '<button class="chip" id="d-funcionou" type="button">👍 Funcionou</button>'+
      '<button class="chip" id="d-nao-funcionou" type="button">👎 Não funcionou</button>'+
      '<span id="d-avaliacao-info" style="font-weight:600"></span></div>'+
      '<div class="plano-cta"><p><strong>Quer dinâmicas e planejamentos prontos para o ano todo?</strong> '+
      'O App Professor Cansado é a app vivo com 3.560 planejamentos BNCC, dinâmicas e atividades lúdicas por R$ 37.</p>'+
      '<div class="linha"><a class="btn btn-amarelo" href="https://profcansado.github.io/">Quero o App — Kiwify</a>'+
      '<a class="btn" href="https://pay.hotmart.com/V108846732U?checkoutMode=10">Comprar na Hotmart</a></div></div>'+
      '</article>';
    const recs = recomendadas(esc);
    recomendadasEl.innerHTML = recs.length
      ? '<h4 style="margin-top:26px">Dinâmicas já publicadas que combinam</h4><ul class="dinamica-recs">'+
        recs.map(({p}) => '<li><a href="'+p.url+'">'+escHtml(p.titulo)+'</a> <span>· '+escHtml(p.etapa)+
          ' · ⏱ '+p.tempo+' min</span></li>').join("")+'</ul>' : "";
    ligaAcoes(esc, d);
    saida.scrollIntoView({block:"nearest"});
  }
  function ligaAcoes(esc, d){
    $("#d-copiar").addEventListener("click", async e => {
      const bncc = $("#d-bncc-saida").value.trim();
      const txt = textoPlano(esc, d) + (bncc ? "\nHabilidade BNCC: " + bncc : "");
      try { await navigator.clipboard.writeText(txt); e.target.textContent = "Dinâmica copiada ✓"; }
      catch(err){ e.target.textContent = "Não consegui copiar"; }
      setTimeout(() => e.target.textContent = "Copiar dinâmica", 2400);
    });
    $("#d-imprimir").addEventListener("click", () => {
      document.body.classList.add("imprimir-dinamica"); print();
      setTimeout(() => document.body.classList.remove("imprimir-dinamica"), 500);
    });
    $("#d-favoritar").addEventListener("click", e => {
      favoritosDin = favoritosDin.includes(d.mec.id)
        ? favoritosDin.filter(id => id !== d.mec.id) : [...favoritosDin, d.mec.id];
      localStorage.setItem("pc-dinamica-favoritos", JSON.stringify(favoritosDin));
      const fav = favoritosDin.includes(d.mec.id);
      e.target.textContent = fav ? "★ Favoritada" : "☆ Favoritar";
      e.target.setAttribute("aria-pressed", fav);
    });
    $("#d-kit").addEventListener("click", e => {
      let kit = [];
      try { kit = JSON.parse(localStorage.getItem("pc-kit")) || []; } catch(err){}
      const slug = "gerada-" + d.mec.id;
      if(!kit.some(i => i.slug === slug)){
        const dias = ["seg","ter","qua","qui","sex"];
        const usados = new Set(kit.map(i => i.dia));
        kit.push({slug, titulo: d.nome, url: "dinamica.html", tempo: esc.tempo,
                  dia: dias.find(x => !usados.has(x)) || "seg"});
        localStorage.setItem("pc-kit", JSON.stringify(kit));
        if(typeof pintaContadorKit === "function") pintaContadorKit();
      }
      e.target.textContent = "✓ No kit da semana";
    });
    const avalia = valor => {
      avaliacoes[d.mec.id] = valor;
      localStorage.setItem("pc-dinamica-avaliacoes", JSON.stringify(avaliacoes));
      $("#d-avaliacao-info").textContent = valor > 0
        ? "Anotado! Mecânicas assim sobem no ranking das próximas gerações."
        : "Anotado. Vou sugerir menos esse tipo de mecânica para você.";
    };
    $("#d-funcionou").addEventListener("click", () => avalia(1));
    $("#d-nao-funcionou").addEventListener("click", () => avalia(-1));
    $("#d-outra").addEventListener("click", () => gera(true));
    $("#d-apresentar").addEventListener("click", () => apresenta(d));
  }
  function apresenta(d){
    let i = 0;
    const tela = document.createElement("div");
    tela.className = "apresentacao"; tela.setAttribute("role","dialog");
    tela.setAttribute("aria-label","Apresentação: " + d.nome);
    tela.innerHTML = '<div class="ap-topo"><span>'+escHtml(d.nome)+'</span>'+
      '<button type="button" class="ap-fechar" aria-label="Fechar">✕</button></div>'+
      '<div class="ap-passo" aria-live="polite"></div><div class="ap-pontos"></div>'+
      '<div class="ap-nav"><button type="button" class="btn ap-antes">← Anterior</button>'+
      '<span class="ap-conta"></span><button type="button" class="btn btn-amarelo ap-depois">Próximo →</button></div>';
    document.body.appendChild(tela); document.body.style.overflow = "hidden";
    const pinta = () => {
      $(".ap-passo", tela).innerHTML = '<span class="ap-num">Passo '+(i+1)+'</span><p>'+escHtml(d.passos[i])+"</p>";
      $(".ap-conta", tela).textContent = (i+1) + " de " + d.passos.length;
      $(".ap-pontos", tela).innerHTML = d.passos.map((_,j) => '<i class="'+(j===i?"atual":"")+'"></i>').join("");
      $(".ap-antes", tela).disabled = i === 0;
      $(".ap-depois", tela).textContent = i === d.passos.length-1 ? "Terminar ✓" : "Próximo →";
    };
    const fecha = () => { tela.remove(); document.body.style.overflow = "";
      document.removeEventListener("keydown", teclas); };
    const avanca = delta => {
      if(delta > 0 && i === d.passos.length-1){ fecha(); return; }
      i = Math.max(0, Math.min(d.passos.length-1, i + delta)); pinta();
    };
    const teclas = e => {
      if(e.key === "ArrowRight" || e.key === " "){ e.preventDefault(); avanca(1); }
      else if(e.key === "ArrowLeft") avanca(-1);
      else if(e.key === "Escape") fecha();
    };
    document.addEventListener("keydown", teclas);
    $(".ap-depois", tela).addEventListener("click", () => avanca(1));
    $(".ap-antes", tela).addEventListener("click", () => avanca(-1));
    $(".ap-fechar", tela).addEventListener("click", fecha);
    if(tela.requestFullscreen) tela.requestFullscreen().catch(()=>{});
    pinta();
  }
  function gera(outra){
    const esc = lerEscolhas();
    escolhasAtuais = esc;
    let rank = ranking(esc, avaliacoes, favoritosDin);
    if(!rank.length){
      saida.innerHTML = "<p><strong>Nenhuma mecânica coube nesse tempo.</strong> " +
        "Tente dar um pouco mais de minutos — a partir de 5 já funciona.</p>";
      recomendadasEl.innerHTML = "";
      return;
    }
    if(outra && atual){
      const semAtual = rank.filter(x => x.mec.id !== atual.mec.id);
      const novas = semAtual.filter(x => !historico.includes(x.mec.id));
      rank = novas.length ? novas : semAtual;
    } else if(historico.length){
      const novas = rank.filter(x => !historico.includes(x.mec.id));
      if(novas.length && novas[0].score >= rank[0].score - 4) rank = novas;
    }
    atual = montar(esc, rank[0]);
    historico = [atual.mec.id, ...historico.filter(id => id !== atual.mec.id)].slice(0, 8);
    localStorage.setItem("pc-dinamica-historico", JSON.stringify(historico));
    desenha(esc, atual);
  }
  form.addEventListener("submit", e => { e.preventDefault(); gera(false); });
  const btnSurpreenda = $("#d-surpreenda");
  if(btnSurpreenda) btnSurpreenda.addEventListener("click", () => {
    const sorteia = arr => arr[Math.floor(Math.random()*arr.length)];
    const etapa = sorteia(["Fundamental I","Fundamental II","Ensino Médio"]);
    $("#d-etapa").value = etapa;
    $("#d-ano").value = etapa === "Ensino Médio" ? sorteia(["1ª série","2ª série","3ª série"])
      : etapa === "Fundamental I" ? sorteia(["3º ano","4º ano","5º ano"]) : sorteia(["6º ano","7º ano","8º ano","9º ano"]);
    disciplinaEl.value = sorteia(Object.keys(TEMAS_SUGERIDOS));
    atualizaTemas();
    $("#d-tema").value = sorteia(TEMAS_SUGERIDOS[disciplinaEl.value]);
    $("#d-objetivo").value = sorteia(["introduzir","revisar","fixar","integrar","ativar"]);
    $("#d-momento").value = sorteia(["abertura","desenvolvimento","fechamento"]);
    $("#d-tempo").value = sorteia(["10","15","20","30","40","50"]);
    $("#d-formato").value = sorteia(["duplas","grupos","turma"]);
    $("#d-energia").value = sorteia(["calma","moderada","alta"]);
    sincronizaChips();
    gera(false);
  });
  window.PCDinamica.gerarParaTeste = (esc, outra) => {
    const rank = ranking(esc, avaliacoes, favoritosDin);
    return rank.length ? montar(esc, rank[0]) : null;
  };
  window.PCDinamica.montar = montar;
  window.PCDinamica.textoPlano = textoPlano;
})();


})();
