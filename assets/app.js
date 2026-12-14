/* Professor Cansado — interatividade (vanilla, sem dependências) */
(function(){
"use strict";
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
const norm=s=>(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");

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
})();
