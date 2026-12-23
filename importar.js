/* Aba Importar: PDF/Word/texto viram questões comentadas ou páginas de conteúdo. Tudo roda no navegador. */
(()=>{
const PDFJS='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/';
const novoId=()=>'imp'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);

async function textoPdf(file){
 const lib=await import(PDFJS+'pdf.min.mjs');lib.GlobalWorkerOptions.workerSrc=PDFJS+'pdf.worker.min.mjs';
 const doc=await lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false}).promise;
 let t='';
 for(let p=1;p<=doc.numPages;p++){const c=await(await doc.getPage(p)).getTextContent();for(const i of c.items)t+=i.str+(i.hasEOL?'\n':'');t+='\n'}
 return t;
}
async function textoDe(file){
 if(/\.pdf$/i.test(file.name))return textoPdf(file);
 if(/\.docx$/i.test(file.name))return textoDocx(file);
 return file.text();
}

/* ---------- questões ---------- */
window.lerSimulado=texto=>{
 const gabFinal={},qs=[];let q=null,campo=null,noGab=false;
 const letra=v=>/^certo$/i.test(v)?'C':/^errado$/i.test(v)?'E':v.toUpperCase();
 for(const bruta of texto.replace(/\r/g,'').split('\n')){
  const l=bruta.trim();let m;
  if(!l)continue;
  if(/^gabarito( oficial| definitivo| preliminar)?\s*:?$/i.test(l)){noGab=true;q=null;continue}
  if(noGab){for(const x of l.matchAll(/(\d{1,3})\s*[-.:)–]?\s*(certo|errado|[A-E])(?![\p{L}])/giu))gabFinal[+x[1]]=letra(x[2]);continue}
  if(m=l.match(/^(?:quest[aã]o\s*)(\d{1,3})\s*[).\-–:]?\s*(.*)$/i)||l.match(/^(\d{1,3})\s*[).\-–]?\s+(\p{Lu}.*)$/u)||l.match(/^(\d{1,3})\s*[).]\s*(.*)$/))if(!q||+m[1]===1||/^quest/i.test(l)||(+m[1]>q.num&&+m[1]<=q.num+3)){/* fora da sequência é número do próprio texto */q={num:+m[1],txt:m[2],alts:[],coms:[],g:'',com:''};qs.push(q);campo='txt';continue}
  if(!q)continue;
  if(m=l.match(/^(?:gabarito|resposta(?: correta)?)\s*:\s*(certo|errado|[A-E])\b/i)){q.g=letra(m[1]);campo=null;continue}
  if(m=l.match(/^coment[aá]rio(?:\s+(?:da\s+)?(?:alternativa\s+)?([A-E]))?\s*:\s*(.*)$/i)){if(m[1]){const i='ABCDE'.indexOf(m[1].toUpperCase());q.coms[i]=m[2];campo='c'+i}else{q.com=m[2];campo='com'}continue}
  if(m=l.match(/^\(?([A-Ea-e])\s*[).]\s*(.*)$/)||l.match(/^([A-E])\s*[-–]\s+(.*)$/)){const i='ABCDE'.indexOf(m[1].toUpperCase());if(i===q.alts.length){q.alts.push(m[2]);campo='a'+i;continue}}
  if(campo==='txt')q.txt+=' '+l;else if(campo==='com')q.com+=' '+l;else if(campo?.[0]==='a')q.alts[campo[1]]+=' '+l;else if(campo?.[0]==='c')q.coms[campo[1]]+=' '+l;
 }
 const ok=[],semGab=[];
 /* número repetido sem gabarito próprio (capa, instruções): vale a última ocorrência */
 for(const x of qs.filter((x,i)=>x.g||!qs.slice(i+1).some(y=>y.num===x.num))){
  const g=x.g||gabFinal[x.num]||'',multi=x.alts.length>=2;
  if(!x.txt.trim())continue;
  if(multi?!('ABCDE'.slice(0,x.alts.length).includes(g)&&g):!/^[CE]$/.test(g)){semGab.push(x.num);continue}
  if(multi){const coms=x.alts.map((a,i)=>x.coms[i]||'');coms['ABCDE'.indexOf(g)]||=x.com;ok.push({txt:x.txt.trim(),g,alts:x.alts.map(a=>a.trim()),coms,why:x.com,trap:''})}
  else ok.push({txt:x.txt.trim(),g,why:x.com,trap:x.com})
 }
 return{ok,semGab};
};

/* ---------- conteúdo ---------- */
const eTitulo=l=>l.length<90&&!/[.;,]$/.test(l)&&((/\p{Lu}/u.test(l)&&l===l.toUpperCase())||/^(t[ií]tulo|cap[ií]tulo|se[cç][aã]o|aula|m[oó]dulo)\b|^\d+(\.\d+)*[.)]?\s+\p{Lu}/iu.test(l));
window.blocos=texto=>{
 const saida=[];let par='';
 const fecha=()=>{if(par){saida.push({p:par});par=''}};
 for(const bruta of texto.replace(/\r/g,'').split('\n')){
  const l=bruta.trim();
  if(!l){fecha();continue}
  if(/^#+\s/.test(l)||eTitulo(l)){fecha();saida.push({h:l.replace(/^#+\s*/,'')});continue}
  if(/^([-•▪*]|[a-z]\)|[IVX]+\s*[-–)])\s*/.test(l))fecha();
  par+=(par?' ':'')+l;
  if(/[.:;!?]$/.test(l))fecha();
 }
 fecha();return saida;
};
const PESOS=[[/\b(vedad[oa]s?|proibid[oa]s?|obrigat[oó]ri[oa]s?|exceto|salvo|somente|apenas|nunca|sempre)\b/i,3],[/\b(prazo|pena|multa|infra[cç][aã]o|compet[eê]ncia|compete|considera-se|define-se|princ[ií]pios?|requisitos?|dever[aá])\b/i,2],[/\d+\s*(%|dias?|anos?|meses|horas?|pontos|km\/h)/i,3],[/\b(art\.|lei n)/i,1],[/\b(aten[cç][aã]o|importante|cuidado|lembre)/i,4]];
window.pontosChave=texto=>{
 const frases=blocos(texto).filter(b=>b.p).flatMap(b=>b.p.split(/(?<=[.!?;])\s+(?=[\p{Lu}(•-])/u)).filter(f=>f.length>35&&f.length<320);
 return frases.map((f,i)=>({f,i,n:PESOS.reduce((s,[r,p])=>s+(r.test(f)?p:0),0)})).filter(x=>x.n>=2).sort((a,b)=>b.n-a.n||a.i-b.i).slice(0,25).sort((a,b)=>a.i-b.i).map(x=>x.f);
};

/* ---------- telas ---------- */
let aberto=null;
const mats=()=>[...new Set(Object.values(TOPICOS).map(a=>a[0]))];
const campoMat=id=>`<input id="${id}" list="listaMat" placeholder="Matéria" size="28">`;
const PEDIDO_Q='Reescreva as questões abaixo em português, sem mudar o enunciado, exatamente neste formato, uma após a outra:\n1) enunciado\nA) alternativa\nB) alternativa\nGabarito: A\nComentário A: por que está certa ou errada\nComentário B: por que está certa ou errada\nPara itens de certo ou errado, use: 1) enunciado / Gabarito: Certo ou Errado / Comentário: explicação.\nSe o gabarito oficial não estiver no texto, avise que é a sua resolução.\n\n';
const PEDIDO_C='Faça, em português, um resumo para concurso do conteúdo abaixo: títulos por assunto (em MAIÚSCULAS), pontos mais cobrados, prazos, números, exceções e pegadinhas. Não invente nada que não esteja no texto.\n\n';
const copiar=async t=>{try{await navigator.clipboard.writeText(t);alert('Copiado. Cole em uma IA (como o Claude) e traga a resposta de volta para a caixa.')}catch(e){alert('Não consegui copiar automaticamente. Selecione o texto da caixa e copie.')}};
const pagina=c=>{const pts=pontosChave(c.texto);return `<div class="card leitura"><p class="row"><button data-a="impVoltar">← Voltar</button><button data-a="print">Imprimir</button></p><h2>${esc(c.titulo)}</h2><p class="mu">${esc(c.mat)}</p></div>
${c.resumo?`<div class="card leitura al"><h3>Resumo</h3>${blocos(c.resumo).map(b=>b.h?`<h3>${esc(b.h)}</h3>`:`<p>${esc(b.p)}</p>`).join('')}</div>`:''}
<div class="card leitura"><h3>Pontos principais</h3>${pts.length?`<ul>${pts.map(f=>`<li>${esc(f)}</li>`).join('')}</ul><p class="mu">Seleção automática por palavras como prazo, vedado, exceto e números. Confira no texto completo.</p>`:'<p class="mu">Não encontrei frases de destaque.</p>'}</div>
<div class="card leitura"><h3>Resumo próprio ou de IA</h3><textarea id="impResumo" rows="5" placeholder="Cole ou escreva o resumo">${esc(c.resumo)}</textarea><p class="row"><button class="pri" data-a="impSalvarResumo" data-v="${c.id}">Salvar resumo</button><button data-a="impPedirResumo" data-v="${c.id}">Copiar pedido para uma IA</button></p></div>
<div class="card leitura"><h3>Texto completo</h3>${blocos(c.texto).map(b=>b.h?`<h3>${esc(b.h)}</h3>`:`<p>${esc(b.p)}</p>`).join('')}</div>`};

/* apostilas e conteúdos anexados aparecem junto dos outros resumos, um tópico por título */
const topicosDe=texto=>{const s=[{h:'Início',p:[]}];for(const b of blocos(texto))b.h?s.push({h:b.h,p:[]}):s.at(-1).p.push(b.p);return s.filter(x=>x.p.length)};
const resumosBase=TELAS.resumos;
TELAS.resumos=()=>{
 resumosBase.call(TELAS);
 const f=TELAS._m||'';
 $('#app').insertAdjacentHTML('afterbegin',`<div class="card"><h3>Anexar apostila</h3><p class="row">${campoMat('apMat')}<datalist id="listaMat">${mats().map(m=>`<option>${esc(m)}</option>`).join('')}</datalist><input type="file" accept=".pdf,.docx,.txt" data-c="apostila"></p><p class="mu" id="apAviso">PDF com texto, Word ou TXT. Fica só neste navegador e, se conectada, na sua sincronização.</p></div>
 ${IMP.c.filter(c=>!f||c.mat===f).map(c=>`<div class="card"><div class="row" style="justify-content:space-between"><h3>${esc(c.mat)} — ${esc(c.titulo)}</h3><span class="row"><button data-a="apPagina" data-v="${c.id}">Pontos principais</button><button data-a="apApagar" data-v="${c.id}">Remover</button></span></div>${topicosDe(c.texto).map(t=>`<details class="fc"><summary>${esc(t.h)}</summary>${t.p.map(p=>`<p>${esc(p)}</p>`).join('')}</details>`).join('')}</div>`).join('')}`);
};
MUDOU.apostila=async(v,el)=>{const arq=el.files[0];if(!arq)return;$('#apAviso').textContent='Lendo o arquivo…';
 try{const texto=(await textoDe(arq)).trim();
  if(!texto){ir('resumos');return alert('Não encontrei texto. PDF escaneado (imagem) não é lido pela página.')}
  const c={id:novoId(),titulo:arq.name.replace(/\.\w+$/,''),texto,mat:$('#apMat').value.trim()||'Apostila',resumo:'',u:Date.now()};
  IMP.c.push(c);if(!gravarImp())IMP.c.pop();TELAS._m='';ir('resumos');
 }catch(e){ir('resumos');alert('Não consegui ler o arquivo: '+e.message)}};
Object.assign(ACOES,{
 apPagina:id=>{aberto=id;ir('importar')},
 apApagar:id=>{if(!confirm('Remover esta apostila?'))return;IMP.x.push(id);IMP.c=IMP.c.filter(x=>x.id!==id);gravarImp();ir('resumos')}
});

ABAS.importar='Importar';
TELAS.importar=()=>{
 const c=IMP.c.find(x=>x.id===aberto);if(c){$('#app').innerHTML=pagina(c);return}
 const lotes={};for(const q of IMP.q){const l=lotes[q.lote]??={nome:q.fonte,mat:q.mat,n:0};l.n++}
 $('#app').innerHTML=`<datalist id="listaMat">${mats().map(m=>`<option>${esc(m)}</option>`).join('')}</datalist>
 <div class="card"><h2>Simulado ou prova → questões</h2><p class="row">${campoMat('iqMat')}<input type="file" accept=".pdf,.docx,.txt" data-c="impSimulado"></p>
 <textarea id="iqTxt" rows="10" placeholder="O texto do arquivo aparece aqui. Formato:&#10;1) Enunciado&#10;A) ...&#10;B) ...&#10;Gabarito: B&#10;Comentário: ..."></textarea>
 <p class="row"><button class="pri" data-a="impQuestoes">Criar questões</button><button data-a="impPedirQ">Copiar pedido para uma IA comentar</button></p>
 <p class="mu">A página lê questões numeradas com gabarito (na própria questão ou em uma lista "Gabarito" no final). Ela não cria comentários: aproveita os do arquivo ou os que você colar.</p></div>
 <div class="card"><h2>Conteúdo → página de estudo</h2><p class="row"><input id="icTit" placeholder="Título" size="28">${campoMat('icMat')}<input type="file" accept=".pdf,.docx,.txt" data-c="impConteudo"></p>
 <textarea id="icTxt" rows="6" placeholder="Ou cole o texto aqui"></textarea><p><button class="pri" data-a="impCriarPagina">Criar página</button></p></div>
 ${IMP.c.length?`<div class="card"><h3>Meus conteúdos</h3>${IMP.c.map(x=>`<div class="row et"><b>${esc(x.titulo)}</b><span class="mu">${esc(x.mat)}</span><button data-a="impAbrir" data-v="${x.id}">Estudar</button><button data-a="impApagar" data-v="${x.id}">Remover</button></div>`).join('')}</div>`:''}
 ${IMP.q.length?`<div class="card"><h3>Meus simulados</h3>${Object.entries(lotes).map(([id,l])=>`<div class="row et"><b>${esc(l.nome)}</b><span class="mu">${esc(l.mat)} · ${l.n} questões</span><button data-a="impResolver" data-v="${esc(id)}">Resolver</button><button data-a="impApagarLote" data-v="${esc(id)}">Remover</button></div>`).join('')}</div>`:''}`;
};
let fonte='Texto colado';
const carregar=async(el,alvo)=>{const f=el.files[0],caixa=$(alvo);if(!f)return;caixa.value='Lendo o arquivo…';
 try{const t=(await textoDe(f)).trim();caixa.value=t;if(!t)alert('Não encontrei texto. PDF escaneado (imagem) não é lido pela página.')}catch(e){caixa.value='';alert('Não consegui ler o arquivo: '+e.message)}};
MUDOU.impSimulado=(v,el)=>{fonte=el.files[0]?.name||fonte;carregar(el,'#iqTxt')};
MUDOU.impConteudo=(v,el)=>{const n=el.files[0]?.name||'';if(n&&!$('#icTit').value)$('#icTit').value=n.replace(/\.\w+$/,'');carregar(el,'#icTxt')};
Object.assign(ACOES,{
 impQuestoes:()=>{const mat=$('#iqMat').value.trim()||'Geral',{ok,semGab}=lerSimulado($('#iqTxt').value);
  if(!ok.length)return alert('Não encontrei questões com gabarito. Confira se estão numeradas e se há "Gabarito: X" em cada uma ou uma lista "Gabarito" no final.');
  if(!confirm(`${ok.length} questão(ões) prontas${semGab.length?`; ${semGab.length} sem gabarito ficarão de fora (nº ${semGab.slice(0,15).join(', ')})`:''}. Importar?`))return;
  const lote=novoId();IMP.q.push(...ok.map(q=>({...q,id:novoId(),mat,fonte,lote})));
  if(gravarImp()){sessionStorage.setItem('ec-ir','importar');location.reload()}},
 impPedirQ:()=>copiar(PEDIDO_Q+$('#iqTxt').value),
 impResolver:l=>{const qs=QS.filter(q=>q.lote===l);SESS={l:qs,i:0,modo:'treino',r:[],ini:Date.now()};ir('quest')},
 impApagarLote:l=>{if(!confirm('Remover este simulado e as respostas dadas nele?'))return;IMP.x.push(...IMP.q.filter(q=>q.lote===l).map(q=>q.id));IMP.q=IMP.q.filter(q=>q.lote!==l);if(gravarImp()){sessionStorage.setItem('ec-ir','importar');location.reload()}},
 impCriarPagina:()=>{const titulo=$('#icTit').value.trim(),texto=$('#icTxt').value.trim();if(!titulo||!texto)return alert('Informe o título e o texto.');
  const c={id:novoId(),titulo,texto,mat:$('#icMat').value.trim()||'Geral',resumo:'',u:Date.now()};IMP.c.push(c);if(!gravarImp())return IMP.c.pop();aberto=c.id;ir('importar')},
 impAbrir:id=>{aberto=id;ir('importar')},
 impVoltar:()=>{aberto=null;ir('importar')},
 impApagar:id=>{if(!confirm('Remover este conteúdo?'))return;IMP.x.push(id);IMP.c=IMP.c.filter(x=>x.id!==id);gravarImp();ir('importar')},
 impSalvarResumo:id=>{const c=IMP.c.find(x=>x.id===id);c.resumo=$('#impResumo').value.trim();c.u=Date.now();gravarImp();ir('importar')},
 impPedirResumo:id=>copiar(PEDIDO_C+IMP.c.find(x=>x.id===id).texto)
});
})();
