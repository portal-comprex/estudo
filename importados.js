/* Questões e conteúdos importados pela pessoa (por perfil e concurso). Carrega antes do app.js. */
(()=>{
const CH=K('ec-imp-'+CONC);
let d={};try{d=JSON.parse(localStorage.getItem(CH)||'{}')}catch(e){}
d.q??=[];d.c??=[];d.x??=[];
window.IMP=d;
window.gravarImp=()=>{try{localStorage.setItem(CH,JSON.stringify(d));window.aoSalvar?.();return true}catch(e){alert('Sem espaço neste navegador. Importe um arquivo menor ou remova um conteúdo.');return false}};
/* cada matéria importada vira um assunto "Simulados importados" (sem incidência em provas anteriores) */
const assunto=mat=>'imp-'+String(mat).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-');
window.IMPORTADAS=d.q.map((q,i)=>{const t=assunto(q.mat);TOPICOS[t]??=[q.mat,'Simulados importados',0,0,0,0];return{...q,ano:'',n:i+1,t,imp:1}});
})();
