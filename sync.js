/* Sincronização pelo GitHub: o progresso vira um arquivo JSON num repositório PRIVADO seu.
   O token fica só neste navegador, nunca no repositório. */
(()=>{
const CK=K('prf-github-v1');
let C={};try{C=JSON.parse(localStorage.getItem(CK)||'{}')}catch(e){}
const gravaC=()=>localStorage.setItem(CK,JSON.stringify(C));
let msg='',timer=null,ocupado=false,denovo=false;

/* marca quando cada registro mudou, comparando com a última foto */
const semU=o=>JSON.stringify({...o,u:undefined});
const foto=()=>({et:Object.fromEntries(Object.entries(S.et).map(([k,v])=>[k,semU(v)])),notas:{...S.notas},cfg:JSON.stringify([S.ref,S.prova])});
function preparar(){
 S.notaT??={};S.cfgT??=(S.ref.length||S.prova)?Date.now():0;
 S.hist.forEach(x=>{x.uid??=crypto.randomUUID();x.t??=Date.now()});
 Object.values(S.et).forEach(v=>v.u??=Date.now());
 for(const k of Object.keys(S.notas))S.notaT[k]??=Date.now();
}
preparar();let antes=foto();
function carimbar(){
 const d=foto(),agora=Date.now();preparar();
 for(const k in d.et)if(d.et[k]!==antes.et[k])S.et[k].u=agora;
 for(const k in d.notas)if(d.notas[k]!==antes.notas[k])S.notaT[k]=agora;
 if(d.cfg!==antes.cfg)S.cfgT=agora;
 antes=d;
}
const gravaS=()=>localStorage.setItem(KEY,JSON.stringify(S));
gravaS();
window.aoSalvar=()=>{carimbar();gravaS();if(C.token){clearTimeout(timer);timer=setTimeout(sincronizar,30000)}};

const api=(caminho,op={})=>fetch(`https://api.github.com/repos/${C.dono}/${C.repo}${caminho}`,{...op,cache:'no-store',headers:{Authorization:'Bearer '+C.token,Accept:'application/vnd.github+json'}});
const falha=r=>new Error(r.status===401?'token inválido ou vencido':r.status===404?'repositório não encontrado ou token sem acesso a ele':r.status===403?'o token não tem permissão de escrita (Contents: Read and write)':'GitHub respondeu '+r.status);
const paraB64=t=>{let s='';for(const b of new TextEncoder().encode(t))s+=String.fromCharCode(b);return btoa(s)};
const deB64=b=>new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g,'')),c=>c.charCodeAt(0)));

async function conferirRepo(){
 const r=await api('');if(!r.ok)throw falha(r);
 if(!(await r.json()).private)throw new Error('este repositório é PÚBLICO. Use um repositório privado para o progresso');
}
async function lerArquivo(nome){
 const r=await api('/contents/'+nome);
 if(r.status===404)return{texto:'',sha:undefined};
 if(!r.ok)throw falha(r);
 const j=await r.json();let conteudo=j.content;
 if(!conteudo&&j.size){const b=await api('/git/blobs/'+j.sha);if(!b.ok)throw falha(b);conteudo=(await b.json()).content}
 return{texto:deB64(conteudo||''),sha:j.sha};
}
async function gravarArquivo(nome,texto,sha){
 const r=await api('/contents/'+nome,{method:'PUT',body:JSON.stringify({message:'Atualiza '+nome,content:paraB64(texto),sha})});
 if(r.status===409||r.status===422){denovo=true;return}  /* outro aparelho gravou antes: junta de novo */
 if(!r.ok)throw falha(r);
}
const ordenado=o=>Object.fromEntries(Object.keys(o).sort().map(k=>[k,o[k]]));

async function sincronizar(){
 if(!C.token)return;
 if(ocupado){denovo=true;return}
 ocupado=true;
 try{
  await conferirRepo();
  /* concursos cadastrados (edital e questões) */
  const arqC=await lerArquivo('concursos.json'),remotos=arqC.texto?JSON.parse(arqC.texto):{};
  let novos=false;for(const[id,d]of Object.entries(remotos))if(!LISTA[id]){LISTA[id]=d;novos=true}
  if(novos){localStorage.setItem(K('prf-concursos'),JSON.stringify(LISTA));window.montarSeletor?.()}
  const textoC=JSON.stringify(ordenado(LISTA));
  if(Object.keys(LISTA).length&&textoC!==arqC.texto)await gravarArquivo('concursos.json',textoC,arqC.sha);

  /* simulados e conteúdos importados: junta por id e respeita o que foi removido */
  const nomeI=`importados-${CONC}.json`,arqI=await lerArquivo(nomeI),ri=arqI.texto?JSON.parse(arqI.texto):{q:[],c:[],x:[]};
  const fora=new Set([...IMP.x,...ri.x]),junta=(a,b)=>{const m=new Map();for(const i of [...a,...b])if(!fora.has(i.id)&&(!m.has(i.id)||(i.u||0)>(m.get(i.id).u||0)))m.set(i.id,i);return[...m.values()].sort((x,y)=>x.id.localeCompare(y.id))};
  const local=JSON.stringify([IMP.q.map(i=>i.id).sort(),IMP.c.map(i=>i.id+i.u).sort()]);
  IMP.q=junta(IMP.q,ri.q);IMP.c=junta(IMP.c,ri.c);IMP.x=[...fora].sort();
  if(local!==JSON.stringify([IMP.q.map(i=>i.id).sort(),IMP.c.map(i=>i.id+i.u).sort()])){localStorage.setItem(K('ec-imp-'+CONC),JSON.stringify(IMP));if(IMP.q.some(q=>!QID[q.id])){sessionStorage.setItem('ec-ir','importar');ocupado=false;return location.reload()}}
  const textoI=JSON.stringify({q:IMP.q,c:IMP.c,x:IMP.x});
  if((IMP.q.length||IMP.c.length||IMP.x.length)&&textoI!==arqI.texto)await gravarArquivo(nomeI,textoI,arqI.sha);

  /* progresso do concurso aberto */
  const nome=`progresso-${CONC}.json`,arq=await lerArquivo(nome),r=arq.texto?JSON.parse(arq.texto):null;
  carimbar();let mudou=false;
  if(r){
   const tenho=new Set(S.hist.map(x=>x.uid));
   for(const x of r.hist)if(!tenho.has(x.uid)&&QID[x.q]&&QID[x.q].g!=='X'){S.hist.push({...x,ok:x.m===QID[x.q].g});mudou=true}
   for(const[k,v]of Object.entries(r.et))if(!S.et[k]||v.u>S.et[k].u){S.et[k]=v;mudou=true}
   for(const[k,v]of Object.entries(r.notas))if(r.notaT[k]>(S.notaT[k]||0)){S.notas[k]=v;S.notaT[k]=r.notaT[k];mudou=true}
   if(r.cfgT>S.cfgT){S.ref=r.ref;S.prova=r.prova;S.cfgT=r.cfgT;mudou=true}
  }
  S.hist.sort((a,b)=>a.t-b.t||a.uid.localeCompare(b.uid));
  antes=foto();gravaS();
  const texto=JSON.stringify({hist:S.hist,et:ordenado(S.et),notas:ordenado(S.notas),notaT:ordenado(S.notaT),ref:S.ref,prova:S.prova,cfgT:S.cfgT});
  if(texto!==arq.texto)await gravarArquivo(nome,texto,arq.sha);
  msg='Sincronizado em '+new Date().toLocaleString('pt-BR');
  /* não redesenha no meio de uma sessão de questões */
  if(mudou&&!SESS&&aba!=='sync'&&document.activeElement===document.body)ir(aba);
 }catch(err){msg='Não sincronizou: '+err.message+' (o progresso continua salvo neste navegador)'}
 ocupado=false;
 if(aba==='sync')ir('sync');
 if(denovo){denovo=false;setTimeout(sincronizar,1500)}
}

ABAS.sync='Sincronizar';
TELAS.sync=()=>{$('#app').innerHTML=`<div class="card"><h2>Sincronizar pelo GitHub</h2>${C.token?`<p>Conectado a <b>${esc(C.dono+'/'+C.repo)}</b></p><p class="row"><button class="pri" data-a="sincAgora">Sincronizar agora</button><button data-a="sincSair">Desconectar</button></p>`:`
<p class="mu">Informe um repositório <b>privado</b> seu e um token com acesso só a ele.</p>
<p class="row"><input id="gDono" placeholder="seu usuário do GitHub" value="${esc(C.dono)}"><input id="gRepo" placeholder="estudo-progresso" value="${esc(C.repo||'estudo-progresso')}"></p>
<p class="row"><input id="gToken" type="password" size="45" placeholder="token (github_pat_...)"><button class="pri" data-a="sincEntrar">Conectar</button></p>`}<p>${esc(msg)}</p></div>`};
ACOES.sincEntrar=async()=>{
 const dono=$('#gDono').value.trim(),repo=$('#gRepo').value.trim(),token=$('#gToken').value.trim();
 if(!/^[\w-]+$/.test(dono)||!/^[\w.-]+$/.test(repo)||!token){msg='Preencha usuário, repositório e token.';return ir('sync')}
 C={dono,repo,token};
 try{await conferirRepo();gravaC();await sincronizar()}catch(err){C={dono,repo};msg='Não conectou: '+err.message;ir('sync')}
};
ACOES.sincAgora=sincronizar;
ACOES.sincSair=()=>{C={dono:C.dono,repo:C.repo};gravaC();msg='';ir('sync')};
document.addEventListener('visibilitychange',()=>{if(C.token&&document.hidden){clearTimeout(timer);sincronizar()}});
sincronizar();
})();
