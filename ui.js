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

const botao=document.getElementById('perfil');
botao.textContent='👤 '+PERFIL.nome;

/* depois de importar, a página recarrega e volta para a mesma aba */
const volta=sessionStorage.getItem('ec-ir');sessionStorage.removeItem('ec-ir');
ir(volta&&TELAS[volta]?volta:aba);
})();
