/* Aba Questões em lista: várias questões por página, no estilo dos bancos de questões. */
(()=>{
const F={ano:'',mat:'',top:'',sit:'',por:10};
let L=null; /* {ids,pg,r:{id:resposta dada nesta lista},tit} */

const ultimas=()=>{const u={};for(const x of S.hist)u[x.q]=x;return u};
const doEdital=q=>{const m=window.retaMaterias?.();return !m||m.includes(TOPICOS[q.t][0])};
const embaralha=l=>l.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);

function filtrar(){
 const u=ultimas();
 const l=QS.filter(q=>q.g!=='X'&&doEdital(q)&&(!F.ano||q.orig===F.ano||q.ano==F.ano)&&(!F.mat||TOPICOS[q.t][0]===F.mat)&&(!F.top||q.t===F.top)&&(F.sit!=='novas'||!u[q.id])&&(F.sit!=='erradas'||u[q.id]?.ok===false));
 return embaralha(l).sort((a,b)=>(a.id in u)-(b.id in u)).map(q=>q.id);
}
/* usada pelo modo reta final para entregar um bloco já pronto */
window.abrirBloco=(ids,tit)=>{Object.assign(F,{ano:'',mat:'',top:'',sit:''});L={ids,pg:0,r:{},tit};SESS=null;ir('quest')};

function cartao(id,n){
 const q=QID[id],m=L.r[id],ant=!m&&ultimas()[id];
 return `<article class="card qc" id="qc-${id}"><div class="qc-topo"><b>${n}</b><span class="mu">${q.imp?esc(q.fonte):PRF?`PRF ${q.ano} · item ${q.n}`:`Questão ${q.n}`}</span>${ant?`<span class="tag ${ant.ok?'ok':'no'}">já respondida: ${ant.ok?'acertou':'errou'}</span>`:''}</div>
 <div class="mu">${esc(T(q.t).mat)} › ${esc(T(q.t).nome)} · incidência ${nivel(T(q.t))}</div>
 ${q.ctx?`<p class="mu">${esc(q.ctx)}</p>`:''}<div class="q">${esc(q.txt)}</div>
 ${q.orig?`<p class="mu"><a href="${q.url}#page=${q.pg}" target="_blank" rel="noopener">Abrir a prova oficial (pág. ${q.pg})</a></p>`:PRF&&!q.imp?`<button data-a="vertexto" data-v="${q.id}">Ver texto/figura na prova (pág. ${pagina(q)})</button><div id="pv-${q.id}"></div>`:''}
 ${m?`<p class="qc-res ${m===q.g?'ok':'no'}"><b>${m===q.g?'✔ Você acertou.':'✖ Você errou.'}</b></p><details open><summary>Comentário</summary>${comentarios(q,m)}</details>
  <details><summary>Minha anotação</summary><textarea rows="2" data-c="nota" data-v="${q.id}" placeholder="por que errei, o que lembrar">${esc(S.notas[q.id])}</textarea></details>`
 :`<div class="qc-ops">${opcoes(q).map(a=>`<label><input type="radio" name="l-${id}" value="${a}"><span>${esc(rotulo(q,a))}</span></label>`).join('')}</div><button class="pri" data-a="lResp" data-v="${id}">Responder</button>`}</article>`;
}
function placar(){
 const r=Object.entries(L.r),c=r.filter(([id,m])=>m===QID[id].g).length;
 return `<span><b>${L.ids.length}</b> questões</span><span><b>${r.length}</b> respondidas</span><span class="ok"><b>${c}</b> certas</span><span class="no"><b>${r.length-c}</b> erradas</span>${r.length?`<span><b>${Math.round(100*c/r.length)}%</b></span>`:''}`;
}
const paginas=()=>Math.max(1,Math.ceil(L.ids.length/F.por));
const nav=()=>paginas()<2?'':`<div class="row qc-pag"><button data-a="lPag" data-v="-1" ${L.pg?'':'disabled'}>‹ Anterior</button><span class="mu">Página ${L.pg+1} de ${paginas()}</span><button class="pri" data-a="lPag" data-v="1" ${L.pg<paginas()-1?'':'disabled'}>Próxima ›</button></div>`;
const op=(v,t,at)=>`<option value="${esc(v)}" ${String(at)===String(v)?'selected':''}>${esc(t)}</option>`;

TELAS.quest=()=>{
 if(SESS)return mostrarQ();
 L??={ids:filtrar(),pg:0,r:{}};
 L.ids=L.ids.filter(id=>QID[id]);L.pg=Math.min(L.pg,paginas()-1);
 const mats=[...new Set(Object.values(TOPICOS).map(a=>a[0]))],tops=Object.keys(TOPICOS).filter(id=>!F.mat||TOPICOS[id][0]===F.mat),ini=L.pg*F.por;
 $('#app').innerHTML=`<div class="card"><div class="row qc-filtros">
 <select id="fAno" data-c="lf" aria-label="Prova" ${PRF?'':'hidden'}>${[['','Todas as provas'],['2019','PRF 2019'],['2021','PRF 2021'],['pf21','PF 2021 (Cebraspe)'],['pf18','PF 2018 (Cebraspe)']].map(([v,t])=>op(v,t,F.ano)).join('')}</select>
 <select id="fMat" data-c="lf" aria-label="Matéria">${op('','Todas as matérias',F.mat)}${mats.map(m=>op(m,m,F.mat)).join('')}</select>
 <select id="fTop" data-c="lf" aria-label="Assunto">${op('','Todos os assuntos',F.top)}${tops.map(id=>op(id,T(id).mat+' — '+T(id).nome,F.top)).join('')}</select>
 <select id="fSit" data-c="lf" aria-label="Situação">${[['','Todas'],['novas','Só não respondidas'],['erradas','Só as que errei']].map(([v,t])=>op(v,t,F.sit)).join('')}</select>
 <label class="mu">Por página <select data-c="lPor">${[5,10,20,30].map(n=>op(n,n,F.por)).join('')}</select></label></div>
 <details><summary>Outros modos: uma por vez ou simulado curto</summary><p class="row"><label class="mu">Quantidade <select id="fQtd"><option>10</option><option selected>20</option><option>60</option><option>120</option></select></label><button data-a="iniciar" data-v="treino">Treinar uma por vez</button><button data-a="iniciar" data-v="simulado">Simulado curto</button></p></details>
 <p class="mu">${QS.length?'Em certo/errado, cada erro anula um acerto na nota da banca. Itens anulados ficam de fora.':'Este concurso ainda não tem questões. Importe-as na aba Concursos.'}${window.retaMaterias?.()?' Mostrando só as matérias marcadas na reta final.':''}</p></div>
 <div class="card qc-placar" id="lPlacar">${placar()}</div>
 ${L.tit?`<div class="card al"><b>${esc(L.tit)}</b> <button data-a="lTodas">Voltar à lista completa</button></div>`:''}
 ${nav()}${L.ids.slice(ini,ini+F.por).map((id,i)=>cartao(id,ini+i+1)).join('')||'<div class="card">Nenhuma questão com esse filtro.</div>'}${nav()}`;
};

Object.assign(MUDOU,{
 lf:()=>{const m=$('#fMat').value;Object.assign(F,{ano:$('#fAno').value,mat:m,top:m===F.mat?$('#fTop').value:'',sit:$('#fSit').value});L=null;TELAS.quest()},
 lPor:(v,el)=>{F.por=+el.value;L.pg=0;TELAS.quest()}
});
Object.assign(ACOES,{
 lPag:v=>{L.pg=Math.max(0,Math.min(paginas()-1,L.pg+ +v));TELAS.quest();scrollTo(0,0)},
 lTodas:()=>{L=null;ir('quest')},
 lResp:id=>{
  const m=document.querySelector(`input[name="l-${id}"]:checked`)?.value;
  if(!m)return alert('Marque uma resposta antes.');
  if(L.r[id])return;
  L.r[id]=m;const r={q:id,m,ok:m===QID[id].g,d:hoje()};S.hist.push(r);save();reagendar([r]);
  const el=document.getElementById('qc-'+id),n=el.querySelector('.qc-topo b').textContent;
  el.outerHTML=cartao(id,n);$('#lPlacar').innerHTML=placar();
 }
});
})();
