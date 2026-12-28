/* Sincronização com a conta: junta o que está neste aparelho com o que está na nuvem. */
(()=>{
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
window.aoSalvar=()=>{carimbar();gravaS();if(NUVEM.logado){clearTimeout(timer);timer=setTimeout(sincronizar,30000)}};

const lerArquivo=NUVEM.ler;
const gravarArquivo=async(nome,texto,versao)=>{if(!await NUVEM.gravar(nome,texto,versao))denovo=true};
const ordenado=o=>Object.fromEntries(Object.keys(o).sort().map(k=>[k,o[k]]));

async function sincronizar(){
 if(!NUVEM.logado)return;
 if(ocupado){denovo=true;return}
 ocupado=true;
 try{
  /* concursos cadastrados (edital e questões) */
  const arqC=await lerArquivo('concursos.json'),remotos=arqC.texto?JSON.parse(arqC.texto):{};
  let novos=false;for(const[id,d]of Object.entries(remotos))if(!LISTA[id]){LISTA[id]=d;novos=true}
  if(novos){localStorage.setItem(K('prf-concursos'),JSON.stringify(LISTA));if(DEF?.vazio){ocupado=false;return location.reload()}window.montarSeletor?.()}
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
   /* simulados, redações e TAF: vale o registro mais novo de cada um */
   for(const x of r.reg||[]){const i=(S.reg??=[]).findIndex(y=>y.id===x.id);if(i<0){S.reg.push(x);mudou=true}else if(x.u>S.reg[i].u){S.reg[i]=x;mudou=true}}
  }
  S.hist.sort((a,b)=>a.t-b.t||a.uid.localeCompare(b.uid));
  antes=foto();gravaS();
  const texto=JSON.stringify({hist:S.hist,et:ordenado(S.et),notas:ordenado(S.notas),notaT:ordenado(S.notaT),ref:S.ref,prova:S.prova,cfgT:S.cfgT,reg:[...(S.reg||[])].sort((a,b)=>a.id.localeCompare(b.id))});
  if(texto!==arq.texto)await gravarArquivo(nome,texto,arq.sha);
  msg='Sincronizado em '+new Date().toLocaleString('pt-BR');
  /* não redesenha no meio de uma sessão de questões */
  if(mudou&&!SESS&&aba!=='sync'&&document.activeElement===document.body)ir(aba);
 }catch(err){msg='Não sincronizou: '+err.message+' (o progresso continua salvo neste navegador)'}
 ocupado=false;
 if(aba==='sync')ir('sync');
 if(denovo){denovo=false;setTimeout(sincronizar,1500)}
}

ABAS.sync='Minha conta';
TELAS.sync=()=>{$('#app').innerHTML=`<div class="card"><h2>Minha conta</h2><p><b>${esc(PERFIL.nome)}</b> · ${esc(NUVEM.email)}</p>
<p class="row"><button class="pri" data-a="sincAgora">Sincronizar agora</button><button data-a="contaNome">Mudar nome</button><button data-a="contaSair">Sair</button></p><p>${esc(msg)}</p></div>
<div class="card"><h3>Trocar minha senha</h3><p class="row"><input id="novaSenha" type="password" minlength="8" placeholder="nova senha (8 ou mais)" autocomplete="new-password"><button data-a="contaSenha">Trocar</button></p></div>
<div class="card mu">Seu histórico, concursos, simulados e apostilas importadas acompanham a conta em qualquer aparelho. Os PDFs anexados na aba Materiais ficam só no aparelho.</div>`};
ACOES.sincAgora=sincronizar;
ACOES.contaSair=async()=>{await sincronizar();NUVEM.sair()};
ACOES.contaNome=async()=>{const n=prompt('Seu nome',PERFIL.nome)?.trim();if(!n)return;try{await NUVEM.renomear(n.slice(0,30));location.reload()}catch(e){alert('Não consegui mudar: '+e.message)}};
ACOES.contaSenha=async()=>{const s=$('#novaSenha').value;if(s.length<8)return alert('Use ao menos 8 caracteres.');try{await NUVEM.trocarSenha(s);$('#novaSenha').value='';alert('Senha trocada.')}catch(e){alert('Não consegui trocar: '+e.message)}};
document.addEventListener('visibilitychange',()=>{if(NUVEM.logado&&document.hidden){clearTimeout(timer);sincronizar()}});
sincronizar();
})();
