/* Redação, simulado no formato da prova, revisão do dia, teste físico (TAF) e instalação como aplicativo.
   Regras de prova, redação e TAF: Edital nº 1 do concurso PRF 2021 (Cebraspe). Confira o edital novo quando sair. */
(()=>{
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{});
if(!PRF)return;

/* registros que acompanham a conta: simulados, redações e TAF */
S.reg??=[];
const regs=tipo=>S.reg.filter(r=>r.tipo===tipo&&!r.x).sort((a,b)=>b.u-a.u);
const anota=r=>{S.reg.push({id:crypto.randomUUID(),u:Date.now(),d:hoje(),...r});save()};
const apaga=id=>{const i=S.reg.findIndex(r=>r.id===id);if(i>=0){S.reg[i]={id,u:Date.now(),x:1};save()}};
const ler=(k,v)=>{try{return JSON.parse(localStorage.getItem(K(k)))??v}catch(e){return v}};
const grava=(k,v)=>{try{localStorage.setItem(K(k),JSON.stringify(v))}catch(e){}};
const num=v=>v===''||v==null?null:+String(v).replace(',','.');
const virg=(n,c=2)=>n.toFixed(c).replace('.',',');
const hms=s=>[s/3600,s/60%60,s%60].map(x=>String(Math.floor(x)).padStart(2,'0')).join(':');
const sorteia=(l,n)=>l.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(x=>x[1]);

/* ---------- redação ---------- */
const TEMAS=[
 ['Segurança no trânsito e o papel da PRF na redução de mortes nas rodovias',['principais fatores de risco','ações de fiscalização','educação para o trânsito']],
 ['Álcool e direção: fiscalização e mudança de comportamento',['efeitos do álcool na condução','a resposta da legislação','o papel da fiscalização e da conscientização']],
 ['Tráfico de drogas e armas pelas rodovias federais',['por que as rodovias são rotas do crime','o trabalho policial de inteligência e abordagem','a integração entre órgãos de segurança']],
 ['Tecnologia na atividade policial: ganhos e limites',['usos na fiscalização e na investigação','proteção de dados e da privacidade','capacitação dos agentes']],
 ['Câmeras corporais na segurança pública',['efeitos sobre a conduta policial','proteção do cidadão e do agente','desafios de implantação']],
 ['Direitos humanos e atuação policial',['uso progressivo da força','dignidade na abordagem','relação entre confiança social e eficiência policial']],
 ['Crime organizado e segurança das fronteiras',['extensão e vulnerabilidade das fronteiras','crimes transfronteiriços','cooperação entre forças e países']],
 ['Exploração sexual de crianças e adolescentes nas rodovias',['fatores que favorecem o crime','identificação de pontos vulneráveis','rede de proteção']],
 ['Tráfico de pessoas e trabalho em condição análoga à de escravo',['como as vítimas são aliciadas','o que a fiscalização rodoviária pode identificar','atendimento às vítimas']],
 ['Crimes ambientais e transporte ilegal de madeira e animais',['impactos ambientais e sociais','fiscalização nas estradas','responsabilização dos envolvidos']],
 ['Transporte de cargas: excesso de peso, jornada do motorista e acidentes',['riscos do excesso de peso','o tempo de direção e o descanso','medidas de prevenção']],
 ['Desinformação e redes sociais na segurança pública',['como boatos afetam a ordem pública','responsabilidades','comunicação institucional confiável']]
];
const POR_LINHA=70;
const linhas=t=>t.trim()?t.replace(/\r/g,'').split('\n').filter(p=>p.trim()).reduce((n,p)=>n+Math.ceil(p.length/POR_LINHA),0):0;
let red=ler('redacao',{tema:0,txt:'',seg:0}),relRed=null;
const npd=()=>{const nc=num($('#rNC')?.value),ne=num($('#rNE')?.value),tl=linhas(red.txt);if(nc==null||ne==null||!tl)return null;return nc-4*ne/tl};
const contar=()=>{const el=$('#rConta');if(!el)return;const n=linhas(red.txt);el.innerHTML=`<b class="${n>30?'no':''}">${n} de 30 linhas</b> (estimativa de ${POR_LINHA} caracteres por linha)`};
const notaRed=()=>{const el=$('#rNota');if(!el)return;const n=npd();el.innerHTML=n==null?'Preencha o texto, a nota de conteúdo e o número de erros.':`Nota estimada: <b class="${n>=10?'ok':'no'}">${virg(Math.max(0,n))}</b> de 20 — ${n>=10?'acima':'abaixo'} do mínimo de 10,00.`};
TELAS.redacao=()=>{
 const[t,pts]=TEMAS[red.tema]||TEMAS[0];
 $('#app').innerHTML=`<div class="card"><h2>Treino de redação (prova discursiva)</h2>
 <p class="mu">Texto dissertativo de até 30 linhas. No edital de 2021 a nota vai até 20, elimina abaixo de 10 e é calculada por NPD = NC − 4 × (erros ÷ linhas escritas). Os temas são propostos para treino, não são previsão da banca.</p>
 <p><select data-c="rTema" aria-label="Tema">${TEMAS.map((x,i)=>`<option value="${i}" ${i===red.tema?'selected':''}>${i+1}. ${esc(x[0])}</option>`).join('')}</select></p>
 <div class="et"><b>${esc(t)}</b><div class="mu">Aborde, necessariamente: ${pts.map((p,i)=>`(${i+1}) ${esc(p)}`).join('; ')}.</div></div>
 <p class="row"><span id="rRel" class="relogio">${hms(red.seg)}</span><button data-a="rCron">${relRed?'⏸ Pausar':'▶ Cronometrar'}</button><button data-a="rZera">Zerar</button></p>
 <textarea id="rTxt" rows="16" spellcheck="false" placeholder="Escreva aqui, sem corretor. Separe os parágrafos com Enter.">${esc(red.txt)}</textarea><p id="rConta" class="mu"></p></div>
 <div class="card"><h3>Corrigir</h3><ul class="mu"><li>Introdução apresenta o tema e a sua posição?</li><li>Cada um dos três aspectos tem um parágrafo ou trecho claro?</li><li>Há conectivos, exemplos e conclusão sem ideia nova?</li><li>Confira grafia, pontuação, concordância, regência, crase e escolha das palavras.</li></ul>
 <p class="row"><label class="mu">Conteúdo e estrutura (NC, 0 a 20) <input id="rNC" type="number" min="0" max="20" step="0.5"></label><label class="mu">Erros de escrita (NE) <input id="rNE" type="number" min="0"></label></p><p id="rNota"></p>
 <p class="row"><button class="pri" data-a="rSalva">Salvar esta redação</button><button data-a="rCopia">Copiar para pedir correção a uma IA</button></p></div>
 ${regs('red').length?`<div class="card"><h3>Minhas redações</h3>${regs('red').map(r=>`<details class="fc"><summary>${r.d} · ${esc(r.tema)} · ${r.nota==null?'sem nota':'nota '+virg(r.nota)} · ${r.linhas} linhas</summary><p style="white-space:pre-wrap">${esc(r.txt)}</p><button data-a="rApaga" data-v="${r.id}">Apagar</button></details>`).join('')}</div>`:''}`;
 contar();notaRed();
};
const guardaRed=()=>grava('redacao',red);
const paraCronometro=()=>{clearInterval(relRed);relRed=null};
Object.assign(MUDOU,{rTema:(v,el)=>{red.tema=+el.value;guardaRed();ir('redacao')}});
Object.assign(ACOES,{
 rCron:(v,b)=>{if(relRed){paraCronometro();b.textContent='▶ Cronometrar'}else{relRed=setInterval(()=>{red.seg++;const el=$('#rRel');if(el)el.textContent=hms(red.seg);if(red.seg%10===0)guardaRed()},1000);b.textContent='⏸ Pausar'}},
 rZera:()=>{paraCronometro();red.seg=0;guardaRed();ir('redacao')},
 rSalva:()=>{if(!red.txt.trim())return alert('Escreva o texto primeiro.');const n=npd();anota({tipo:'red',tema:TEMAS[red.tema][0],txt:red.txt,linhas:linhas(red.txt),seg:red.seg,nota:n==null?null:Math.max(0,n)});paraCronometro();red={tema:red.tema,txt:'',seg:0};guardaRed();ir('redacao')},
 rApaga:v=>{if(confirm('Apagar esta redação? Não dá para desfazer.')){apaga(v);ir('redacao')}},
 rCopia:async()=>{if(!red.txt.trim())return alert('Escreva o texto primeiro.');const[t,pts]=TEMAS[red.tema];try{await navigator.clipboard.writeText(`Corrija como a banca Cebraspe (concurso PRF, texto dissertativo de até 30 linhas). Dê a nota de conteúdo e estrutura de 0 a 20 (NC), liste cada erro de escrita e conte o total (NE), e sugira melhorias.\nTema: ${t}\nAspectos obrigatórios: ${pts.join('; ')}\n\nTexto:\n${red.txt}`);alert('Copiado. Cole no assistente de IA que você usa.')}catch(e){alert('Não consegui copiar neste navegador.')}}
});

/* ---------- simulado no formato da prova ---------- */
const BLOCOS=[
 ['Bloco I',55,15,['Português','RLM','Informática','Física','Ética','Geopolítica','Inglês','Legislação PRF']],
 ['Bloco II (Trânsito)',30,10,['Trânsito']],
 ['Bloco III',35,10,['Administrativo','Constitucional','Penal','Processo Penal','Legislação Especial','Direitos Humanos']]
];
const DURACAO=4.5*3600;
let sim=ler('simulado',null),relSim=null;
/* dentro de cada bloco, cada matéria entra na proporção do que caiu em 2021 */
function montar(){
 const ult={};for(const x of S.hist)ult[x.q]=true;
 const usados=new Set();
 return BLOCOS.map(([nome,n,min,mats])=>{
  const peso=m=>Object.values(TOPICOS).filter(a=>a[0]===m).reduce((s,a)=>s+(a[4]||0),0),total=mats.reduce((s,m)=>s+peso(m),0)||1;
  const todas=QS.filter(q=>!q.alts&&q.g!=='X'&&mats.includes(TOPICOS[q.t][0]));
  const ordem=l=>sorteia(l,l.length).sort((a,b)=>(a.id in ult)-(b.id in ult));
  let l=mats.flatMap(m=>ordem(todas.filter(q=>TOPICOS[q.t][0]===m)).slice(0,Math.round(n*peso(m)/total))).slice(0,n);
  l.forEach(q=>usados.add(q.id));
  l=l.concat(ordem(todas.filter(q=>!usados.has(q.id))).slice(0,n-l.length));
  l.forEach(q=>usados.add(q.id));
  return l.sort((a,b)=>mats.indexOf(TOPICOS[a.t][0])-mats.indexOf(TOPICOS[b.t][0])).map(q=>q.id);
 });
}
const resta=()=>Math.max(0,DURACAO-Math.floor((Date.now()-sim.ini)/1000));
function questaoSim(id,n){
 const q=QID[id];
 return `<div class="et"><div class="mu">Item ${n}</div>${q.ctx?`<p class="mu">${esc(q.ctx)}</p>`:''}<div class="q">${esc(q.txt)}</div>
 ${q.orig?`<a class="mu" href="${q.url}#page=${q.pg}" target="_blank" rel="noopener">Texto na prova oficial (pág. ${q.pg})</a>`:!q.imp?`<button data-a="vertexto" data-v="${q.id}">Ver texto/figura na prova</button><div id="pv-${q.id}"></div>`:''}
 <div class="row">${[['C','Certo'],['E','Errado'],['-','Em branco']].map(([v,r])=>`<label><input type="radio" name="s-${id}" value="${v}" data-c="sm" data-v="${id}" ${(sim.r[id]||'-')===v?'checked':''}> ${r}</label>`).join('')}</div></div>`;
}
const marcadas=()=>Object.values(sim.r).filter(x=>x!=='-').length;
function corrigir(){
 clearInterval(relSim);relSim=null;
 const feitos=sim.blocos.map((ids,i)=>{let c=0,e=0;for(const id of ids){const q=QID[id];if(!q)continue;const m=sim.r[id]||'-';if(m===q.g)c++;else if(m!=='-')e++}return{nome:BLOCOS[i][0],min:BLOCOS[i][2],n:ids.length,c,e,nota:c-e}});
 const resp=sim.blocos.flat().filter(id=>QID[id]).map(id=>{const m=sim.r[id]||'-';return{q:id,m,ok:m===QID[id].g,d:hoje()}});
 const total=feitos.reduce((s,b)=>s+b.nota,0),ok=feitos.every(b=>b.nota>=b.min)&&total>=50;
 S.hist.push(...resp.filter(x=>x.m!=='-'));
 anota({tipo:'sim',blocos:feitos,total,ok,min:Math.round((DURACAO-resta())/60)});
 reagendar(resp.filter(x=>x.m!=='-'));
 sim=null;localStorage.removeItem(K('simulado'));ir('simulado');
}
const placar=r=>`<table><tr><th>Bloco</th><th>Certas</th><th>Erradas</th><th>Nota</th><th>Mínimo</th></tr>${r.blocos.map(b=>`<tr><td>${esc(b.nome)}</td><td>${b.c}</td><td>${b.e}</td><td class="${b.nota>=b.min?'ok':'no'}">${b.nota}</td><td>${b.min}</td></tr>`).join('')}<tr><td><b>Total</b></td><td></td><td></td><td class="${r.total>=50?'ok':'no'}"><b>${r.total}</b></td><td>50</td></tr></table>`;
TELAS.simulado=()=>{
 clearInterval(relSim);relSim=null;
 if(sim){
  let n=0;
  $('#app').innerHTML=`<div class="card row" style="position:sticky;top:64px;z-index:5;justify-content:space-between"><span class="relogio" id="sRel">${hms(resta())}</span><span class="mu" id="sFeitas">${marcadas()} marcadas</span><button class="pri" data-a="sFim">Entregar</button></div>
  ${sim.blocos.map((ids,i)=>`<div class="card"><h3>${BLOCOS[i][0]} — ${ids.length} itens</h3>${ids.map(id=>QID[id]?questaoSim(id,++n):'').join('')}</div>`).join('')}
  <div class="card"><button class="pri grande" data-a="sFim">Entregar a prova</button></div>`;
  relSim=setInterval(()=>{const el=$('#sRel');if(!el){clearInterval(relSim);return}const s=resta();el.textContent=hms(s);if(!s){alert('Tempo esgotado. A prova será corrigida.');corrigir()}},1000);
  return;
 }
 const h=regs('sim');
 $('#app').innerHTML=`<div class="card"><h2>Simulado no formato da prova</h2>
 <p>120 itens em três blocos (55, 30 e 35), <b>4h30</b>, e cada erro anula um acerto. Mínimos: 15, 10 e 10 por bloco e 50 no total.</p>
 <p class="mu">As 4h30 do edital incluem a redação. Os itens vêm das provas da PRF de 2019 e 2021 e da PF, dando preferência aos que você ainda não respondeu. Dá para fechar a página e continuar depois; o relógio segue correndo.</p>
 <p><button class="pri grande" data-a="sNovo">▶ Começar simulado</button></p></div>
 ${h.length?`<div class="card"><h3>Último resultado (${h[0].d}, ${h[0].min} min)</h3><p class="${h[0].ok?'ok':'no'}"><b>${h[0].ok?'Atingiu os mínimos.':'Abaixo de algum mínimo.'}</b></p>${placar(h[0])}</div>
 <div class="card"><h3>Evolução</h3>${[...h].reverse().map(r=>`<div class="et"><div class="row" style="justify-content:space-between"><span>${r.d} · ${r.min} min</span><b class="${r.ok?'ok':'no'}">${r.total}</b></div><div class="bar"><i style="width:${Math.max(0,100*r.total/120)}%"></i></div></div>`).join('')}<p class="mu">Os erros entram no Caderno de erros.</p></div>`:''}`;
};
Object.assign(MUDOU,{sm:(v,el)=>{if(!sim)return;sim.r[v]=el.value;grava('simulado',sim);const e=$('#sFeitas');if(e)e.textContent=marcadas()+' marcadas'}});
Object.assign(ACOES,{
 sNovo:()=>{sim={ini:Date.now(),blocos:montar(),r:{}};grava('simulado',sim);ir('simulado')},
 sFim:()=>{if(confirm(`Entregar a prova? ${marcadas()} de ${sim.blocos.flat().length} itens marcados.`))corrigir()}
});

/* ---------- revisão do dia ---------- */
let rev=null;
function montarRevisao(){
 const ult={};for(const x of S.hist)ult[x.q]=x;
 const serve=q=>q&&!q.alts&&q.g!=='X';
 const erros=Object.values(ult).filter(x=>!x.ok&&x.d!==hoje()&&serve(QID[x.q])).sort((a,b)=>(a.t||0)-(b.t||0)).slice(0,10).map(x=>QID[x.q]);
 const fracos=prioridade().slice(0,5).map(t=>t.id);
 const novas=QS.filter(q=>serve(q)&&!(q.id in ult));
 const doFraco=sorteia(novas.filter(q=>fracos.includes(q.t)),5);
 const resto=sorteia(novas.filter(q=>!doFraco.includes(q)&&T(q.t).s>=12),Math.max(0,15-erros.length-doFraco.length));
 const peg=sorteia((window.MAPAS||[]).flatMap(m=>m.temas.flatMap(t=>t.pegadinhas.map(([a,c,p])=>({mat:m.mat,tema:t.t,a,g:c?'C':'E',p})))),5);
 return{data:hoje(),itens:[...erros.map(q=>({id:q.id,por:'você errou antes'})),...doFraco.map(q=>({id:q.id,por:'tema em que você mais erra'})),...resto.map(q=>({id:q.id,por:'tema que mais cai'}))],peg,r:{}};
}
function itemRev(chave,cabeca,texto,ctx,extra){
 const m=rev.r[chave],g=chave[0]==='#'?rev.peg[+chave.slice(1)].g:QID[chave].g;
 const why=m?(chave[0]==='#'?rev.peg[+chave.slice(1)].p:m===QID[chave].g?QID[chave].why:`${QID[chave].why} ${QID[chave].trap}`):'';
 return `<div class="card" id="rv-${chave}"><div class="mu">${cabeca}</div>${ctx?`<p class="mu">${esc(ctx)}</p>`:''}<div class="q">${esc(texto)}</div>${extra||''}
 ${m?`<p><b class="${m===g?'ok':'no'}">${m===g?'Acertou.':'Errou.'} O item está ${g==='C'?'CERTO':'ERRADO'}.</b><br>${esc(why)}</p>`:`<p class="row"><button class="pri" data-a="vResp" data-v="${chave}|C">CERTO</button><button class="pri" data-a="vResp" data-v="${chave}|E">ERRADO</button></p>`}</div>`;
}
TELAS.revisao=()=>{
 if(!rev||rev.data!==hoje()){const g=ler('revisao',null);rev=g&&g.data===hoje()?g:montarRevisao();grava('revisao',rev)}
 const itens=rev.itens.filter(x=>QID[x.id]),tot=itens.length+rev.peg.length,feitos=Object.keys(rev.r).length;
 $('#app').innerHTML=`<div class="card"><h2>Revisão do dia</h2><p>${feitos} de ${tot} respondidos.</p><div class="bar"><i style="width:${100*feitos/(tot||1)}%"></i></div>${feitos>=tot?'<p class="ok"><b>Revisão concluída. Volte amanhã!</b></p><button data-a="vNova">Fazer outra rodada</button>':''}</div>
 ${itens.map(x=>{const q=QID[x.id];return itemRev(x.id,`${esc(T(q.t).mat)} — ${esc(T(q.t).nome)} · ${x.por}`,q.txt,q.ctx,q.orig?`<a class="mu" href="${q.url}#page=${q.pg}" target="_blank" rel="noopener">Texto na prova oficial (pág. ${q.pg})</a>`:!q.imp?`<button data-a="vertexto" data-v="${q.id}">Ver texto/figura na prova</button><div id="pv-${q.id}"></div>`:'')}).join('')}
 ${rev.peg.map((p,i)=>itemRev('#'+i,`Pegadinha · ${esc(p.mat)} — ${esc(p.tema)}`,p.a)).join('')}`;
};
Object.assign(ACOES,{
 vResp:v=>{const[chave,m]=v.split('|');if(rev.r[chave])return;rev.r[chave]=m;grava('revisao',rev);
  if(chave[0]!=='#'){const x={q:chave,m,ok:m===QID[chave].g,d:hoje()};S.hist.push(x);reagendar([x])}
  const y=scrollY;TELAS.revisao();scrollTo(0,y)},
 vNova:()=>{rev=montarRevisao();grava('revisao',rev);ir('revisao')}
});
const hojeBase=TELAS.hoje;
TELAS.hoje=function(){hojeBase.call(TELAS);$('#app').insertAdjacentHTML('afterbegin','<div class="card"><button class="pri grande" data-a="ir" data-v="revisao">🔁 Revisão do dia (cerca de 20 min)</button><p class="mu">Seus erros pendentes, itens dos temas fracos e pegadinhas.</p></div>')};

/* ---------- teste de aptidão física ---------- */
const TAF=[
 ['barra','Barra fixa',{M:'repetições',F:'segundos em suspensão'},{M:[3,4,5,6,7,8,9],F:[10,13,16,19,22,25,28]}],
 ['corre','Shuttle run',{M:'segundos',F:'segundos'},{M:[14,13.5,13,12.5,12,11.5,11],F:[16,15.5,15,14.5,14,13.5,13]},true],
 ['salto','Impulsão horizontal',{M:'metros',F:'metros'},{M:[2.01,2.06,2.11,2.16,2.21,2.26,2.31],F:[1.61,1.66,1.71,1.76,1.81,1.86,1.91]}],
 ['abdo','Flexão abdominal',{M:'repetições',F:'repetições'},{M:[35,39,43,47,51,55,59],F:[28,31,34,37,40,43,46]}],
 ['corrida','Corrida de 12 minutos',{M:'metros',F:'metros'},{M:[2301,2401,2501,2601,2701,2801,2901],F:[2001,2101,2201,2301,2401,2501,2601]}]
];
/* de 2 a 5 pontos conforme a faixa; no shuttle run, menos tempo vale mais */
const pontos=(sexo,[, , ,faixas,menor],v)=>{const n=faixas[sexo].filter(f=>menor?v<f:v>=f).length;return n?1.5+n/2:0};
let sexo=ler('sexo','M');
TELAS.taf=()=>{
 const h=regs('taf');
 $('#app').innerHTML=`<div class="card"><h2>Teste de aptidão física (TAF)</h2>
 <p class="mu">Aprovação: pelo menos 2 pontos em cada teste e média 3 (edital PRF 2021). Para treinar, procure orientação profissional e faça avaliação médica antes.</p>
 <p><label class="mu">Tabela <select data-c="tSexo"><option value="M" ${sexo==='M'?'selected':''}>Masculino</option><option value="F" ${sexo==='F'?'selected':''}>Feminino</option></select></label></p>
 <div class="scroll"><table><tr><th>Teste</th><th>Minha marca</th><th>Para 2 pontos</th><th>Para 3 pontos</th><th>Para 5</th></tr>${TAF.map(t=>{const[k,nome,un,f,menor]=t,fx=i=>`${menor?'menos de ':''}${String(f[sexo][i]).replace('.',',')}`;return `<tr><td>${nome}<div class="mu">${un[sexo]}</div></td><td><input id="t-${k}" inputmode="decimal" size="6" aria-label="${nome}"></td><td>${fx(0)}</td><td>${fx(2)}</td><td>${fx(6)}</td></tr>`}).join('')}</table></div>
 <p><button class="pri" data-a="tSalva">Registrar treino</button></p></div>
 ${h.length?`<div class="card"><h3>Meus registros</h3><div class="scroll"><table><tr><th>Data</th>${TAF.map(t=>`<th>${t[1]}</th>`).join('')}<th>Situação</th><th></th></tr>${h.map(r=>{const p=TAF.map(t=>r.v[t[0]]==null?null:pontos(r.sexo,t,r.v[t[0]])),todos=p.every(x=>x!=null),media=todos?p.reduce((a,b)=>a+b,0)/5:null;return `<tr><td>${r.d}</td>${TAF.map((t,i)=>`<td>${p[i]==null?'—':`${String(r.v[t[0]]).replace('.',',')}<div class="${p[i]>=2?'ok':'no'}">${virg(p[i],1)} pt</div>`}</td>`).join('')}<td>${p.some(x=>x===0)?'<span class="no">Reprovaria em um teste</span>':!todos?'Incompleto':media>=3?`<span class="ok">Aprovaria (média ${virg(media)})</span>`:`<span class="no">Média ${virg(media)}</span>`}</td><td><button data-a="tApaga" data-v="${r.id}">✕</button></td></tr>`}).join('')}</table></div></div>`:''}`;
};
Object.assign(MUDOU,{tSexo:(v,el)=>{sexo=el.value;grava('sexo',sexo);ir('taf')}});
Object.assign(ACOES,{
 tSalva:()=>{const v={};for(const[k]of TAF){const n=num($('#t-'+k).value.trim());if(n!=null&&Number.isFinite(n)&&n>=0)v[k]=n}if(!Object.keys(v).length)return alert('Preencha pelo menos um teste.');anota({tipo:'taf',sexo,v});ir('taf')},
 tApaga:v=>{if(confirm('Apagar este registro?')){apaga(v);ir('taf')}}
});

/* digitação da redação e da autocorreção */
document.addEventListener('input',e=>{
 if(e.target.id==='rTxt'){red.txt=e.target.value;guardaRed();contar();notaRed()}
 else if(e.target.id==='rNC'||e.target.id==='rNE')notaRed();
});

/* menu */
Object.assign(ABAS,{revisao:'Revisão do dia',simulado:'Simulado',redacao:'Redação',taf:'TAF'});
const icone=d=>`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='${d}'/%3E%3C/svg%3E")`;
const estilo=document.createElement('style');
estilo.textContent='nav button[data-v=revisao]{order:-1}'+Object.entries({revisao:'M12 5V2L8 6l4 4V7a5 5 0 11-5 5H5a7 7 0 107-7z',simulado:'M12 2a10 10 0 110 20 10 10 0 010-20zm-1 5v6l5 3 1-1.700-4-2.300V7z',redacao:'M3 17.500V21h3.500L17 10.500 13.500 7zM20.700 7a1 1 0 000-1.400l-2.300-2.300a1 1 0 00-1.400 0L15 5l3.500 3.500z',taf:'M13.500 5.500a2 2 0 100-4 2 2 0 000 4zM9.800 8.900L7 23h2.100l1.800-8 2.100 2v6h2v-7.500l-2.100-2 .6-3A7 7 0 0019 13v-2c-1.900 0-3.500-1-4.300-2.400l-1-1.600a2 2 0 00-2.500-.800L6 8.300V13h2V9.600z'}).map(([k,d])=>`nav [data-v=${k}]{--i:${icone(d)}}`).join('');
document.head.appendChild(estilo);
})();
