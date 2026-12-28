/* Mural de avisos, chat do grupo e painel de acessos. As regras de quem pode o quê estão em comunidade.sql. */
(()=>{
if(!window.NUVEM?.logado)return;
let msgs=[],admin=false,pessoas=null,erro='',rascunho='',relogio=0;
const VISTO=K('mural-visto');
const visto=()=>+localStorage.getItem(VISTO)||0;
async function api(rota,corpo,metodo){
 const r=await NUVEM.rest(rota,{method:metodo||(corpo?'POST':'GET'),body:corpo?JSON.stringify(corpo):undefined});
 const t=await r.text(),j=t?JSON.parse(t):null;
 if(!r.ok)throw new Error(j?.message||'o servidor respondeu '+r.status);
 return j;
}
const quando=d=>new Date(d).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
const pode=()=>window.Notification&&Notification.permission==='granted';

function selo(){
 const n=msgs.filter(m=>m.id>visto()&&m.user_id!==NUVEM.uid).length,b=document.querySelector('#nav [data-v=mural]');
 ABAS.mural=n?`Mural e chat (${n})`:'Mural e chat';
 if(b&&b.textContent!==ABAS.mural)b.textContent=ABAS.mural;
}
let primeira=true;
async function buscar(){
 try{
  const l=(await api('mensagens?select=id,user_id,nome,texto,aviso,criado&order=id.desc&limit=100')).reverse();
  const antes=msgs.at(-1)?.id||0,novas=l.filter(m=>m.id>antes&&m.user_id!==NUVEM.uid);
  const mudou=JSON.stringify(l.map(m=>m.id))!==JSON.stringify(msgs.map(m=>m.id));
  msgs=l;erro='';
  if(!primeira&&novas.length&&pode()&&(document.hidden||aba!=='mural')){const m=novas.at(-1);try{new Notification(m.aviso?'Aviso no portal':m.nome,{body:m.texto.slice(0,140),icon:'icone-192.png',tag:'mural'})}catch(e){}}
  primeira=false;
  if(aba==='mural'&&mudou)lista();
 }catch(e){erro=e.message;if(aba==='mural')lista()}
 selo();
}
const item=m=>`<div class="et"><div class="row" style="justify-content:space-between"><b>${esc(m.nome)}</b><span class="mu">${quando(m.criado)}${admin||m.user_id===NUVEM.uid?` <button data-a="mApaga" data-v="${m.id}" aria-label="Apagar">✕</button>`:''}</span></div><p style="white-space:pre-wrap;margin:4px 0">${esc(m.texto)}</p></div>`;
function lista(){
 const a=$('#mAvisos'),c=$('#mChat');if(!a||!c)return;
 const av=msgs.filter(m=>m.aviso).reverse(),ch=msgs.filter(m=>!m.aviso),fim=c.scrollTop+c.clientHeight>=c.scrollHeight-40;
 a.innerHTML=av.map(item).join('')||'<p class="mu">Nenhum aviso.</p>';
 c.innerHTML=ch.map(item).join('')||'<p class="mu">Ninguém escreveu ainda.</p>';
 if(fim||!c.dataset.ok){c.scrollTop=c.scrollHeight;c.dataset.ok=1}
 $('#mErro').textContent=erro?'Não consegui atualizar: '+erro:'';
 if(msgs.length&&!document.hidden){localStorage.setItem(VISTO,msgs.at(-1).id);selo()}
}
ABAS.mural='Mural e chat';
TELAS.mural=()=>{
 $('#app').innerHTML=`<div class="card"><h2>📌 Avisos</h2><div id="mAvisos"></div>${admin?'<p><textarea id="mNovoAviso" rows="2" maxlength="1000" placeholder="Escrever um aviso para todos"></textarea><button data-a="mAvisar">Publicar aviso</button></p>':''}</div>
 <div class="card"><h2>💬 Chat do grupo</h2><p class="mu">Todos os usuários do portal leem estas mensagens. O administrador pode apagá-las e vê os aparelhos e o endereço IP de cada acesso.</p>
 <div id="mChat" style="max-height:45vh;overflow:auto"></div><p class="no" id="mErro"></p>
 <div class="row"><input id="mTexto" maxlength="1000" placeholder="Sua mensagem" style="flex:1" value="${esc(rascunho)}"><button class="pri" data-a="mEnvia">Enviar</button></div>
 ${window.Notification&&Notification.permission==='default'?'<p><button data-a="mNotificar">🔔 Ativar notificações neste aparelho</button></p>':''}
 <p class="mu">As notificações aparecem com o portal aberto, mesmo em segundo plano. Com ele fechado, não chegam.</p></div>`;
 lista();buscar();
};
async function enviar(texto,aviso){
 texto=texto.trim();if(!texto)return false;
 try{await api('mensagens',{texto,aviso});await buscar();return true}catch(e){alert('Não consegui enviar: '+e.message);return false}
}
Object.assign(ACOES,{
 mEnvia:async()=>{const el=$('#mTexto'),t=el.value;el.value='';rascunho='';if(!await enviar(t,false)&&t){el.value=t;rascunho=t}},
 mAvisar:async()=>{const el=$('#mNovoAviso');if(await enviar(el.value,true))el.value=''},
 mApaga:async v=>{if(!confirm('Apagar esta mensagem para todos?'))return;try{await api('mensagens?id=eq.'+(+v),null,'DELETE');await buscar()}catch(e){alert('Não consegui apagar: '+e.message)}},
 mNotificar:async()=>{await Notification.requestPermission();ir('mural')}
});
document.addEventListener('input',e=>{if(e.target.id==='mTexto')rascunho=e.target.value});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='mTexto')ACOES.mEnvia()});

/* ---------- acessos (só o administrador) ---------- */
function aparelho(ua){
 ua=ua||'';
 const so=/iPhone|iPad/.test(ua)?'iPhone/iPad':/Android/.test(ua)?'Android':/Windows/.test(ua)?'Windows':/Mac OS/.test(ua)?'Mac':/Linux/.test(ua)?'Linux':'Aparelho';
 const nav=/Edg\//.test(ua)?'Edge':/OPR\//.test(ua)?'Opera':/SamsungBrowser/.test(ua)?'Samsung':/Firefox\//.test(ua)?'Firefox':/Chrome\//.test(ua)?'Chrome':/Safari\//.test(ua)?'Safari':'navegador';
 return `${so} · ${nav}`;
}
function painel(){
 if(pessoas===null)return '<p class="mu">Carregando…</p>';
 return pessoas.map(p=>{
  const ips=new Set(p.aparelhos.map(a=>a.ip)).size;
  return `<div class="card"><div class="row" style="justify-content:space-between"><div><b>${esc(p.nome||'(sem nome ainda)')}</b><div class="mu">${esc(p.email)}</div></div>
  <span class="row">${p.bloqueado?'<span class="tag no">bloqueado</span>':''}${p.id===NUVEM.uid?'<span class="tag">você</span>':`<button data-a="aBloquear" data-v="${p.id}">${p.bloqueado?'Desbloquear':'Bloquear'}</button>`}</span></div>
  ${p.id!==NUVEM.uid&&(p.aparelhos.length>2||ips>2)?`<p class="no">⚠ ${p.aparelhos.length} acessos em ${ips} endereços diferentes: vale conferir.</p>`:''}
  ${p.aparelhos.map(a=>`<div class="et row" style="justify-content:space-between"><span>${esc(aparelho(a.aparelho))}<div class="mu">IP ${esc(a.ip||'—')} · entrou ${quando(a.entrou)} · último uso ${quando(a.uso)}</div></span><button data-a="aSair" data-v="${a.id}">Desconectar</button></div>`).join('')||'<p class="mu">Nenhum aparelho conectado.</p>'}</div>`}).join('');
}
async function carregar(){
 try{pessoas=await api('rpc/admin_pessoas',{});erro=''}catch(e){pessoas=[];alert('Não consegui ver os acessos: '+e.message)}
 if(aba==='acessos')$('#aLista').innerHTML=painel();
}
function ligarAdmin(){
 ABAS.acessos='Acessos';
 TELAS.acessos=()=>{$('#app').innerHTML=`<div class="card"><h2>Acessos</h2><p class="mu">Cada colega fica conectado em até 2 aparelhos; ao entrar num terceiro, o mais antigo sai. Quem é desconectado perde o acesso em até 1 hora. Para criar ou excluir contas, use o painel do Supabase.</p><button data-a="aAtualizar">Atualizar</button></div><div id="aLista">${painel()}</div>`;carregar()};
 Object.assign(ACOES,{
  aAtualizar:carregar,
  aBloquear:async id=>{const p=pessoas.find(x=>x.id===id),b=!p.bloqueado;if(!confirm(`${b?'Bloquear':'Desbloquear'} ${p.email}?`))return;try{await api('rpc/admin_bloquear',{alvo:id,bloquear:b})}catch(e){alert(e.message)}carregar()},
  aSair:async id=>{if(!confirm('Desconectar este aparelho?'))return;try{await api('rpc/admin_desconectar',{sessao:id})}catch(e){alert(e.message)}carregar()}
 });
 ir(aba);
}

const estilo=document.createElement('style');
const icone=d=>`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='${d}'/%3E%3C/svg%3E")`;
estilo.textContent=`nav [data-v=mural]{--i:${icone('M3 3h18v14H8l-5 4z')}}nav [data-v=acessos]{--i:${icone('M12 2l8 3v6c0 5-3.500 9-8 11-4.500-2-8-6-8-11V5z')}}`;
document.head.appendChild(estilo);
ir(aba);
api('rpc/sou_admin',{}).then(ok=>{if(ok){admin=true;ligarAdmin()}}).catch(()=>{});
buscar();
setInterval(()=>{relogio++;if(!document.hidden&&aba==='mural'?relogio%3===0:relogio%12===0)buscar()},5000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)buscar()});
})();
