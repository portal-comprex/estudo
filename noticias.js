/* Quadro de notícias da aba Hoje. Lê o arquivo que o robô semanal grava no repositório. */
(()=>{
const URL_NOTICIAS='https://raw.githubusercontent.com/portal-comprex/estudo/main/dados/noticias.json';
let dados=null;
const br=d=>String(d).split('-').reverse().join('/');
const miolo=()=>{
 const nome=PRF?'PRF':DEF.nome;
 const chave=Object.keys(dados?.concursos||{}).find(k=>k.toLowerCase()===String(nome).toLowerCase());
 const lista=(chave?dados.concursos[chave]:[]).filter(n=>String(n.link).startsWith('https://'));
 const busca='https://news.google.com/search?q='+encodeURIComponent('concurso '+nome)+'&hl=pt-BR&gl=BR&ceid=BR:pt-419';
 return `<h3>Notícias do concurso</h3>${lista.map(n=>`<div class="et"><a href="${esc(n.link)}" target="_blank" rel="noopener noreferrer">${esc(n.titulo)}</a><div class="mu">${esc(br(n.data))}${n.fonte?' · '+esc(n.fonte):''}</div></div>`).join('')||'<p class="mu">Sem manchetes guardadas para este concurso.</p>'}
 <p class="mu">${dados?'Busca automática de '+esc(br(dados.atualizado))+'. ':''}Confirme edital e datas na banca ou no Diário Oficial. <a href="${busca}" target="_blank" rel="noopener noreferrer">Buscar agora</a></p>`};
window.htmlNoticias=()=>`<div class="card" id="noticias">${miolo()}</div>`;
fetch(URL_NOTICIAS,{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{
 if(!j)return;dados=j;const el=document.getElementById('noticias');if(el)el.innerHTML=miolo();
}).catch(()=>{});
})();
