/* Modo reta final: ligado quando o edital sai. O estudo passa a ser só por questões e redação.
   O estado fica em S.reg (id 'reta'), por isso acompanha a conta em qualquer aparelho. */
(()=>{
const cfg=()=>(S.reg||[]).find(r=>r.id==='reta')||{};
const ligado=()=>!!cfg().on;
const materias=()=>[...new Set(Object.values(TOPICOS).map(a=>a[0]))];
window.retaMaterias=()=>ligado()&&cfg().mats?.length?cfg().mats:null;
const grava=d=>{S.reg??=[];const i=S.reg.findIndex(r=>r.id==='reta'),r={...cfg(),...d,id:'reta',tipo:'reta',u:Date.now()};if(i<0)S.reg.push(r);else S.reg[i]=r;save()};
const dias=()=>S.prova?Math.ceil((new Date(S.prova+'T00:00')-new Date())/864e5):null;
const naSemana=tipo=>(S.reg||[]).filter(r=>r.tipo===tipo&&!r.x&&r.u>Date.now()-7*864e5).length;
const feitasHoje=()=>S.hist.filter(x=>x.d===hoje()).length;

/* bloco do dia: erros pendentes, depois temas em que mais erra, depois o que mais cai */
function bloco(n){
 const u={};for(const x of S.hist)u[x.q]=x;
 const mats=window.retaMaterias(),serve=q=>q.g!=='X'&&(!mats||mats.includes(TOPICOS[q.t][0]));
 const sorte=l=>l.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 const todas=QS.filter(serve);
 const erros=sorte(todas.filter(q=>u[q.id]&&!u[q.id].ok&&u[q.id].d!==hoje())).slice(0,Math.round(n*.35));
 const fracos=new Set(prioridade().slice(0,8).map(t=>t.id));
 const novas=todas.filter(q=>!u[q.id]);
 const fraco=sorte(novas.filter(q=>fracos.has(q.t))).slice(0,Math.round(n*.3));
 const usados=new Set([...erros,...fraco]);
 /* o que mais cai primeiro, com um sorteio para variar os assuntos */
 const cai=novas.filter(q=>!usados.has(q)).map(q=>[T(q.t).s+Math.random()*10,q]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]).slice(0,n-usados.size);
 let l=[...erros,...fraco,...cai];
 if(l.length<n){const ja=new Set(l);l=l.concat(sorte(todas.filter(q=>!ja.has(q)&&u[q.id]?.d!==hoje())).slice(0,n-l.length))}
 return sorte(l).map(q=>q.id);
}

function barra(tit,feito,meta,extra){
 return `<div class="et"><div class="row" style="justify-content:space-between"><b>${tit}</b><span class="${feito>=meta?'ok':'mu'}">${feito} de ${meta}</span></div><div class="bar"><i style="width:${Math.min(100,100*feito/meta)}%"></i></div>${extra||''}</div>`;
}
const escolha=sel=>materias().map(m=>`<label class="tag"><input type="checkbox" class="rtMat" value="${esc(m)}" ${!sel||sel.includes(m)?'checked':''}> ${esc(m)}</label>`).join(' ');

TELAS.reta=()=>{
 const c=cfg(),n=dias();
 if(!ligado()){
  $('#app').innerHTML=`<div class="card"><h2>Modo reta final</h2><p>Ligue quando o edital do seu concurso sair. O menu passa a mostrar só o que é <b>questões e redação</b>, e a página monta um bloco de questões por dia.</p>
  <p class="mu">Cronograma, resumos e materiais ficam escondidos, não apagados. Você pode desligar quando quiser.</p>
  <p><label>Data da prova <input type="date" id="rtData" value="${esc(S.prova)}"></label></p>
  <p><label>Questões por dia <input type="number" id="rtMeta" min="10" max="300" step="10" value="${c.meta||60}"></label></p>
  <p><b>Matérias que estão no edital</b> <span class="mu">(desmarque as que saíram)</span></p><p class="row">${escolha(c.mats)}</p>
  <p><button class="pri grande" data-a="rtLigar">🎯 O edital saiu: ativar reta final</button></p>
  <p class="mu">Se o edital trouxer assunto novo, cadastre as questões dele na aba Importar ou crie o concurso na aba Concursos antes de ligar.</p></div>`;
  return;
 }
 const meta=c.meta||60;
 $('#app').innerHTML=`<div class="grid"><div class="card stat"><span class="mu">Faltam</span><b>${n==null?'—':Math.max(0,n)}</b><span class="mu">${n==null?'defina a data abaixo':'dias para a prova'}</span></div>
 <div class="card stat"><span class="mu">Hoje</span><b>${feitasHoje()}</b><span class="mu">questões respondidas</span></div></div>
 ${n!=null&&n<=7?'<div class="card al r">Última semana: priorize o caderno de erros e as pegadinhas, e durma bem. Evite começar assunto novo.</div>':''}
 <div class="card"><h2>Metas</h2>${barra('Questões de hoje',feitasHoje(),meta)}${TELAS.redacao?barra('Redações nos últimos 7 dias',naSemana('red'),2):''}${TELAS.simulado?barra('Simulados nos últimos 7 dias',naSemana('sim'),1):''}
 <p><button class="pri grande" data-a="rtBloco">▶ Fazer o bloco de hoje</button></p>
 <p class="row">${TELAS.redacao?'<button data-a="ir" data-v="redacao">Escrever redação</button>':''}${TELAS.simulado?'<button data-a="ir" data-v="simulado">Fazer simulado</button>':''}${TELAS.revisao?'<button data-a="ir" data-v="revisao">Revisão do dia</button>':''}<button data-a="ir" data-v="erros">Caderno de erros</button></p>
 <p class="mu">O bloco mistura seus erros de dias anteriores, os temas em que você mais erra e os que mais caem.</p></div>
 <div class="card"><details><summary>Ajustar reta final</summary>
 <p><label>Data da prova <input type="date" id="rtData" value="${esc(S.prova)}"></label></p><p><label>Questões por dia <input type="number" id="rtMeta" min="10" max="300" step="10" value="${meta}"></label></p>
 <p class="row">${escolha(c.mats)}</p><p class="row"><button class="pri" data-a="rtLigar">Salvar ajustes</button><button data-a="rtDesligar">Voltar ao estudo normal</button></p></details></div>`;
};
Object.assign(ACOES,{
 rtLigar:()=>{
  const data=$('#rtData').value,mats=[...document.querySelectorAll('.rtMat:checked')].map(x=>x.value),meta=Math.max(10,Math.min(300,+$('#rtMeta').value||60));
  if(!data)return alert('Informe a data da prova.');
  if(!mats.length)return alert('Marque pelo menos uma matéria.');
  S.prova=data;delete S.ativo;grava({on:true,meta,mats:mats.length===materias().length?null:mats});ir('reta');
 },
 rtDesligar:()=>{if(confirm('Voltar ao estudo normal, com cronograma e resumos?')){grava({on:false});ir('hoje')}},
 rtBloco:()=>{const falta=(cfg().meta||60)-feitasHoje(),l=bloco(falta>0?falta:20);if(!l.length)return alert('Não há questões novas para hoje.');abrirBloco(l,falta>0?'Bloco de hoje':'Bloco extra')}
});

ABAS.reta='Reta final';
const hojeAntes=TELAS.hoje;
TELAS.hoje=function(){if(ligado())return ir('reta');hojeAntes.call(TELAS)};

/* menu e largura da aba Questões */
const icone="url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M5 2h2v2h13l-3 5 3 5H7v8H5z'/%3E%3C/svg%3E\")";
const esconder=['estudo','hoje','crono','resumos','mat','noticias','concursos','taf'].map(k=>`body.reta nav [data-v=${k}]`).join(',');
const estilo=document.createElement('style');
estilo.textContent=`nav [data-v=reta]{--i:${icone}}body.reta nav [data-v=reta]{order:-2;color:var(--ac);font-weight:600}${esconder}{display:none}
body[data-tela=quest] #app{max-width:1320px}body[data-tela=quest] #app::before{display:none}
.qc-filtros select{flex:1 1 170px}.qc-filtros label select{flex:none}
.qc-placar{display:flex;flex-wrap:wrap;gap:18px;padding:11px 18px}
.qc-topo{display:flex;flex-wrap:wrap;align-items:center;gap:10px}.qc-topo b{background:#1f3864;color:#fff;border-radius:6px;padding:1px 10px}
.qc .q{white-space:pre-line}
.qc-ops{display:flex;flex-direction:column;gap:6px;margin:10px 0 12px}
.qc-ops label{display:flex;gap:10px;align-items:flex-start;border:1px solid var(--bd);border-radius:9px;padding:9px 12px;cursor:pointer}
.qc-ops label:hover{background:var(--hover)}.qc-ops label:has(:checked){border-color:var(--pri2);background:var(--hover)}
.qc-pag{justify-content:center;margin-bottom:14px}button:disabled{opacity:.45;cursor:default}
.rtMat{vertical-align:middle}`;
document.head.appendChild(estilo);
const marcar=()=>document.body.classList.toggle('reta',ligado());
new MutationObserver(marcar).observe(document.getElementById('nav'),{childList:true});
marcar();
})();
