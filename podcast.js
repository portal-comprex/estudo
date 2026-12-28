/* Modo podcast: lê os resumos em voz alta, em conversa de duas vozes, com a voz do próprio aparelho. */
(()=>{
if(!PRF||!window.MAPAS||!('speechSynthesis' in window))return;
const fala=window.speechSynthesis,GUARDA=K('podcast');
const P={m:0,i:0,f:0,tocando:false,vel:1};
try{Object.assign(P,JSON.parse(localStorage.getItem(GUARDA)||'{}'),{tocando:false})}catch(e){}
if(!MAPAS[P.m])P.m=P.i=P.f=0;
const guarda=()=>{try{localStorage.setItem(GUARDA,JSON.stringify({m:P.m,i:P.i,f:P.f,vel:P.vel}))}catch(e){}};

/* texto escrito → texto falado */
const limpa=s=>String(s??'').replace(/\*\*|\[\[|\]\]|\{\{|\}\}/g,'').replace(/\barts\./gi,'artigos').replace(/\bart\./gi,'artigo').replace(/§§/g,'parágrafos').replace(/§/g,'parágrafo').replace(/×/g,' versus ').replace(/→/g,', ').replace(/\s*·\s*/g,', ').replace(/\s+/g,' ').trim();
const ponto=s=>/[.!?:]$/.test(s)?s:s+'.';
/* falas longas são cortadas em frases: alguns navegadores param no meio de textos grandes */
function partes(t){const r=[];let atual='';for(const p of ponto(limpa(t)).split(/(?<=[.!?;:])\s+/)){if(atual&&(atual+' '+p).length>180){r.push(atual);atual=p}else atual=atual?atual+' '+p:p}if(atual)r.push(atual);return r}
const no=n=>typeof n==='string'?ponto(limpa(n)):ponto(limpa(n[0]))+' '+n[1].map(no).join(' ');

/* roteiro de um tema: [quem fala (0 ou 1), texto, pausa depois em milissegundos] */
function roteiro(m,i){
 const mapa=MAPAS[m],x=mapa.temas[i],extra=window.EXTRAS?.[mapa.mat]?.[i],l=[];
 const diz=(q,t,pausa=250)=>{const p=partes(t);p.forEach((s,k)=>l.push([q,s,k===p.length-1?pausa:100]))};
 if(!i)diz(0,`Começando ${mapa.titulo||'a revisão de Direito '+mapa.mat}.`,700);
 diz(0,`Tema ${i+1}: ${x.t}. É um assunto de cobrança ${x.freq}. ${x.tend||''}`,500);
 x.nos.forEach((n,k)=>{if(typeof n==='string')diz(1,n);else{diz(0,k?`E sobre ${limpa(n[0])}?`:`O que eu preciso saber sobre ${limpa(n[0])}?`);diz(1,n[1].map(no).join(' '),500)}});
 if(x.tabela){diz(0,'Vamos comparar.');x.tabela.linhas.forEach(lin=>diz(1,lin.map((c,k)=>k?(x.tabela.cab[k]?limpa(x.tabela.cab[k])+': ':'')+limpa(c):limpa(c)).join('. '),400))}
 if(extra){diz(0,'Me dá um exemplo prático?');diz(1,extra[1],500);diz(0,'E como eu memorizo isso?');diz(1,extra[2],600)}
 const itens=[...x.pegadinhas,...(extra?.[3]||[])];
 diz(0,'Agora é com você. Responda certo ou errado antes de ouvir a resposta.',600);
 for(const[frase,certo,porque]of itens){diz(0,frase,3500);diz(1,`${certo?'Certo':'Errado'}. ${porque}`,900)}
 return l;
}

let fila=[],vez=0,espera=0,trava=null;
function vozes(){
 const v=fala.getVoices().filter(v=>/^pt[-_]BR/i.test(v.lang)),p=v.length?v:fala.getVoices().filter(v=>/^pt/i.test(v.lang));
 return[p[0],p[1]||p[0]];
}
async function telaAcesa(liga){
 try{if(liga){trava=await navigator.wakeLock?.request('screen')}else{await trava?.release();trava=null}}catch(e){}
}
function falar(){
 const n=++vez;clearTimeout(espera);
 if(!P.tocando)return;
 if(P.f>=fila.length){
  if(P.i+1<MAPAS[P.m].temas.length){P.i++;P.f=0;fila=roteiro(P.m,P.i);pinta()}
  else{P.i=0;P.f=0;parar();return}
 }
 const[quem,texto,pausa]=fila[P.f],u=new SpeechSynthesisUtterance(texto),v=vozes();
 u.lang='pt-BR';u.rate=P.vel;
 if(v[quem])u.voice=v[quem];
 u.pitch=v[0]===v[1]?(quem?0.8:1.2):1;
 const segue=()=>{if(n!==vez)return;P.f++;guarda();espera=setTimeout(falar,pausa)};
 u.onend=segue;u.onerror=e=>{if(!/interrupted|cancel/.test(e.error||''))segue()};
 window._fala=u; /* segura a referência para o navegador não descartar o aviso de fim */
 fala.speak(u);
}
function tocar(){fala.cancel();fila=roteiro(P.m,P.i);if(P.f>=fila.length)P.f=0;P.tocando=true;telaAcesa(true);guarda();pinta();falar()}
function parar(){vez++;clearTimeout(espera);P.tocando=false;fala.cancel();telaAcesa(false);guarda();pinta()}
function pular(d){const t=MAPAS[P.m].temas.length;P.i=(P.i+d+t)%t;P.f=0;if(P.tocando)tocar();else{guarda();pinta()}}

function cartao(){
 const m=MAPAS[P.m];
 return `<div class="card" id="podcast"><h2>🎧 Modo podcast</h2>
 <p class="mu">Ouça os resumos em formato de conversa. Escolha a disciplina e aperte ouvir antes de sair; não mexa no aparelho enquanto dirige.</p>
 <div class="row"><select data-c="podMat" aria-label="Disciplina">${MAPAS.map((x,i)=>`<option value="${i}" ${i===P.m?'selected':''}>${esc(x.mat)}</option>`).join('')}</select>
 <select data-c="podVel" aria-label="Velocidade">${[[0.9,'Devagar'],[1,'Normal'],[1.15,'Rápido'],[1.3,'Mais rápido']].map(([v,n])=>`<option value="${v}" ${v===P.vel?'selected':''}>${n}</option>`).join('')}</select></div>
 <p class="row"><button class="pri" data-a="${P.tocando?'podPausa':'podToca'}">${P.tocando?'⏸ Pausar':'▶ Ouvir'}</button><button data-a="podAnt">⏮ Tema anterior</button><button data-a="podProx">⏭ Próximo tema</button><button data-a="podInicio">↺ Do começo</button></p>
 <p class="mu">Tema ${P.i+1} de ${m.temas.length}: ${esc(m.temas[P.i].t)}</p></div>`;
}
function pinta(){const c=document.getElementById('podcast');if(c)c.outerHTML=cartao()}
const base=TELAS.resumos;
TELAS.resumos=()=>{base.call(TELAS);$('#app').insertAdjacentHTML('afterbegin',cartao())};
Object.assign(ACOES,{
 podToca:tocar,podPausa:parar,podAnt:()=>pular(-1),podProx:()=>pular(1),
 podInicio:()=>{P.i=0;P.f=0;if(P.tocando)tocar();else{guarda();pinta()}}
});
Object.assign(MUDOU,{
 podMat:(v,el)=>{P.m=+el.value;P.i=0;P.f=0;if(P.tocando)tocar();else{guarda();pinta()}},
 podVel:(v,el)=>{P.vel=+el.value;if(P.tocando)tocar();else guarda()}
});
document.addEventListener('visibilitychange',()=>{if(P.tocando&&document.visibilityState==='visible')telaAcesa(true)});
addEventListener('pagehide',()=>fala.cancel());
window.PODCAST={P,roteiro};
})();
