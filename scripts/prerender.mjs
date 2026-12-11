/* Depois do `vite build`: grava uma página HTML pronta para cada rota pública do site
   (/, /automax, /mettre, /privacidade, /termos), com título, descrição, canônico e dados estruturados,
   e gera o sitemap.xml. Também cria:
   - app.html: casca vazia com noindex, para as áreas do sistema (suporte, cliente, admin);
   - 404.html: página de "não encontrada" com status 404 de verdade (o Firebase usa esse arquivo).
   Rodado pelo `npm run build`. */
import { readFile, writeFile, rm } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const saida = path.join(raiz, 'public');
const ssrDir = path.join(raiz, '.prerender');

const { render, PAGINAS, SITE_URL, headHTML, seoDaRota } = await import(pathToFileURL(path.join(ssrDir, 'entry-prerender.js')).href);

const modelo = await readFile(path.join(saida, 'index.html'), 'utf8');
// Tira o <title> e a description do index.html: cada página recebe os seus.
const base = modelo
  .replace(/\s*<title>[\s\S]*?<\/title>/, '')
  .replace(/\s*<meta name="description"[^>]*>/, '');

function pagina(seo, corpo = '') {
  return base
    .replace('</head>', `    ${headHTML(seo)}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${corpo}</div>`);
}

const hoje = new Date().toISOString().slice(0, 10);
const urls = [];
for (const rota of Object.keys(PAGINAS)) {
  const html = pagina(seoDaRota(rota), render(rota));
  const arquivo = rota === '/' ? 'index.html' : `${rota.slice(1)}.html`;
  await writeFile(path.join(saida, arquivo), html);
  urls.push(`  <url>\n    <loc>${SITE_URL}${rota}</loc>\n    <lastmod>${hoje}</lastmod>\n    <priority>${PAGINAS[rota].prioridade}</priority>\n  </url>`);
  console.log(`prerender: ${rota} -> public/${arquivo}`);
}

await writeFile(path.join(saida, 'app.html'), pagina(seoDaRota('/cliente')));
await writeFile(path.join(saida, '404.html'), pagina({
  ...seoDaRota('/404'),
  titulo: 'Página não encontrada · House Tech Sistemas',
}));
await writeFile(path.join(saida, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
await rm(ssrDir, { recursive: true, force: true });
console.log('prerender: app.html, 404.html e sitemap.xml gerados');
