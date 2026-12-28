/* Login com e-mail e senha (Supabase). Cada conta tem os próprios dados; a regra está em nuvem.sql.
   A chave abaixo é a "publishable": feita para ficar na página. Quem protege os dados é a regra por usuário. */
(()=>{
const BASE='https://ufodcyeoujkfgsunwseg.supabase.co',CHAVE='sb_publishable_UT1liCBW88ZGngIFeRftCg_1PdiffB2';
const lerJSON=(k,v)=>{try{return JSON.parse(localStorage.getItem(k))??v}catch(e){return v}};
let sessao=lerJSON('ec-sessao',null);
const contas=lerJSON('ec-contas',{});
const guardar=()=>localStorage.setItem('ec-sessao',JSON.stringify(sessao));
const gravarContas=()=>localStorage.setItem('ec-contas',JSON.stringify(contas));
const sair=()=>{localStorage.removeItem('ec-sessao');location.reload()};

async function auth(caminho,corpo,opcoes={}){
 const r=await fetch(`${BASE}/auth/v1/${caminho}`,{method:opcoes.metodo||'POST',headers:{apikey:CHAVE,'Content-Type':'application/json',...(opcoes.token?{Authorization:'Bearer '+opcoes.token}:{})},body:JSON.stringify(corpo)});
 const j=await r.json().catch(()=>({}));
 if(!r.ok)throw Object.assign(new Error(j.error_description||j.msg||j.message||'erro '+r.status),{status:r.status});
 return j;
}
const nova=j=>({access:j.access_token,refresh:j.refresh_token,exp:Date.now()/1000+j.expires_in,uid:j.user.id,email:j.user.email});
async function token(){
 if(sessao.exp-60<Date.now()/1000){
  try{sessao=nova(await auth('token?grant_type=refresh_token',{refresh_token:sessao.refresh}));guardar()}
  catch(e){
   const outra=lerJSON('ec-sessao',null);
   if(outra&&outra.refresh!==sessao.refresh)sessao=outra;   /* outra aba já renovou */
   else{if(e.status===400||e.status===401)sair();throw e}
  }
 }
 return sessao.access;
}
async function rest(caminho,op={}){
 return fetch(`${BASE}/rest/v1/${caminho}`,{...op,cache:'no-store',headers:{apikey:CHAVE,Authorization:'Bearer '+await token(),'Content-Type':'application/json',...op.headers}});
}
const falha=r=>new Error('o servidor respondeu '+r.status);
async function ler(chave){
 const r=await rest(`estado?select=texto,versao&chave=eq.${encodeURIComponent(chave)}`);
 if(!r.ok)throw falha(r);
 const[l]=await r.json();return l?{texto:l.texto,sha:l.versao}:{texto:'',sha:undefined};
}
/* devolve false se outro aparelho gravou antes: quem chamou lê e junta de novo */
async function gravar(chave,texto,versao){
 const novo=versao===undefined;
 const r=await rest(novo?'estado':`estado?chave=eq.${encodeURIComponent(chave)}&versao=eq.${versao}`,
  {method:novo?'POST':'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify(novo?{chave,texto}:{texto,versao:versao+1})});
 if(r.status===409)return false;
 if(!r.ok)throw falha(r);
 return(await r.json()).length>0;
}

const conta=sessao&&contas[sessao.uid];
const atual=conta||{id:'fora',nome:'',prf:false};
window.PERFIL=atual;
window.K=k=>atual.id?`p-${atual.id}:${k}`:k;
/* arquivos (áudios): a regra por usuário está em audios.sql */
const storage=async(rota,op={})=>fetch(`${BASE}/storage/v1/${rota}`,{...op,headers:{apikey:CHAVE,Authorization:'Bearer '+await token(),...op.headers}});
window.NUVEM={email:conta?sessao.email:'',logado:!!conta,uid:conta?sessao.uid:'',rest,storage,urlStorage:BASE+'/storage/v1',ler,gravar,sair,
 trocarSenha:async senha=>auth('user',{password:senha},{metodo:'PUT',token:await token()}),
 renomear:async nome=>{atual.nome=nome;gravarContas();const l=await ler('perfil');await gravar('perfil',JSON.stringify({nome,prf:atual.prf}),l.sha)}};
if(conta)return;

/* ---------- tela de entrada ---------- */
const f=document.createElement('form');f.id='boasvindas';
const mostrar=h=>{f.innerHTML=`<div class="card"><h2>Estudos Concursos</h2>${h}<p id="bvErro" class="no"></p></div>`};
const erro=t=>{f.querySelector('#bvErro').textContent=t};
mostrar(`<p class="mu">Entre com o e-mail e a senha que foram cadastrados para você.</p>
<p><label>E-mail<br><input id="bvEmail" type="email" required autocomplete="username"></label></p>
<p><label>Senha<br><input id="bvSenha" type="password" required autocomplete="current-password"></label></p>
<p><button class="pri">Entrar</button></p>`);
document.body.appendChild(f);

/* liga a conta a um espaço neste aparelho */
function ligar(info,meu){
 contas[sessao.uid]={id:meu?'':sessao.uid.slice(0,8),nome:info.nome,prf:info.prf};
 guardar();gravarContas();location.reload();
}
let pendente=null;
f.addEventListener('submit',async e=>{
 e.preventDefault();const b=f.querySelector('button');b.disabled=true;erro('');
 try{
  if(!pendente){
   sessao=nova(await auth('token?grant_type=password',{email:f.querySelector('#bvEmail').value.trim(),password:f.querySelector('#bvSenha').value}));
   /* limite de aparelhos por conta (comunidade.sql) */
   try{await rest('rpc/limitar_aparelhos',{method:'POST',body:'{}'})}catch(e){}
   if(contas[sessao.uid]){guardar();return location.reload()}
   const semDono=!Object.values(contas).some(c=>c.id==='')&&['prf-estudo-v1','prf-concursos'].some(k=>localStorage.getItem(k)!==null);
   const meu=semDono&&confirm('Este aparelho já tem um histórico de estudo salvo. Ele é seu?\n\nOK: levar para a sua conta.\nCancelar: começar sem ele.');
   const salvo=(await ler('perfil')).texto;
   if(salvo)return ligar(JSON.parse(salvo),meu);
   pendente={meu};
   mostrar(`<p class="mu">Primeiro acesso.</p><p><label>Seu nome<br><input id="bvNome" required maxlength="30"></label></p>
   <p><label><input type="checkbox" id="bvPrf" ${meu?'checked':''}> Usar o conteúdo pronto da PRF</label></p><p><button class="pri">Começar</button></p>`);
  }else{
   const info={nome:f.querySelector('#bvNome').value.trim(),prf:f.querySelector('#bvPrf').checked};
   if(!info.nome){b.disabled=false;return}
   await gravar('perfil',JSON.stringify(info));ligar(info,pendente.meu);
  }
 }catch(err){
  b.disabled=false;
  erro(/invalid login/i.test(err.message)?'E-mail ou senha incorretos.':/not confirmed/i.test(err.message)?'Este e-mail ainda não foi confirmado.':'Não consegui entrar: '+err.message);
 }
});
})();
