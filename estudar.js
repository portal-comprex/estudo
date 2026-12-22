/* Modo "Estudar" (uma etapa por vez, na ordem) e cadastro de concursos pelo edital verticalizado. */

/* ---------- estudo guiado ---------- */
const MAPA={'Legislação de Trânsito':'Trânsito','Língua Portuguesa':'Português','Raciocínio Lógico-Matemático':'RLM','Direito Constitucional':'Constitucional','Direito Administrativo':'Administrativo','Direito Penal':'Penal','Direito Processual Penal':'Processo Penal','Legislação Penal Especial':'Legislação Especial','Ética no Serviço Público':'Ética','Língua Inglesa':'Inglês','Legislação da PRF':'Legislação PRF'};
const matsDe=e=>{const l=e.mat==='Revisões programadas'?e.mtl.replace('Matérias:','').split(',').map(x=>x.trim()):[e.mat];const m=l.map(x=>PRF?MAPA[x]||x:x);const existem=new Set(Object.values(TOPICOS).map(a=>a[0]));return m.filter(x=>existem.has(x))};
S.tempo??={};
const pulados=new Set();
let pausado=false,marca=0;

function fila(){
 const d=diaAtual(),dom=ehDomingo(),lista=dom?DOM.filter(e=>e.dia===domAtual()):CICLO.filter(e=>e.dia===d);
 return{d,dom,lista,itens:[...S.ref.filter(r=>!r.f&&r.d<=d&&!pulados.has('r'+r.t+r.d)).map(r=>({ref:r})),...lista.filter(e=>!S.et[e.k]?.f&&!pulados.has(e.k)).map(e=>({e}))]};
}
function botaoEstudar(){
 const{itens}=fila(),p=itens[0],txt=!p?'Nada pendente para hoje':p.e?`${p.e.mat}: ${p.e.ass}`:`Reforço: ${T(p.ref.t).nome}`;
 return `<div class="card"><button class="pri grande" data-a="comecar">▶ ${S.ativo?'Continuar estudando':'Cheguei para estudar'}</button><p class="mu">Próximo: ${esc(txt)}</p></div>`;
}
const minutosHoje=()=>Math.floor((S.tempo[hoje()]||0)/60);
const relogio=s=>[s/3600,s/60%60,s%60].map(x=>String(Math.floor(x)).padStart(2,'0')).join(':');
function somarNaEtapa(k,q,a){const s=S.et[k]??={};s.q=(+s.q||0)+q;s.a=(+s.a||0)+a;s.d||=hoje();save()}

setInterval(()=>{
 const agora=Date.now(),passou=Math.min(5,(agora-marca)/1000);marca=agora;
 if(!S.ativo||pausado||document.hidden||!['estudo','quest','resumos','mat'].includes(aba))return;
 S.ativo.seg+=passou;S.tempo[hoje()]=(S.tempo[hoje()]||0)+passou;
 if(Math.floor(S.ativo.seg)%15===0)localStorage.setItem(KEY,JSON.stringify(S));
 const el=$('#relogio');if(el)el.textContent=relogio(S.ativo.seg);
},1000);

TELAS.estudo=()=>{
 if(!S.ativo){$('#app').innerHTML=`${botaoEstudar()}<div class="card mu">Hoje você já estudou ${minutosHoje()} min.</div>`;return}
 const{d,dom,lista,itens}=fila(),a=S.ativo;
 if(!dom&&a.dia!==d){$('#app').innerHTML=`<div class="card"><h2>Dia ${a.dia} concluído 🎯</h2><p>Você estudou ${minutosHoje()} min hoje.</p><p class="row"><button class="pri" data-a="proximoDia">Adiantar o Dia ${d}</button><button data-a="parar">Encerrar por hoje</button></p></div>`;return}
 const p=itens[0];
 if(!p){$('#app').innerHTML=`<div class="card"><h2>Tudo feito por agora</h2><p>Você estudou ${minutosHoje()} min hoje.</p><p class="row">${pulados.size?'<button data-a="retomar">Voltar às puladas</button>':''}<button class="pri" data-a="parar">Encerrar</button></p></div>`;return}
 const e=p.e,r=p.ref,t=r&&T(r.t),mats=e?matsDe(e):[t.mat],s=e?S.et[e.k]||{}:{};
 const feitas=lista.filter(x=>S.et[x.k]?.f).length;
 $('#app').innerHTML=`<div class="card"><div class="row" style="justify-content:space-between"><span class="mu">${dom?'Domingo '+domAtual():'Dia '+d} · ${feitas} de ${lista.length} etapas feitas</span><span id="relogio" class="relogio">${relogio(a.seg)}</span></div>
 <div class="bar"><i style="width:${100*feitas/(lista.length||1)}%"></i></div>
 <h2>${e?esc(e.mat):'Reforço dos erros: '+esc(t.mat)}</h2><p class="q">${e?esc(e.ass):esc(t.nome)}</p>
 <p class="mu">${e?`${esc(e.fazer)} · ${esc(e.mtl)} · ${esc(e.pri)}`:`Incidência ${nivel(t)}${t.alta?' · tendência de cair':''}`}</p>
 <p class="row">${RESUMOS.length?`<button data-a="verResumo" data-v="${esc(mats[0]||'')}">1. Ver resumo</button>`:''}<button data-a="pdfs">${RESUMOS.length?'2. ':''}Abrir materiais</button>${QS.length&&(mats.length||!e||/simulado|revisão/i.test(e.mat))?`<button data-a="praticar">${RESUMOS.length?'3. ':''}Fazer questões</button>`:''}</p>
 ${e?`<div class="row mu">Questões feitas fora da página: <input type="number" min="0" data-c="nq" data-v="${e.k}" value="${s.q??''}"> Acertos: <input type="number" min="0" data-c="na" data-v="${e.k}" value="${s.a??''}"></div>`:''}
 <p><button class="pri grande" data-a="concluir">✔ Concluí, ir para a próxima</button></p>
 <p class="row"><button data-a="pausa">${pausado?'▶ Retomar':'⏸ Pausar'}</button><button data-a="pular">Pular por hoje</button><button data-a="parar">Encerrar por hoje</button></p></div>
 ${itens.length>1?`<div class="card"><h3>Depois desta</h3>${itens.slice(1,6).map(x=>`<div class="et">${x.e?esc(x.e.mat+': '+x.e.ass):'Reforço: '+esc(T(x.ref.t).nome)}</div>`).join('')}</div>`:''}`;
};
const atual=()=>fila().itens[0];
Object.assign(ACOES,{
 comecar:()=>{if(!S.ativo)S.ativo={seg:0,dia:diaAtual()};else if(S.ativo.data!==hoje())S.ativo={seg:0,dia:diaAtual()};S.ativo.data=hoje();pausado=false;marca=Date.now();save();ir('estudo')},
 concluir:()=>{const p=atual();if(!p)return;if(p.ref)p.ref.f=1;else Object.assign(S.et[p.e.k]??={},{f:true,d:hoje()});S.ativo.seg=0;save();ir('estudo')},
 pular:()=>{const p=atual();if(p){pulados.add(p.e?p.e.k:'r'+p.ref.t+p.ref.d);ir('estudo')}},
 retomar:()=>{pulados.clear();ir('estudo')},
 pausa:()=>{pausado=!pausado;ir('estudo')},
 parar:()=>{delete S.ativo;pulados.clear();save();ir('hoje')},
 proximoDia:()=>{S.ativo.dia=diaAtual();save();ir('estudo')},
 verResumo:v=>{TELAS._m=RESUMOS.some(x=>x[0]===v)?v:'';ir('resumos')},
 pdfs:()=>ir('mat'),
 praticar:()=>{const p=atual();if(!p)return;const f=p.ref?{top:p.ref.t,qtd:20}:{mats:matsDe(p.e).length?matsDe(p.e):null,qtd:/simulado/i.test(p.e.mat)?60:15};iniciar('treino',f);if(SESS&&p.e){SESS.etapa=p.e.k}}
});

/* ---------- concursos ---------- */
async function lerZip(blob){
 const u=new Uint8Array(await blob.arrayBuffer()),v=new DataView(u.buffer),arq={};let p=u.length-22;while(p>0&&v.getUint32(p,true)!==0x06054b50)p--;
 let o=v.getUint32(p+16,true);
 for(let i=0;i<v.getUint16(p+10,true);i++){const nl=v.getUint16(o+28,true),nome=new TextDecoder().decode(u.subarray(o+46,o+46+nl)),l=v.getUint32(o+42,true),ini=l+30+v.getUint16(l+26,true)+v.getUint16(l+28,true);
  arq[nome]={dados:u.subarray(ini,ini+v.getUint32(o+20,true)),metodo:v.getUint16(o+10,true)};o+=46+nl+v.getUint16(o+30,true)+v.getUint16(o+32,true)}
 return async n=>{const a=arq[n];if(!a)return null;const txt=a.metodo===0?new TextDecoder().decode(a.dados):await new Response(new Blob([a.dados]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();return new DOMParser().parseFromString(txt,'text/xml')};
}
function separarCSV(txt){
 const sep=[';','\t','|'].map(s=>[txt.split(s).length,s]).sort((a,b)=>b[0]-a[0])[0][1],linhas=[[]];let c='',aspas=false;
 for(let i=0;i<txt.length;i++){const ch=txt[i];
  if(aspas){if(ch==='"'){if(txt[i+1]==='"'){c+='"';i++}else aspas=false}else c+=ch}
  else if(ch==='"'&&!c)aspas=true;else if(ch===sep){linhas.at(-1).push(c);c=''}else if(ch==='\n'){linhas.at(-1).push(c.replace(/\r$/,''));c='';linhas.push([])}else c+=ch}
 linhas.at(-1).push(c);return linhas;
}
/* devolve [{aba, linhas:[[célula,...]]}] de xlsx, docx, csv ou txt */
async function lerPlanilha(f){
 if(/\.xlsx$/i.test(f.name)){
  const ler=await lerZip(f),ss=await ler('xl/sharedStrings.xml'),textos=ss?[...ss.getElementsByTagName('si')].map(x=>[...x.getElementsByTagName('t')].map(t=>t.textContent).join('')):[];
  const nomes=[...(await ler('xl/workbook.xml')).getElementsByTagName('sheet')].map(x=>x.getAttribute('name')),saida=[];
  for(let i=1;i<=nomes.length;i++){const x=await ler(`xl/worksheets/sheet${i}.xml`);if(!x)continue;
   saida.push({aba:nomes[i-1],linhas:[...x.getElementsByTagName('row')].map(r=>{const l=[];for(const c of r.getElementsByTagName('c')){const col=[...c.getAttribute('r').replace(/\d/g,'')].reduce((n,ch)=>n*26+ch.charCodeAt(0)-64,0)-1,v=c.getElementsByTagName('v')[0]?.textContent,tp=c.getAttribute('t');l[col]=tp==='s'?textos[+v]:tp==='inlineStr'?c.textContent:v??''}return Array.from(l,y=>y??'')})})}
  return saida;
 }
 if(/\.docx$/i.test(f.name))return[{aba:'',linhas:(await textoDocx(f)).split('\n').map(x=>x.split('|'))}];
 if(/\.(csv|txt)$/i.test(f.name)){const b=await f.arrayBuffer();let t;try{t=new TextDecoder('utf-8',{fatal:true}).decode(b)}catch(e){t=new TextDecoder('windows-1252').decode(b)}return[{aba:'',linhas:separarCSV(t)}]}
 throw new Error('Use .xlsx, .docx, .csv ou .txt. De um PDF, copie o texto e cole na caixa.');
}
const semAcento=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function lerEdital(abas){
 const saida=[];
 for(const{aba:nome,linhas}of abas){
  let cm=-1,ca=-1,cp=-1,mat=abas.length>1?nome:'';
  for(const bruto of linhas){
   const l=bruto.map(x=>String(x??'').trim()),baixo=l.map(semAcento);
   if(ca<0){const m=baixo.findIndex(x=>/^(materia|disciplina)s?$/.test(x)),a=baixo.findIndex(x=>/^(assunto|conteudo|topico)s?( programatico)?$/.test(x));
    if(a>=0){cm=m;ca=a;cp=baixo.findIndex(x=>/prioridade|peso|incidencia|relevancia/.test(x));continue}}
   const textos=l.filter(x=>/\p{L}{2}/u.test(x)&&!/^(ok|sim|n[aã]o|feito)$/i.test(x));
   const estrelas=(l.join('').match(/★/g)||[]).length;
   const prio=()=>{if(estrelas)return Math.min(3,estrelas);const v=cp>=0?semAcento(l[cp]):'';return/^3|alta/.test(v)?3:/^1|baixa/.test(v)?1:2};
   if(ca>=0){if(cm>=0&&l[cm])mat=l[cm];if(l[ca])saida.push(`${mat||'Geral'} | ${l[ca]} | ${prio()}`);continue}
   if(!textos.length)continue;
   if(l.filter(Boolean).length>=2&&textos.length>=2){const n=+l.filter(x=>/^[123]$/.test(x)).at(-1);saida.push(`${textos[0]} | ${textos[1]} | ${n||prio()}`);continue}
   const t=textos[0].replace(/★/g,'').trim(),letras=t.replace(/[^\p{L}]/gu,'');
   if(!/^\d/.test(t)&&t.length<70&&(t.endsWith(':')||(letras===letras.toUpperCase())))mat=t.replace(/:$/,'');
   else saida.push(`${mat||'Geral'} | ${t} | ${prio()}`);
  }
 }
 return saida;
}
const topicosDoTexto=t=>t.split('\n').map(x=>x.split('|').map(y=>y.trim())).filter(x=>x[0]&&x[1]).map(x=>({mat:x[0],ass:x[1],p:/^[123]$/.test(x[2])?+x[2]:2}));
/* colunas: matéria; assunto; enunciado; gabarito; comentário do certo; comentário do errado
   ou, com alternativas: matéria; assunto; enunciado; gabarito; A; B; C; D; E; comA; comB; comC; comD; comE */
function lerQuestoes(abas,topicos){
 const saida=[],erros=[];
 abas.flatMap(a=>a.linhas).forEach((l,i)=>{
  const c=l.map(x=>String(x??'').trim()),[mat,ass,txt,gab]=c;
  if(!txt||semAcento(txt)==='enunciado')return;
  const g=(gab||'').toUpperCase(),alts=c.slice(4,9).filter(Boolean),multi=c.length>=9&&alts.length>=3;
  if(multi?!('ABCDE'.slice(0,alts.length).includes(g)&&g.length===1):!/^[CE]$/.test(g))return erros.push(i+1);
  let k=topicos.findIndex(t=>semAcento(t.mat)===semAcento(mat)&&(semAcento(t.ass).includes(semAcento(ass))||semAcento(ass).includes(semAcento(t.ass))));
  if(k<0||!ass)k=topicos.findIndex(t=>semAcento(t.mat)===semAcento(mat));
  if(k<0){topicos.push({mat:mat||'Geral',ass:ass||'Geral',p:1});k=topicos.length-1}
  saida.push(multi?{t:'t'+k,txt,g,alts,coms:c.slice(9,14)}:{t:'t'+k,txt,g,why:c[4]||'',trap:c[5]||''});
 });
 return{saida,erros};
}
const gravarLista=()=>localStorage.setItem(K('prf-concursos'),JSON.stringify(LISTA));
const usar=id=>{localStorage.setItem(K('prf-concurso'),id);location.reload()};
function montarSeletor(){
 $('#conc').innerHTML=`${PERFIL.prf?'<option value="prf">PRF</option>':''}${DEF?.vazio?'<option value="vazio">Sem concurso</option>':''}${Object.entries(LISTA).map(([id,d])=>`<option value="${esc(id)}">${esc(d.nome)}</option>`).join('')}`;
 $('#conc').value=CONC;$('#marca').textContent=PRF?'PRF':DEF.nome;
}

ABAS.concursos='Concursos';
TELAS.concursos=()=>{$('#app').innerHTML=`<div class="card"><h2>Novo concurso</h2>
<p><input id="nNome" size="30" placeholder="Nome, ex.: CFO PMES"> <label class="mu">Etapas novas por dia <input id="nDia" type="number" min="1" max="8" value="3"></label></p>
<p><b>1. Edital verticalizado</b><br><input type="file" accept=".xlsx,.docx,.csv,.txt" data-c="edital"></p>
<p class="mu">Confira e ajuste abaixo, uma linha por assunto: <b>Matéria | Assunto | prioridade de 1 a 3</b>. De um PDF, copie o texto, cole aqui (título de matéria em MAIÚSCULAS) e clique em Organizar.</p>
<textarea id="nTop" rows="12"></textarea><p><button data-a="organizar">Organizar texto colado</button></p>
<p><b>2. Questões (opcional)</b><br><input type="file" id="nQ" accept=".xlsx,.csv,.txt"></p>
<p class="mu">Certo/Errado: matéria; assunto; enunciado; gabarito (C ou E); comentário do certo; comentário do errado.<br>Múltipla escolha: matéria; assunto; enunciado; gabarito; A; B; C; D; E; comentário A; B; C; D; E.</p>
<p><button class="pri" data-a="criar">Criar ciclo de estudos</button></p></div>
${Object.keys(LISTA).length?`<div class="card"><h3>Meus concursos</h3>${Object.entries(LISTA).map(([id,d])=>`<div class="row et"><b>${esc(d.nome)}</b><span class="mu">${d.topicos.length} assuntos · ${d.questoes.length} questões</span><button data-a="abrirConc" data-v="${esc(id)}">Abrir</button></div>`).join('')}</div>`:''}
<div class="card mu">Materiais em PDF e Word são anexados na aba Materiais de cada concurso. Resumos e questões não são gerados automaticamente a partir deles.</div>`};
Object.assign(ACOES,{
 organizar:()=>{$('#nTop').value=lerEdital([{aba:'',linhas:$('#nTop').value.split('\n').map(x=>x.split('|'))}]).join('\n')},
 abrirConc:usar,
 criar:async()=>{
  const nome=$('#nNome').value.trim(),topicos=topicosDoTexto($('#nTop').value);
  if(!nome||!topicos.length)return alert('Informe o nome e pelo menos uma linha "Matéria | Assunto | prioridade".');
  let questoes=[];
  try{const f=$('#nQ').files[0];if(f){const r=lerQuestoes(await lerPlanilha(f),topicos);questoes=r.saida;if(r.erros.length&&!confirm(`${r.erros.length} linha(s) com gabarito inválido serão ignoradas (linhas ${r.erros.slice(0,10).join(', ')}). Continuar?`))return}}
  catch(e){return alert('Não consegui ler as questões: '+e.message)}
  const id=semAcento(nome).replace(/[^a-z0-9]+/g,'-')+'-'+Date.now().toString(36);
  LISTA[id]={nome,porDia:Math.max(1,+$('#nDia').value||3),topicos,questoes};
  try{gravarLista()}catch(e){delete LISTA[id];return alert('Este navegador não tem espaço para guardar o concurso.')}
  usar(id);
 }
});
MUDOU.edital=async(v,el)=>{try{const l=lerEdital(await lerPlanilha(el.files[0]));$('#nTop').value=l.join('\n');if(!l.length)alert('Não encontrei assuntos. Cole o texto na caixa.')}catch(e){alert(e.message)}};
$('#conc').addEventListener('change',e=>usar(e.target.value));
montarSeletor();
/* com estudo em andamento, a página já abre nele */
if(S.ativo&&S.ativo.data!==hoje())delete S.ativo;
marca=Date.now();ir(S.ativo?'estudo':'hoje');
