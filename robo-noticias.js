// Roda no GitHub Actions (toda segunda). Busca manchetes e grava dados/noticias.json.
const fs = require('fs');
const limpa = s => (s || '').replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&').trim();
const campo = (bloco, nome) => limpa((bloco.match(new RegExp(`<${nome}[^>]*>([\\s\\S]*?)</${nome}>`)) || [])[1]);

(async () => {
  const temas = JSON.parse(fs.readFileSync('noticias-temas.json', 'utf8'));
  let antes = {};
  try { antes = JSON.parse(fs.readFileSync('dados/noticias.json', 'utf8')).concursos; } catch (e) {}
  const concursos = {};
  let falhas = 0;
  for (const t of temas) {
    try {
      const url = 'https://news.google.com/rss/search?q=' + encodeURIComponent(t.busca + ' when:90d') + '&hl=pt-BR&gl=BR&ceid=BR:pt-419';
      const r = await fetch(url);
      if (!r.ok) throw new Error('resposta ' + r.status);
      const itens = [...(await r.text()).matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m => ({
        titulo: campo(m[1], 'title'),
        link: campo(m[1], 'link'),
        fonte: campo(m[1], 'source'),
        data: new Date(campo(m[1], 'pubDate')).toISOString().slice(0, 10)
      })).filter(n => n.titulo && n.link.startsWith('https://'))
        // só o que fala de seleção; corta notícias de operações e solenidades
        .filter(n => /concurso|edital|vagas|inscriç|inscric|banca|gabarito|nomeaç|convocaç/i.test(n.titulo))
        // abrangência: só federais e Sudeste, conforme o campo "exige" do tema
        .filter(n => !t.exige || new RegExp(t.exige).test(n.titulo.replace(/ - [^-]*$/, '')));
      concursos[t.concurso] = itens.sort((a, b) => b.data.localeCompare(a.data)).slice(0, 8);
      console.log(t.concurso, concursos[t.concurso].length, 'manchetes');
    } catch (e) {
      falhas++;
      concursos[t.concurso] = antes[t.concurso] || [];
      console.log(t.concurso, 'falhou:', e.message);
    }
  }
  if (falhas === temas.length) process.exit(1);
  fs.writeFileSync('dados/noticias.json', JSON.stringify({ atualizado: new Date().toISOString().slice(0, 10), concursos }, null, 1));
})();
