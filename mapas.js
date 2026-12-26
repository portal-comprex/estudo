/* Desenha os mapas de revisão no topo da aba Resumos (só no conteúdo da PRF). */
(()=>{
if(!PRF||!window.MAPAS)return;
const fmt=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b class="m-c">$1</b>').replace(/\[\[(.+?)\]\]/g,'<b class="m-e">$1</b>').replace(/\{\{(.+?)\}\}/g,'<b class="m-p">$1</b>');
const no=n=>typeof n==='string'?`<li>${fmt(n)}</li>`:`<li><details open class="ramo"><summary>${fmt(n[0])}</summary><ul>${n[1].map(no).join('')}</ul></details></li>`;
const tabela=t=>t?`<div class="scroll"><table class="m-tab"><tr>${t.cab.map(c=>`<th>${fmt(c)}</th>`).join('')}</tr>${t.linhas.map(l=>`<tr>${l.map(c=>`<td>${fmt(c)}</td>`).join('')}</tr>`).join('')}</table></div>`:'';
/* questões oficiais de 2019 e 2021 dos assuntos do tema */
const cobradas=ids=>QS.filter(q=>q.ano&&ids.includes(q.t)&&q.g!=='X');
const item=([a,c,p])=>`<div class="m-item"><p>${esc(a)}</p><button data-a="mapaResp" data-v="C">Certo</button> <button data-a="mapaResp" data-v="E">Errado</button><p class="m-resp" hidden data-g="${c?'C':'E'}"><b></b> ${esc(p)}</p></div>`;
const extra=x=>{if(!x)return'';const[ids,ex,mem,qs]=x,n=cobradas(ids).length;return `<div class="m-extra"><h4>🚓 Exemplo prático</h4><p>${fmt(ex)}</p><h4>🧠 Para memorizar</h4><p>${fmt(mem)}</p><h4>✍ Fixação (questões inéditas)</h4>${qs.map(item).join('')}
 ${n?`<button class="pri" data-a="mapaProva" data-v="${ids.join(',')}">📋 Resolver ${n} questões já cobradas deste assunto (2019 e 2021)</button>`:'<p class="mu">Sem item de 2019 ou 2021 ligado diretamente a este tema.</p>'}</div>`};
const tema=(x,i,mat)=>`<details class="m-tema"><summary>${esc(x.t)} <span class="tag ${x.freq==='alta'?'no':''}">cobrança ${x.freq}</span></summary>
 ${x.tend?`<p class="m-tend">📈 ${fmt(x.tend)}</p>`:''}<ul class="mapa">${x.nos.map(no).join('')}</ul>${tabela(x.tabela)}
 <div class="m-peg"><h4>⚠ Pegadinhas no estilo Cebraspe</h4>${x.pegadinhas.map(([a,c,p])=>`<div class="m-item"><p>${esc(a)}</p><button data-a="mapaResp" data-v="C">Certo</button> <button data-a="mapaResp" data-v="E">Errado</button><p class="m-resp" hidden data-g="${c?'C':'E'}"><b></b> ${esc(p)}</p></div>`).join('')}</div>${extra(window.EXTRAS?.[mat]?.[i])}</details>`;
const base=TELAS.resumos;
TELAS.resumos=()=>{
 base.call(TELAS);
 const f=TELAS._m||'',l=MAPAS.filter(m=>!f||m.mat===f);
 /* com todas as disciplinas, um índice leva direto a cada uma */
 const indice=f?'':`<div class="card"><h3>Revisões por disciplina</h3><div class="chips">${MAPAS.map((m,i)=>`<button class="chip" data-a="mapaIr" data-v="${i}">${esc(m.mat)}</button>`).join('')}</div></div>`;
 $('#app').insertAdjacentHTML('afterbegin',indice+l.map(m=>`<div class="card" id="mapa-${MAPAS.indexOf(m)}" style="scroll-margin-top:80px"><div class="row" style="justify-content:space-between"><h2>${esc(m.titulo||'Revisão: Direito '+m.mat)}</h2><span class="row"><button class="chip" data-a="mapaTreino">🙈 Esconder destaques</button><button class="chip" data-a="mapaTudo">Abrir tudo</button></span></div>
 <p class="mu">${fmt(m.base)} Questões das pegadinhas são inéditas, escritas para treino.</p><p class="mu"><b class="m-c">azul</b> conceito · <b class="m-e">vermelho</b> exceção ou pegadinha · <b class="m-p">verde</b> prazo ou número</p>${m.temas.map((x,i)=>tema(x,i,m.mat)).join('')}</div>`).join(''));
};
Object.assign(ACOES,{
 mapaProva:v=>{SESS={l:cobradas(v.split(',')),i:0,modo:'treino',r:[],ini:Date.now()};ir('quest')},
 mapaIr:i=>document.getElementById('mapa-'+i)?.scrollIntoView({behavior:'smooth'}),
 mapaResp:(v,b)=>{const r=b.parentElement.querySelector('.m-resp'),ok=r.dataset.g===v;r.hidden=false;r.className='m-resp '+(ok?'ok':'no');r.querySelector('b').textContent=(ok?'Acertou. ':'Errou. ')+(r.dataset.g==='C'?'CERTO:':'ERRADO:')},
 mapaTreino:(v,b)=>{const on=document.body.classList.toggle('escondido');b.classList.toggle('on',on);b.textContent=on?'👀 Mostrar destaques':'🙈 Esconder destaques';document.querySelectorAll('.visto').forEach(e=>e.classList.remove('visto'))},
 mapaTudo:()=>{const d=[...document.querySelectorAll('.m-tema')],abrir=d.some(x=>!x.open);d.forEach(x=>x.open=abrir)}
});
/* no modo escondido, um toque revela o trecho */
document.addEventListener('click',e=>{const b=e.target.closest('.m-c,.m-e,.m-p');if(b&&document.body.classList.contains('escondido')){b.classList.add('visto');e.preventDefault()}});
})();
