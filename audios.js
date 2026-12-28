/* Meus áudios: podcasts gravados (ex.: Gemini Notebook), guardados na área privada de cada conta. */
(()=>{
if(!window.NUVEM?.logado||!window.MAPAS||!PRF)return;
const LIMITE=50*1024*1024,GUARDA=K('audios');
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const exibir=n=>n.replace(/\.[^.]+$/,'').replace(/-+/g,' ');
let mat=0,lista=null,aviso='',tocando='',posicoes={};
try{const g=JSON.parse(localStorage.getItem(GUARDA)||'{}');if(MAPAS[g.mat])mat=g.mat;posicoes=g.pos||{}}catch(e){}
const guarda=()=>{try{localStorage.setItem(GUARDA,JSON.stringify({mat,pos:posicoes}))}catch(e){}};
const pasta=()=>`${NUVEM.uid}/${slug(MAPAS[mat].mat)}`;
const caminho=nome=>`${pasta()}/${nome}`;
async function api(rota,op){
 const r=await NUVEM.storage(rota,op);
 if(!r.ok){const j=await r.json().catch(()=>({}));throw new Error(j.message||j.error||'o servidor respondeu '+r.status)}
 return r.json();
}
const json=corpo=>({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(corpo)});

/* o tocador fica fora da tela principal para continuar tocando ao trocar de aba */
const barra=document.createElement('div');barra.id='tocador';barra.hidden=true;
barra.style.cssText='position:fixed;left:8px;right:8px;bottom:8px;z-index:30;background:#1f3660;color:#fff;border-radius:12px;padding:8px 12px;box-shadow:0 6px 20px rgba(0,0,0,.3);max-width:640px;margin:0 auto';
barra.innerHTML='<div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b></b><button type="button" data-a="audFechar" aria-label="Fechar tocador">✕</button></div><audio controls style="width:100%;margin-top:6px"></audio>';
document.body.appendChild(barra);
const som=barra.querySelector('audio');
som.addEventListener('timeupdate',()=>{if(tocando&&som.currentTime>5){posicoes[tocando]=Math.floor(som.currentTime)}});
som.addEventListener('pause',guarda);
som.addEventListener('ended',()=>{delete posicoes[tocando];guarda()});
addEventListener('pagehide',guarda);
for(const[acao,passo]of[['seekbackward',-15],['seekforward',30]])try{navigator.mediaSession.setActionHandler(acao,()=>{som.currentTime+=passo})}catch(e){}

async function carrega(){
 const de=mat;lista=null;pinta();
 try{
  const l=await api('object/list/audios',json({prefix:pasta(),limit:100,sortBy:{column:'name',order:'asc'}}));
  if(de!==mat)return;
  lista=l.filter(x=>x.id);
 }catch(e){if(de!==mat)return;lista=[];aviso='Não consegui ver os áudios: '+e.message}
 pinta();
}
function cartao(){
 const linhas=lista===null?'<p class="mu">Carregando…</p>':lista.length?lista.map(x=>`<div class="et row" style="justify-content:space-between"><span><b>${esc(exibir(x.name))}</b> <span class="mu">${(x.metadata?.size/1048576||0).toFixed(1)} MB</span></span><span class="row"><button class="pri" data-a="audTocar" data-v="${esc(x.name)}">▶ Ouvir</button><button data-a="audApagar" data-v="${esc(x.name)}">Apagar</button></span></div>`).join(''):'<p class="mu">Nenhum áudio nesta disciplina ainda.</p>';
 return `<div class="card" id="audios"><h2>🎙 Meus áudios</h2>
 <p class="mu">Podcasts gravados, como os do Gemini Notebook. Ficam na sua conta: anexe no notebook e ouça no celular.</p>
 <div class="row"><select data-c="audMat" aria-label="Disciplina dos áudios">${MAPAS.map((x,i)=>`<option value="${i}" ${i===mat?'selected':''}>${esc(x.mat)}</option>`).join('')}</select>
 <button data-a="audTexto">⬇ Baixar texto para o Gemini Notebook</button></div>
 <p><label>Anexar áudio (até 50 MB) <input type="file" accept="audio/*,.m4a,.mp3,.wav,.mp4" data-c="audArquivo"></label></p>
 ${aviso?`<p class="no">${esc(aviso)}</p>`:''}${linhas}</div>`;
}
function pinta(){const c=document.getElementById('audios');if(c)c.outerHTML=cartao()}

/* texto da disciplina, para servir de fonte no Gemini Notebook */
const limpa=s=>String(s??'').replace(/\*\*|\[\[|\]\]|\{\{|\}\}/g,'');
const no=(n,r)=>typeof n==='string'?`${r}- ${limpa(n)}\n`:`${r}- ${limpa(n[0])}\n`+n[1].map(x=>no(x,r+'  ')).join('');
function texto(m){
 const x=MAPAS[m];
 let t=`${x.titulo||'Revisão: Direito '+x.mat}\n\nInstrução: revisão para concurso da PRF, banca Cebraspe (certo ou errado). Destaque prazos, exceções e pegadinhas e não acrescente regras que não estejam neste texto.\n\n${limpa(x.base)}\n`;
 x.temas.forEach((tm,i)=>{
  const e=window.EXTRAS?.[x.mat]?.[i];
  t+=`\n## ${tm.t} (cobrança ${tm.freq})\n${tm.tend?limpa(tm.tend)+'\n':''}${tm.nos.map(n=>no(n,'')).join('')}`;
  if(tm.tabela)t+='\n'+[tm.tabela.cab,...tm.tabela.linhas].map(l=>l.map(limpa).join(' | ')).join('\n')+'\n';
  if(e)t+=`\nExemplo: ${limpa(e[1])}\nPara memorizar: ${limpa(e[2])}\n`;
  t+='\nCerto ou errado:\n'+[...tm.pegadinhas,...(e?.[3]||[])].map(([a,c,p])=>`- ${limpa(a)} Resposta: ${c?'CERTO':'ERRADO'}. ${limpa(p)}`).join('\n')+'\n';
 });
 return t;
}

const base=TELAS.resumos;
TELAS.resumos=()=>{base.call(TELAS);$('#app').insertAdjacentHTML('afterbegin',cartao());if(lista===null)carrega()};
Object.assign(MUDOU,{
 audMat:(v,el)=>{mat=+el.value;aviso='';guarda();carrega()},
 audArquivo:async(v,el)=>{
  const f=el.files[0];if(!f)return;
  if(f.size>LIMITE){aviso=`O arquivo tem ${(f.size/1048576).toFixed(0)} MB e o limite é 50 MB. Gere um áudio mais curto ou divida por temas.`;return pinta()}
  const ext=(f.name.match(/\.[A-Za-z0-9]{2,4}$/)||['.m4a'])[0].toLowerCase(),nome=(slug(f.name.replace(/\.[^.]+$/,''))||'audio').slice(0,80)+ext;
  const tipo=f.type||({'.mp3':'audio/mpeg','.wav':'audio/wav','.mp4':'video/mp4'})[ext]||'audio/mp4';
  aviso='Enviando… não feche a página.';pinta();
  try{await api('object/audios/'+caminho(nome),{method:'POST',headers:{'Content-Type':tipo,'x-upsert':'true'},body:f});aviso='';await carrega()}
  catch(e){aviso='Não consegui enviar: '+e.message;pinta()}
 }
});
Object.assign(ACOES,{
 audTocar:async nome=>{
  try{
   aviso='';pinta();
   const chave=caminho(nome),j=await api('object/sign/audios/'+chave,json({expiresIn:21600}));
   tocando=chave;som.src=NUVEM.urlStorage+j.signedURL;barra.hidden=false;barra.querySelector('b').textContent=MAPAS[mat].mat+': '+exibir(nome);
   const onde=posicoes[chave];if(onde)som.addEventListener('loadedmetadata',()=>{som.currentTime=onde},{once:true});
   if(navigator.mediaSession)navigator.mediaSession.metadata=new MediaMetadata({title:exibir(nome),artist:MAPAS[mat].mat,album:'Estudos Concursos'});
   window.speechSynthesis?.cancel();await som.play();
  }catch(e){aviso='Não consegui tocar: '+e.message;pinta()}
 },
 audApagar:async nome=>{
  if(!confirm(`Apagar o áudio "${exibir(nome)}" da sua conta? Não dá para desfazer.`))return;
  try{await api('object/audios/'+caminho(nome),{method:'DELETE'});delete posicoes[caminho(nome)];guarda();if(tocando===caminho(nome)){som.pause();barra.hidden=true}await carrega()}
  catch(e){aviso='Não consegui apagar: '+e.message;pinta()}
 },
 audFechar:()=>{som.pause();barra.hidden=true},
 audTexto:()=>{
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+texto(mat)],{type:'text/plain;charset=utf-8'}));
  a.download=`resumo-${slug(MAPAS[mat].mat)}.txt`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
 }
});
window.AUDIOS={texto};
})();
