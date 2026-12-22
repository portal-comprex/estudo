/* Perfis sem senha: cada um tem progresso, concursos, materiais e sincronização próprios neste aparelho.
   O primeiro perfil (id '') usa as chaves originais, para não perder o que já existia. */
(()=>{
let lista=null;try{lista=JSON.parse(localStorage.getItem('ec-perfis'))}catch(e){}
const jaUsava=['prf-estudo-v1','prf-github-v1','prf-concursos'].some(k=>localStorage.getItem(k)!==null);
const novoAqui=!lista?.length&&!jaUsava;
if(!lista?.length){lista=[{id:'',nome:'Principal',prf:!novoAqui}];if(!novoAqui)localStorage.setItem('ec-perfis',JSON.stringify(lista))}
const atual=lista.find(p=>p.id===localStorage.getItem('ec-perfil'))||lista[0];
window.PERFIS=lista;
window.PERFIL=atual;
window.K=k=>atual.id?`p-${atual.id}:${k}`:k;
window.gravarPerfis=()=>localStorage.setItem('ec-perfis',JSON.stringify(lista));
window.usarPerfil=id=>{localStorage.setItem('ec-perfil',id);location.reload()};

/* primeira visita neste aparelho: pergunta o nome antes de qualquer coisa */
if(novoAqui){
 const f=document.createElement('form');f.id='boasvindas';
 f.innerHTML=`<div class="card"><h2>Bem-vindo(a) aos Estudos Concursos</h2><p class="mu">Crie seu perfil neste aparelho. Não tem senha: quem usar este computador também consegue abrir.</p>
 <p><label>Seu nome<br><input id="bvNome" required maxlength="30" autocomplete="off"></label></p>
 <p><label><input type="checkbox" id="bvPrf"> Começar com o conteúdo pronto da PRF</label></p>
 <p class="mu">Sem marcar, você começa vazio e cadastra seu concurso pelo edital.</p>
 <p><button class="pri">Começar</button></p></div>`;
 document.body.appendChild(f);
 f.addEventListener('submit',e=>{e.preventDefault();const nome=f.querySelector('#bvNome').value.trim();if(!nome)return;
  lista[0]={id:'',nome,prf:f.querySelector('#bvPrf').checked};gravarPerfis();usarPerfil('')});
}
})();
