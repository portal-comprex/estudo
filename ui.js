/* Menu no celular, título da tela e transição entre telas. */
(()=>{
const corpo=document.body,app=document.getElementById('app');
const atualizar=()=>{
 const on=document.querySelector('#nav button.on');
 if(on){document.getElementById('titulo').textContent=on.textContent.replace('▶','').trim();corpo.dataset.tela=on.dataset.v}
};
/* o símbolo ▶ já vem como ícone no menu */
const limpar=()=>{const b=document.querySelector('#nav [data-v=estudo]');if(b&&b.textContent.startsWith('▶'))b.textContent='Estudar'};
new MutationObserver(()=>{limpar();atualizar()}).observe(document.getElementById('nav'),{childList:true});
document.addEventListener('click',e=>{
 if(e.target.closest('#menu'))corpo.classList.toggle('aberto');
 else if(e.target.closest('#veu,#nav button'))corpo.classList.remove('aberto');
 /* anima só ao trocar de tela, não a cada clique dentro dela */
 if(e.target.closest('#nav button')){app.classList.remove('entrar');void app.offsetWidth;app.classList.add('entrar')}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')corpo.classList.remove('aberto')});
limpar();atualizar();

/* ---------- tela de perfis ---------- */
const botao=document.getElementById('perfil');
botao.textContent='👤 '+PERFIL.nome;
ABAS.perfis='Perfis';
TELAS.perfis=()=>{app.innerHTML=`<div class="card"><h2>Perfis neste aparelho</h2>${PERFIS.map(p=>`<div class="row et"><b>${esc(p.nome)}</b><span class="mu">${p.prf?'com conteúdo da PRF':'material próprio'}</span>${p.id===PERFIL.id?'<span class="tag">em uso</span><button data-a="pfNome">Renomear</button>':`<button data-a="pfUsar" data-v="${esc(p.id)}">Entrar</button>${p.id?`<button data-a="pfApagar" data-v="${esc(p.id)}">Remover</button>`:''}`}</div>`).join('')}</div>
 <div class="card"><h3>Novo perfil</h3><p class="row"><input id="pfNovo" maxlength="30" placeholder="Nome do colega"><label><input type="checkbox" id="pfPrf"> com conteúdo da PRF</label><button class="pri" data-a="pfCriar">Criar e entrar</button></p>
 <p class="mu">Sem senha: os perfis separam os dados, mas não os protegem. Cada perfil vale só neste aparelho; para levar a outro, cada pessoa usa a aba Sincronizar com o próprio GitHub.</p></div>`};
Object.assign(ACOES,{
 pfUsar:id=>usarPerfil(id),
 pfCriar:()=>{const nome=$('#pfNovo').value.trim();if(!nome)return alert('Digite o nome.');
  const id=Date.now().toString(36);PERFIS.push({id,nome,prf:$('#pfPrf').checked});gravarPerfis();usarPerfil(id)},
 pfNome:()=>{const n=prompt('Novo nome do perfil',PERFIL.nome)?.trim();if(!n)return;PERFIL.nome=n.slice(0,30);gravarPerfis();botao.textContent='👤 '+PERFIL.nome;ir('perfis')},
 pfApagar:async id=>{const p=PERFIS.find(x=>x.id===id);
  if(!id||!p||!confirm(`Remover o perfil "${p.nome}"? O progresso, os concursos e os materiais dele neste aparelho serão apagados de vez.`))return;
  const pre=`p-${id}:`;Object.keys(localStorage).filter(k=>k.startsWith(pre)).forEach(k=>localStorage.removeItem(k));
  for(const d of await indexedDB.databases?.()||[])if(d.name.startsWith(pre))indexedDB.deleteDatabase(d.name);
  PERFIS.splice(PERFIS.indexOf(p),1);gravarPerfis();ir('perfis')}
});
/* depois de importar, a página recarrega e volta para a mesma aba */
const volta=sessionStorage.getItem('ec-ir');sessionStorage.removeItem('ec-ir');
ir(volta&&TELAS[volta]?volta:aba);
})();
