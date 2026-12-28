/* Escolhe o concurso ativo e troca os dados antes de a página montar. PRF usa os arquivos de dados/. */
const LISTA=(()=>{try{return JSON.parse(localStorage.getItem(K('prf-concursos')))||{}}catch(e){return{}}})();
const escolhido=localStorage.getItem(K('prf-concurso'));
/* perfil sem a PRF abre o primeiro concurso dele; sem nenhum, um espaço vazio com o primeiro passo */
const CONC=LISTA[escolhido]?escolhido:PERFIL.prf?'prf':Object.keys(LISTA)[0]||'vazio';
const PRF=CONC==='prf';
const DEF=CONC==='vazio'?{nome:'Sem concurso',vazio:true,porDia:1,questoes:[],topicos:[{mat:'Primeiros passos',ass:'Cadastre seu concurso na aba Concursos',p:1}]}:LISTA[CONC];

/* Monta o ciclo: assuntos prioritários têm mais blocos e mais revisões. */
function gerarCiclo(topicos,porDia){
 const filas={};
 topicos.forEach(t=>{for(let i=1;i<=t.p;i++)(filas[t.mat]??=[]).push({t,i})});
 const peso=Object.fromEntries(Object.entries(filas).map(([m,f])=>[m,f.length])),credito={},rev=[],linhas=[];
 let ultima=[],n=0;
 const proximo=usadas=>{
  const vivas=Object.keys(filas).filter(m=>filas[m].length);if(!vivas.length)return null;
  const livres=vivas.filter(m=>!usadas.includes(m)),op=livres.length?livres:vivas;
  op.forEach(m=>credito[m]=(credito[m]||0)+peso[m]);
  const m=op.reduce((a,b)=>credito[b]>credito[a]?b:a);credito[m]-=op.reduce((s,x)=>s+peso[x],0);return filas[m].shift();
 };
 const linha=(d,etapa,mat,ass,p,fazer,mtl)=>linhas.push({A:String(++n),B:'Ciclo',C:'Dia '+d,D:String(etapa),E:mat,F:ass,G:'★'.repeat(p),H:fazer,I:mtl});
 for(let d=1;Object.values(filas).some(f=>f.length)||rev.length;d++){
  if(!Object.values(filas).some(f=>f.length))d=Math.max(d,Math.min(...rev.map(r=>r.d)));
  let etapa=0;
  const hoje=rev.filter(r=>r.d<=d);
  if(hoje.length){hoje.forEach(r=>rev.splice(rev.indexOf(r),1));linha(d,++etapa,'Revisões programadas',hoje.map(r=>`R${r.n} · ${r.t.ass}`).join('; '),Math.max(...hoje.map(r=>r.t.p)),'Reler o resumo, refazer os erros e fazer questões','Matérias: '+[...new Set(hoje.map(r=>r.t.mat))].join(', '))}
  ultima=[];
  for(let k=0;k<porDia;k++){
   const b=proximo(ultima);if(!b)break;ultima.push(b.t.mat);
   linha(d,++etapa,b.t.mat,b.t.ass+(b.t.p>1?` (${b.i}/${b.t.p})`:''),b.t.p,'Estudar a teoria e fazer questões','Materiais do concurso');
   if(b.i===b.t.p&&b.t.p>1)[1,6,24,60].slice(0,b.t.p===3?4:3).forEach((o,i)=>rev.push({d:d+o,n:i+1,t:b.t}));
  }
 }
 return linhas;
}

if(!PRF){
 window.TOPICOS=Object.fromEntries(DEF.topicos.map((t,i)=>['t'+i,[t.mat,t.ass,0,0,{3:4,2:2,1:0}[t.p],0]]));
 window.PLANILHA={Ciclo:gerarCiclo(DEF.topicos,DEF.porDia),Domingos:[],'Como usar':[
  {B:'Como funciona',C:'Faça sempre a próxima etapa pendente, na ordem. O ciclo avança conforme você conclui.'},
  {B:'Prioridade',C:'★★★ aparece em 3 blocos com revisões R1 a R4; ★★ em 2 blocos com R1 a R3; ★ em 1 bloco, sem revisão.'}]};
 window.Q2019=[];window.Q2021=[];window.QEXTRA=[];window.RESUMOS=[];window.CORRECOES=[];window.PEGADINHAS=[];window.TEXTOS={};
}
