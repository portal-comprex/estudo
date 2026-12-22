/* Notícias (federais e Sudeste). Lê o arquivo que o robô semanal grava no repositório. */
(()=>{
const URL_NOTICIAS='https://raw.githubusercontent.com/portal-comprex/estudo/main/dados/noticias.json';
const GRUPOS=['Federais','Espírito Santo','São Paulo','Rio de Janeiro','Minas Gerais'];
let dados=null,grupo=!PRF&&DEF.vazio?'Federais':'meu';
const br=d=>String(d).split('-').reverse().join('/');
const nomeConc=()=>PRF?'PRF':DEF.nome;
const chaveDe=nome=>Object.keys(dados?.concursos||{}).find(k=>k.toLowerCase()===String(nome).toLowerCase());
const miolo=limite=>{
 const nome=grupo==='meu'?nomeConc():grupo,chave=chaveDe(nome);
 const lista=(chave?dados.concursos[chave]:[]).filter(n=>String(n.link).startsWith('https://')).slice(0,limite);
 const busca='https://news.google.com/search?q='+encodeURIComponent('concurso '+nome)+'&hl=pt-BR&gl=BR&ceid=BR:pt-419';
 const chips=[...(!PRF&&DEF.vazio?[]:[['meu',nomeConc()]]),...GRUPOS.map(g=>[g,g])].map(([v,r])=>`<button class="chip ${v===grupo?'on':''}" data-a="notGrupo" data-v="${esc(v)}">${esc(r)}</button>`).join('');
 return `<h3>Notícias de concursos</h3><div class="chips">${chips}</div>${lista.map(n=>`<a class="noticia" href="${esc(n.link)}" target="_blank" rel="noopener noreferrer"><span>${esc(n.titulo)}</span><small>${esc(br(n.data))}${n.fonte?' · '+esc(n.fonte):''}</small></a>`).join('')||'<p class="mu">Sem manchetes guardadas aqui ainda.</p>'}
 <p class="mu">${dados?'Busca automática de '+esc(br(dados.atualizado))+'. ':''}Confirme edital e datas na banca ou no Diário Oficial. <a href="${busca}" target="_blank" rel="noopener noreferrer">Buscar agora</a></p>`};
const desenhar=()=>{const el=document.getElementById('noticias');if(el)el.innerHTML=miolo(+el.dataset.n)};
window.htmlNoticias=(n=5)=>`<div class="card" id="noticias" data-n="${n}">${miolo(n)}</div>`;
ABAS.noticias='Notícias';
TELAS.noticias=()=>{$('#app').innerHTML=htmlNoticias(8)};
ACOES.notGrupo=v=>{grupo=v;desenhar()};
fetch(URL_NOTICIAS,{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{if(j){dados=j;desenhar()}}).catch(()=>{});
})();
