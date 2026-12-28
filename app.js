const KEY=K(PRF?'prf-estudo-v1':'estudo-'+CONC);
let S={et:{},hist:[],ref:[],notas:{},prova:''};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));window.aoSalvar?.()}catch(e){alert('Não consegui salvar neste navegador. Exporte um backup.')}};
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const hoje=()=>new Date().toLocaleDateString('pt-BR');

/* cronograma */
const etapas=(aba,p)=>PLANILHA[aba].filter(r=>/^\d+$/.test(r.A||'')&&r.F).map(r=>({k:p+r.A,dia:+(r.C||'').replace(/\D/g,''),nome:r.C,fase:r.B,ord:r.D,mat:r.E,ass:r.F,pri:r.G,fazer:r.H,mtl:r.I}));
const CICLO=etapas('Ciclo','c'),DOM=etapas('Domingos','d');
const ehDomingo=()=>DOM.length>0&&new Date().getDay()===0;
const diaAtual=()=>{const e=CICLO.find(e=>!S.et[e.k]?.f);return e?e.dia:CICLO.at(-1).dia};
const domAtual=()=>{const e=DOM.find(e=>!S.et[e.k]?.f);return e?e.dia:DOM.at(-1)?.dia};

/* questões */
const QS=[];
for(const [ano,l] of [[2019,Q2019],[2021,Q2021]])for(const q of l)QS.push({id:ano+'-'+q[0],ano,n:q[0],t:q[1],g:q[2],txt:q[3],why:q[4],trap:q[5],flag:q[6]});
if(!PRF)DEF.questoes.forEach((q,i)=>QS.push({id:'q'+i,ano:'',n:i+1,...q}));
QS.push(...(window.IMPORTADAS||[]));
/* itens reais do Cebraspe de outros concursos: ano vazio para não contarem como "já cobradas na PRF" */
if(PRF)for(const[id,prova,itens,ctxs,url]of[['pf21','Polícia Federal 2021',window.QEXTRA,window.QEXTRA_CTX,window.QEXTRA_PROVA],['pf18','Polícia Federal 2018',window.QEXTRA18,window.QEXTRA18_CTX,window.QEXTRA18_PROVA]])for(const[n,t,g,pg,txt,why,trap]of itens||[])QS.push({id:id+'-'+n,ano:'',orig:id,imp:1,n,t,g,txt,why,trap,pg,url,fonte:`Cebraspe · ${prova}, Agente, item ${n}`,ctx:(ctxs.find(c=>n>=c[0]&&n<=c[1])||[])[2]});
const QID=Object.fromEntries(QS.map(q=>[q.id,q]));
/* itens 19-21 de 2021 foram renumerados */
if(PRF&&!S.v2){const m={'2021-19':'2021-21','2021-20':'2021-19','2021-21':'2021-20'},n={};S.hist.forEach(x=>x.q=m[x.q]||x.q);for(const[k,v]of Object.entries(S.notas))n[m[k]||k]=v;S.notas=n;S.v2=1;}
/* recalcula respostas antigas quando o gabarito é corrigido */
S.hist=S.hist.filter(x=>QID[x.q]&&QID[x.q].g!=='X');S.hist.forEach(x=>{if(x.m==='B'&&!QID[x.q].alts)x.m='-';x.ok=x.m===QID[x.q].g});
const PAG={2019:[9,23,40,50,68,81,90,107,120],2021:[8,26,42,55,73,97,120]};
const pagina=q=>PAG[q.ano].findIndex(f=>q.n<=f)+1;

/* incidência e reforço */
const T=id=>{const a=TOPICOS[id];return{id,mat:a[0],nome:a[1],c13:a[2],c19:a[3],c21:a[4],alta:a[5],s:a[2]+2*a[3]+3*a[4]}};
const nivel=t=>t.s>=12?'alta':t.s>=6?'média':'baixa';
function stats(id){const h=S.hist.filter(x=>QID[x.q]?.t===id).slice(-10);const e=h.filter(x=>!x.ok).length;return{n:h.length,e,p:h.length?e/h.length:0}}
function intervalos(t){if(t.s>=12&&t.alta)return[1,3,6,10,15];if(t.alta)return[1,4,8,13];if(t.s>=12)return[1,4,10];if(t.s>=6)return[3,12];return[10]}
function reagendar(respostas){
 const d=diaAtual();
 for(const id of new Set(respostas.map(r=>QID[r.q].t))){
  const st=stats(id),errou=respostas.some(r=>!r.ok&&QID[r.q].t===id);
  const pend=S.ref.filter(r=>r.t===id&&!r.f).sort((a,b)=>a.d-b.d);
  if(errou&&st.p>=0.3){S.ref=S.ref.filter(r=>r.t!==id||r.f);intervalos(T(id)).forEach((o,i)=>S.ref.push({t:id,d:d+o,i:i+1}))}
  else if(!errou&&st.p<0.3&&pend.length>1){S.ref=S.ref.filter(r=>r.t!==id||r.f||r===pend[0])}
 }
 save();
}
const prioridade=()=>Object.keys(TOPICOS).map(id=>({...T(id),...stats(id)})).filter(t=>t.e).sort((a,b)=>b.p*(b.s+(b.alta?8:0)+1)-a.p*(a.s+(a.alta?8:0)+1));

/* telas */
const ABAS={estudo:'▶ Estudar',hoje:'Hoje',crono:'Cronograma',quest:'Questões',desemp:'Desempenho',erros:'Caderno de erros',resumos:'Resumos',mat:'Materiais'};
let aba='hoje';
function ir(a){aba=a;$('#nav').innerHTML=Object.entries(ABAS).map(([k,v])=>`<button class="${k===a?'on':''}" data-a="ir" data-v="${k}">${v}</button>`).join('');TELAS[a]();scrollTo(0,0)}

function htmlEtapa(e){const s=S.et[e.k]||{};return `<div class="et ${s.f?'done':''}">
<div class="tt"><b>${esc(e.ord)}. ${esc(e.mat)}</b> <span class="tag">${esc(e.pri)}</span> ${esc(e.ass)}</div>
<div class="mu">${esc(e.fazer)} · ${esc(e.mtl)}</div>
<div class="row"><label><input type="checkbox" data-c="feito" data-v="${e.k}" ${s.f?'checked':''}> Feito</label>
<label class="mu">Questões <input type="number" min="0" data-c="nq" data-v="${e.k}" value="${s.q??''}"></label>
<label class="mu">Acertos <input type="number" min="0" data-c="na" data-v="${e.k}" value="${s.a??''}"></label>
${s.q>0?`<b class="${s.a/s.q<.7?'no':'ok'}">${Math.round(100*s.a/s.q)}%</b>`:''} ${s.d?`<span class="mu">${s.d}</span>`:''}</div></div>`}
const htmlRef=r=>{const t=T(r.t);return `<div class="et"><b>Reforço ${r.i}: ${esc(t.mat)}</b> — ${esc(t.nome)} <span class="tag">incidência ${nivel(t)}</span>${t.alta?'<span class="tag no">tendência de cair</span>':''}<div class="mu">previsto para o Dia ${r.d} do ciclo</div>
<div class="row"><button data-a="treinar" data-v="${r.t}">Treinar questões</button><button data-a="resumo" data-v="${esc(t.mat)}">Ver resumo</button><button data-a="refok" data-v="${S.ref.indexOf(r)}">Concluir</button></div></div>`};

function alertas(){
 const a=[],d=diaAtual(),venc=S.ref.filter(r=>!r.f&&r.d<=d);
 if(S.prova){const n=Math.ceil((new Date(S.prova+'T00:00')-new Date())/864e5);a.push([n<30,`Faltam <b>${n}</b> dias para a data de prova que você definiu.`])}
 const datas=[...Object.values(S.et).map(x=>x.d),...S.hist.map(x=>x.d)].filter(Boolean).map(x=>{const[dd,m,y]=x.split('/');return new Date(y,m-1,dd)});
 if(datas.length){const n=Math.floor((new Date()-Math.max(...datas))/864e5);if(n>=2)a.push([1,`Você está há ${n} dias sem registrar estudo.`])}
 if(venc.length)a.push([1,`${venc.length} reforço(s) de erro para fazer agora.`]);
 const porMat={};for(const e of [...CICLO,...DOM]){const s=S.et[e.k];if(s?.q>0){const m=porMat[e.mat]??={q:0,a:0};m.q+=+s.q;m.a+=+s.a||0}}
 for(const x of S.hist){const m=porMat[T(QID[x.q].t).mat]??={q:0,a:0};m.q++;m.a+=x.ok?1:0}
 for(const[m,v]of Object.entries(porMat))if(v.q>=5&&v.a/v.q<.7)a.push([1,`${esc(m)}: ${Math.round(100*v.a/v.q)}% de acerto (abaixo de 70%). Refaça as questões antes de avançar.`]);
 const nunca=Object.keys(TOPICOS).map(T).filter(t=>t.alta&&t.s>=12&&!stats(t.id).n);
 if(nunca.length)a.push([0,`Temas em alta que você ainda não treinou: ${nunca.map(t=>esc(t.nome)).join('; ')}.`]);
 if(ehDomingo())a.push([0,`Hoje é domingo: faça o Domingo ${domAtual()} e revise o caderno de erros.`]);
 if(PRF)a.push([0,'Leis mudam: confira no Planalto e no site do CONTRAN as normas citadas (o gabarito antigo pode não valer hoje).']);
 return a.map(([r,m])=>`<div class="card al ${r?'r':''}">${m}</div>`).join('');
}

const TELAS={
hoje(){const d=diaAtual(),dom=ehDomingo(),lista=dom?DOM.filter(e=>e.dia===domAtual()):CICLO.filter(e=>e.dia===d);
 const feitas=[...CICLO,...DOM].filter(e=>S.et[e.k]?.f).length,tot=CICLO.length+DOM.length,ac=S.hist.filter(x=>x.ok).length;
 const venc=S.ref.filter(r=>!r.f&&r.d<=d),prox=S.ref.filter(r=>!r.f&&r.d>d).sort((a,b)=>a.d-b.d).slice(0,6);
 $('#app').innerHTML=`${botaoEstudar()}<div class="grid"><div class="card stat" data-a="ir" data-v="crono"><span class="mu">Próximo</span><b>${dom?'Domingo '+domAtual():'Dia '+d}</b><span class="mu">ver cronograma</span></div><div class="card stat" data-a="ir" data-v="crono"><span class="mu">Ciclo concluído</span><b>${Math.round(100*feitas/tot)}%</b><div class="bar"><i style="width:${100*feitas/tot}%"></i></div><span class="mu">${feitas} de ${tot} etapas</span></div><div class="card stat" data-a="ir" data-v="quest"><span class="mu">Questões aqui</span><b>${S.hist.length}</b><span class="mu">${S.hist.length?Math.round(100*ac/S.hist.length)+'% de acerto':'comece na aba Questões'}</span></div><div class="card stat"><span class="mu">Data da prova</span><input type="date" data-c="prova" value="${esc(S.prova)}"></div></div>
 ${alertas()}${venc.length?`<div class="card"><h3>Reforços dos seus erros</h3>${venc.map(htmlRef).join('')}</div>`:''}
 <div class="card"><h3>${dom?'Domingo '+domAtual():'Dia '+d+' do ciclo'}</h3>${lista.map(htmlEtapa).join('')}</div>${window.htmlNoticias?htmlNoticias():''}
 ${prox.length?`<div class="card"><h3>Próximos reforços agendados</h3>${prox.map(htmlRef).join('')}</div>`:''}`},

crono(){const tipo=this._tipo||'c',l=tipo==='c'?CICLO:DOM,dias=[...new Set(l.map(e=>e.dia))],sel=this._dia&&dias.includes(this._dia)?this._dia:(tipo==='c'?diaAtual():domAtual());
 const como=PLANILHA['Como usar'].filter(r=>r.B&&r.C);
 $('#app').innerHTML=`<div class="card row"><select data-c="tipo"><option value="c" ${tipo==='c'?'selected':''}>Ciclo (dias)</option>${DOM.length?`<option value="d" ${tipo==='d'?'selected':''}>Domingos</option>`:''}</select>
 <select data-c="dia">${dias.map(n=>{const es=l.filter(e=>e.dia===n),ok=es.filter(e=>S.et[e.k]?.f).length;return `<option value="${n}" ${n===sel?'selected':''}>${tipo==='c'?'Dia':'Domingo'} ${n} (${ok}/${es.length}) ${esc(es[0].fase)}</option>`}).join('')}</select></div>
 <div class="card">${l.filter(e=>e.dia===sel).map(htmlEtapa).join('')}${S.ref.filter(r=>tipo==='c'&&!r.f&&r.d===sel).map(htmlRef).join('')}</div>
 <div class="card"><h3>Como usar o ciclo</h3>${como.map(r=>`<details><summary>${esc(r.B)}</summary>${esc(r.C)}</details>`).join('')}</div>`},

quest(){if(SESS)return mostrarQ();
 const mats=[...new Set(Object.values(TOPICOS).map(a=>a[0]))];
 $('#app').innerHTML=`<div class="card"><h2>Treinar</h2><div class="row">
 <select id="fAno" ${PRF?'':'hidden'}><option value="">Todas as provas</option><option value="2019">PRF 2019</option><option value="2021">PRF 2021</option><option value="pf21">PF 2021 (Cebraspe)</option><option value="pf18">PF 2018 (Cebraspe)</option></select>
 <select id="fMat"><option value="">Todas as matérias</option>${mats.map(m=>`<option>${m}</option>`).join('')}</select>
 <select id="fTop"><option value="">Todos os assuntos</option>${Object.keys(TOPICOS).map(id=>`<option value="${id}">${esc(T(id).mat+' — '+T(id).nome)}</option>`).join('')}</select>
 <select id="fSit"><option value="">Todas</option><option value="novas">Só não respondidas</option><option value="erradas">Só as que errei</option></select>
 <select id="fQtd"><option>10</option><option selected>20</option><option>60</option><option>120</option></select></div>
 <p class="row"><button class="pri" data-a="iniciar" data-v="treino">Treinar (comentário a cada item)</button><button data-a="iniciar" data-v="simulado">Simulado (comentários no final)</button></p>
 <p class="mu">${PRF?'Nota Cebraspe: cada erro anula um acerto; em branco não pontua. Itens anulados ficam de fora.':QS.length?'Em certo/errado, cada erro anula um acerto.':'Este concurso ainda não tem questões. Importe-as na aba Concursos.'}</p></div>`},

desemp(){const p=prioridade(),todos=Object.keys(TOPICOS).map(id=>({...T(id),...stats(id)})).sort((a,b)=>b.s-a.s);
 $('#app').innerHTML=`<div class="card"><h2>Onde você mais erra × o que mais cai</h2>${p.length?`<div class="scroll"><table><tr><th>Assunto</th><th>Erros (últimas 10)</th><th>${PRF?'Caiu 13·19·21':'Prioridade'}</th><th>O que fazer</th></tr>${p.map(t=>{const rs=S.ref.filter(r=>r.t===t.id&&!r.f).map(r=>r.d);return `<tr><td><b>${esc(t.mat)}</b><br>${esc(t.nome)}${t.alta?' <span class="tag no">tendência</span>':''}</td><td class="no">${t.e}/${t.n} (${Math.round(100*t.p)}%)</td><td>${PRF?`{t.c13}·{t.c19}·{t.c21} `:''}(${nivel(t)})</td><td>${rs.length?'Reforço nos dias '+rs.join(', '):'Sem reforço pendente'}<br><button data-a="treinar" data-v="${t.id}">Treinar</button></td></tr>`}).join('')}</table></div>`:'<p>Responda algumas questões para ver o diagnóstico.</p>'}</div>
 <div class="card"><h3>Incidência por assunto</h3><div class="scroll"><table><tr><th>Assunto</th>${PRF?'<th>13</th><th>19</th><th>21</th>':''}<th>Incidência</th><th>Seu acerto</th></tr>${todos.map(t=>`<tr><td>${esc(t.mat)} — ${esc(t.nome)}${t.alta?' <span class="tag no">tendência</span>':''}</td>${PRF?`<td>${t.c13}</td><td>${t.c19}</td><td>${t.c21}</td>`:''}<td>${nivel(t)}</td><td>${t.n?`<div class="bar"><i style="width:${100*(1-t.p)}%"></i></div>`:'—'}</td></tr>`).join('')}</table></div></div>
 <div class="card"><h3>Pegadinhas da banca</h3><ol>${PEGADINHAS.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div>`},

erros(){const ult={};for(const x of S.hist)ult[x.q]=x;
 const errs=[...new Set(S.hist.filter(x=>!x.ok).map(x=>x.q))].map(id=>QID[id]),g={};for(const q of errs)(g[q.t]??=[]).push(q);
 const ordem=Object.keys(g).sort((a,b)=>T(b).s-T(a).s);
 $('#app').innerHTML=`<div class="card row"><h2 style="margin:0">Resumo dos meus erros</h2><button data-a="print">Imprimir / salvar em PDF</button></div>${ordem.length?ordem.map(id=>`<div class="card"><h3>${esc(T(id).mat)} — ${esc(T(id).nome)} <span class="tag">incidência ${nivel(T(id))}</span></h3>${g[id].map(q=>`<div class="et"><div>${q.imp?esc(q.fonte):PRF?`${q.ano} item ${q.n}`:`Questão ${q.n}`}:${esc(q.txt)}</div><div><b class="ok">Certo é: ${esc(rotulo(q,q.g))}.</b> ${esc(q.why)}</div><div class="mu">Cuidado: ${esc(q.trap)} ${ult[q.id].ok?'<b class="ok">Já acertou depois.</b>':''}</div><textarea rows="1" placeholder="Minha anotação: por que errei" data-c="nota" data-v="${q.id}">${esc(S.notas[q.id])}</textarea></div>`).join('')}</div>`).join(''):'<div class="card">Nenhum erro registrado ainda.</div>'}`},

resumos(){const f=this._m||'',mats=[...new Set(RESUMOS.map(r=>r[0]))];
 $('#app').innerHTML=`<div class="card row"><select data-c="rmat"><option value="">Todas as matérias</option>${mats.map(m=>`<option ${m===f?'selected':''}>${m}</option>`).join('')}</select><button data-a="abrirTudo">Mostrar/esconder respostas</button><span class="mu">Tente responder antes de abrir.</span></div>
 ${RESUMOS.filter(r=>!f||r[0]===f).map(r=>`<div class="card"><h3>${esc(r[0])} — ${esc(r[1])}</h3>${r[2].map(([p,a])=>`<details class="fc"><summary>${esc(p)}</summary>${esc(a)}</details>`).join('')}</div>`).join('')}
 ${PRF?`<div class="card al r"><h3>Correções feitas sobre os cadernos enviados</h3><ul>${CORRECOES.map(c=>`<li>${esc(c)}</li>`).join('')}</ul></div>`:'<div class="card">Sem resumos para este concurso. Adicione seus materiais na aba Materiais.</div>'}`},

mat(){const fixos=!PRF?[]:[['prova-2019.pdf','Prova PRF 2019'],['gabarito-2019-definitivo.pdf','Gabarito definitivo 2019'],['prova-2021.pdf','Prova PRF 2021'],['prova-2021-comentada.pdf','Prova 2021 comentada'],['gabarito-2021-definitivo.pdf','Gabarito definitivo 2021 (ordem do caderno oficial)'],['gabarito-2021-ingles-definitivo.pdf','Gabarito definitivo 2021 Inglês'],['quadro-o-que-mais-cai.pdf','Quadro: o que mais cai']].filter(([f])=>!(location.hostname.endsWith('github.io')&&/comentada|quadro/.test(f)));
 $('#app').innerHTML=`<div class="card"><h2>Estudar por PDF</h2><div class="row">${fixos.map(([f,n])=>`<button data-a="pdf" data-v="materiais/${f}">${n}</button>`).join('')}</div>
 <h3 style="margin-top:12px">Cadernos em Word</h3><div class="row">${Object.keys(TEXTOS).map(n=>`<button data-a="texto" data-v="${esc(n)}">${esc(n)}</button>`).join('')}</div><p class="mu">Os cadernos têm erros conhecidos; veja as correções na aba Resumos.</p></div>
 <div class="card"><h3>Meus novos materiais</h3><input type="file" multiple accept=".pdf,.docx,.txt" data-c="upload"><p class="mu">Ficam guardados neste navegador. O backup abaixo não inclui estes arquivos.</p><div id="meus"></div></div>
 <div id="leitor"></div>
 <div class="card"><h3>Backup do progresso</h3><div class="row"><button data-a="exportar">Exportar</button><label>Importar <input type="file" accept=".json" data-c="importar"></label></div></div>`;
 listarMeus()}
};

/* sessão de questões */
let SESS=null;
function iniciar(modo,filtro){
 const f=filtro||{ano:$('#fAno').value,mat:$('#fMat').value,top:$('#fTop').value,sit:$('#fSit').value,qtd:+$('#fQtd').value};
 const ult={};for(const x of S.hist)ult[x.q]=x.ok;
 let l=QS.filter(q=>q.g!=='X'&&(!f.ano||q.orig===f.ano||q.ano==f.ano)&&(!f.mat||TOPICOS[q.t][0]===f.mat)&&(!f.mats||f.mats.includes(TOPICOS[q.t][0]))&&(!f.top||q.t===f.top)&&(f.sit!=='novas'||!(q.id in ult))&&(f.sit!=='erradas'||ult[q.id]===false));
 if(!l.length)return alert('Nenhuma questão com esse filtro.');
 l=l.map(q=>[(q.id in ult?1:0)+Math.random(),q]).sort((a,b)=>a[0]-b[0]).slice(0,f.qtd).map(x=>x[1]);
 SESS={l,i:0,modo,r:[],ini:Date.now()};ir('quest');
}
const opcoes=q=>q.alts?q.alts.map((x,i)=>'ABCDE'[i]):['C','E'];
const rotulo=(q,a)=>q.alts?`${a}) ${q.alts['ABCDE'.indexOf(a)]}`:a==='C'?'CERTO':'ERRADO';
function comentarios(q,m){return opcoes(q).map((a,i)=>{const certa=q.g===a,com=q.alts?q.coms[i]:certa?q.why:q.trap;return `<div class="alt ${certa?'certa':'errada'}"><b class="${certa?'ok':'no'}">${esc(rotulo(q,a))} — ${certa?'alternativa correta':'alternativa incorreta'}${m===a?' (sua resposta)':''}</b><br>${esc(com||'Sem comentário cadastrado.')}</div>`}).join('')+(q.flag?'<p class="mu">⚠ Gabarito deste item merece conferência na publicação oficial da banca.</p>':'')}
function cab(q){const t=T(q.t);return `<div class="mu">${q.imp?esc(q.fonte):PRF?`Prova ${q.ano}, item ${q.n}`:`Questão ${q.n}`} ·${esc(t.mat)} — ${esc(t.nome)} · incidência ${nivel(t)}${t.alta?' · tendência de cair':''}</div>${q.ctx?`<p class="mu">${esc(q.ctx)}</p>`:''}<div class="q">${esc(q.txt)}</div>${q.orig?`<p class="mu"><a href="${q.url}#page=${q.pg}" target="_blank" rel="noopener">Abrir a prova oficial (pág. ${q.pg})</a></p>`:''}${PRF&&!q.imp?`<button data-a="vertexto" data-v="${q.id}">Ver texto/figura na prova (pág. ${pagina(q)})</button><div id="pv-${q.id}"></div>`:''}`}
function mostrarQ(){
 const q=SESS.l[SESS.i];if(!q)return resultado();
 const m=SESS.r[SESS.i]?.m,ver=m&&SESS.modo==='treino';
 $('#app').innerHTML=`<div class="card"><div class="row"><b>${SESS.i+1} de ${SESS.l.length}</b><span class="mu">${SESS.modo} · ${Math.floor((Date.now()-SESS.ini)/6e4)} min</span><button data-a="encerrar">Encerrar</button></div>${cab(q)}
 ${ver?`<p><b class="${m===q.g?'ok':'no'}">${m===q.g?'Você acertou.':m==='-'?'Você deixou em branco.':'Você errou.'}</b></p>${comentarios(q,m)}<p><button class="pri" data-a="prox">Próxima</button></p>`
 :`<p class="${q.alts?'':'row'}">${opcoes(q).map(a=>`<button class="pri" style="margin:3px;text-align:left" data-a="resp" data-v="${a}">${esc(rotulo(q,a))}</button>`).join('')}<button data-a="resp" data-v="-">Deixar em branco</button></p>`}</div>`;
}
function responder(m){
 const q=SESS.l[SESS.i];if(SESS.r[SESS.i])return;
 const r={q:q.id,m,ok:m===q.g,d:hoje()};SESS.r[SESS.i]=r;S.hist.push(r);save();
 if(SESS.modo==='treino')mostrarQ();else{SESS.i++;mostrarQ()}
}
function resultado(){
 const r=SESS.r.filter(Boolean),modo=SESS.modo,c=r.filter(x=>x.ok).length,b=r.filter(x=>x.m==='-').length,e=r.length-c-b,etapa=SESS.etapa,liquida=c-r.filter(x=>!x.ok&&x.m!=='-'&&!QID[x.q].alts).length,min=Math.round((Date.now()-SESS.ini)/6e4);
 SESS=null;reagendar(r);if(etapa)somarNaEtapa(etapa,r.length,c);
 const ids=[...new Set(r.filter(x=>!x.ok).map(x=>QID[x.q].t))].sort((a,b)=>T(b).s-T(a).s);
 $('#app').innerHTML=`<div class="grid"><div class="card stat"><span class="mu">Certas</span><b class="ok">${c}</b></div><div class="card stat"><span class="mu">Erradas</span><b class="no">${e}</b></div><div class="card stat"><span class="mu">Em branco</span><b>${b}</b></div><div class="card stat"><span class="mu">Nota líquida (${min} min)</span><b>${liquida}</b></div></div>${etapa?'<div class="card"><button class="pri" data-a="ir" data-v="estudo">▶ Voltar ao estudo</button></div>':''}
 <div class="card"><h3>O que mais errei, por reincidência na prova</h3>${ids.length?`<table><tr><th>Assunto</th><th>Incidência</th><th>Reforço no ciclo</th></tr>${ids.map(id=>`<tr><td>${esc(T(id).mat)} — ${esc(T(id).nome)}</td><td>${nivel(T(id))}${T(id).alta?', tendência':''}</td><td>${S.ref.filter(x=>x.t===id&&!x.f).map(x=>'Dia '+x.d).join(', ')||'não precisa (acerto de 70% ou mais)'}</td></tr>`).join('')}</table>`:'<p class="ok">Nenhum erro nesta sessão.</p>'}<p><button class="pri" data-a="ir" data-v="quest">Nova sessão</button></p></div>
 ${modo==='simulado'?r.map(x=>{const q=QID[x.q];return `<div class="card">${cab(q)}${comentarios(q,x.m)}</div>`}).join(''):''}`;
}

/* materiais próprios (IndexedDB) e leitura de Word */
const db=()=>new Promise((ok,no)=>{const r=indexedDB.open(K(PRF?'prf-materiais':'materiais-'+CONC),1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=async(m,fn)=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction('f',m),r=fn(t.objectStore('f'));t.oncomplete=()=>ok(r.result);t.onerror=()=>no(t.error)})};
async function listarMeus(){try{const k=await tx('readonly',s=>s.getAllKeys());if($('#meus'))$('#meus').innerHTML=k.map(n=>`<div class="row et"><span>${esc(n)}</span><button data-a="meu" data-v="${esc(n)}">Abrir</button><button data-a="del" data-v="${esc(n)}">Remover</button></div>`).join('')}catch(e){$('#meus').textContent='Este navegador não permite guardar arquivos aqui.'}}
async function textoDocx(blob){
 const u=new Uint8Array(await blob.arrayBuffer()),v=new DataView(u.buffer);let p=u.length-22;while(p>0&&v.getUint32(p,true)!==0x06054b50)p--;
 let o=v.getUint32(p+16,true);
 for(let i=0;i<v.getUint16(p+10,true);i++){const nl=v.getUint16(o+28,true),nome=new TextDecoder().decode(u.subarray(o+46,o+46+nl));
  if(nome==='word/document.xml'){const l=v.getUint32(o+42,true),ini=l+30+v.getUint16(l+26,true)+v.getUint16(l+28,true),dados=u.subarray(ini,ini+v.getUint32(o+20,true));
   const xml=await new Response(new Blob([dados]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
   return [...new DOMParser().parseFromString(xml,'text/xml').getElementsByTagName('w:p')].map(x=>[...x.getElementsByTagName('w:t')].map(t=>t.textContent).join('')).filter(Boolean).join('\n')}
  o+=46+nl+v.getUint16(o+30,true)+v.getUint16(o+32,true)}
 return 'Não encontrei texto neste arquivo.';
}
const leitor=h=>{$('#leitor').innerHTML=`<div class="card">${h}</div>`;$('#leitor').scrollIntoView()};

/* eventos */
const ACOES={
 ir:v=>{if(v==='quest')SESS=null;ir(v)},
 treinar:v=>iniciar('treino',{top:v,qtd:20}),
 resumo:v=>{TELAS._m=v;ir('resumos')},
 refok:v=>{S.ref[v].f=1;save();ir(aba)},
 iniciar:v=>iniciar(v),resp:responder,prox:()=>{SESS.i++;mostrarQ()},
 encerrar:()=>resultado(),
 vertexto:v=>{const q=QID[v],el=$('#pv-'+v);el.innerHTML=el.innerHTML?'':`<iframe src="materiais/prova-${q.ano}.pdf#page=${pagina(q)}"></iframe>`},
 print:()=>print(),
 abrirTudo:()=>{const d=[...document.querySelectorAll('.fc')],o=d.some(x=>!x.open);d.forEach(x=>x.open=o)},
 pdf:v=>leitor(`<p><a href="${v}" target="_blank">Abrir em nova aba</a></p><iframe src="${v}"></iframe>`),
 texto:v=>leitor(`<h3>${esc(v)}</h3><pre>${esc(TEXTOS[v])}</pre>`),
 meu:async v=>{const f=await tx('readonly',s=>s.get(v));if(/\.pdf$/i.test(v))leitor(`<iframe src="${URL.createObjectURL(new Blob([f],{type:'application/pdf'}))}"></iframe>`);else leitor(`<h3>${esc(v)}</h3><pre>${esc(/\.docx$/i.test(v)?await textoDocx(f):await f.text())}</pre>`)},
 del:async v=>{if(confirm('Remover '+v+' da página?')){await tx('readwrite',s=>s.delete(v));listarMeus()}},
 exportar:()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='backup-estudo-'+CONC+'.json';a.click()}
};
const MUDOU={
 feito:(v,el)=>{const s=S.et[v]??={};s.f=el.checked;s.d=el.checked?hoje():'';save();ir(aba)},
 nq:(v,el)=>{(S.et[v]??={}).q=el.value===''?undefined:+el.value;S.et[v].d||=hoje();save()},
 na:(v,el)=>{(S.et[v]??={}).a=el.value===''?undefined:+el.value;save();ir(aba)},
 prova:(v,el)=>{S.prova=el.value;save();ir(aba)},
 tipo:(v,el)=>{TELAS._tipo=el.value;TELAS._dia=0;ir('crono')},
 dia:(v,el)=>{TELAS._dia=+el.value;ir('crono')},
 rmat:(v,el)=>{TELAS._m=el.value;ir('resumos')},
 nota:(v,el)=>{S.notas[v]=el.value;save()},
 upload:async(v,el)=>{for(const f of el.files)await tx('readwrite',s=>s.put(f,f.name));listarMeus()},
 importar:async(v,el)=>{try{const d=JSON.parse(await el.files[0].text());if(!d.et||!d.hist)throw 0;if(confirm('Substituir o progresso atual pelo do backup?')){S=d;save();ir('hoje')}}catch(e){alert('Arquivo de backup inválido.')}}
};
/* TELAS usa "this" para lembrar filtros */
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)ACOES[b.dataset.a](b.dataset.v,b)});
document.addEventListener('change',e=>{const c=e.target.dataset.c;if(c)MUDOU[c](e.target.dataset.v,e.target)});
