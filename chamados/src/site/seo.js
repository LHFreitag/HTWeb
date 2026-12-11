/* SEO: título, descrição, endereço canônico e dados estruturados de cada página pública.
   Usado em dois lugares:
   - no build (scripts/prerender.mjs), que grava estas tags no HTML de cada página para o Google
     ler sem precisar rodar o JavaScript;
   - no navegador (SeoDaRota em App.jsx), que troca as tags quando o visitante navega entre páginas.
   Se o domínio mudar, troque SITE_URL aqui e em chamados/public/robots.txt. */
import { CONTATO } from './contato';
import { EMPRESA } from '../privacidade/empresa';

export const SITE_URL = 'https://www.htcode.com.br';
const MARCA = 'House Tech Sistemas';
const IMAGEM_PADRAO = '/assets/automax/pagamentos_tef_pix_nfce.jpg';

const telefone = `+${CONTATO.whatsapp.replace(/^(\d{2})(\d{2})(\d{4})(\d{4})$/, '$1-$2-$3-$4')}`;

const ORGANIZACAO = {
  '@type': 'Organization',
  '@id': `${SITE_URL}/#empresa`,
  name: MARCA,
  legalName: EMPRESA.razaoSocial,
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/assets/images/logo.png`,
  email: CONTATO.email,
  telephone: telefone,
  taxID: EMPRESA.cnpj,
  areaServed: 'BR',
  // Só a cidade: o endereço completo do CNPJ é residencial e não precisa ir para o Google.
  address: { '@type': 'PostalAddress', addressLocality: 'Cuiabá', addressRegion: 'MT', addressCountry: 'BR' },
  contactPoint: [{
    '@type': 'ContactPoint',
    contactType: 'sales',
    telephone: telefone,
    email: CONTATO.email,
    areaServed: 'BR',
    availableLanguage: 'Portuguese',
  }],
};

const SITE = {
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#site`,
  url: `${SITE_URL}/`,
  name: MARCA,
  inLanguage: 'pt-BR',
  publisher: { '@id': `${SITE_URL}/#empresa` },
};

function software({ nome, path, descricao, categoria, imagem, recursos }) {
  return {
    '@type': 'SoftwareApplication',
    '@id': `${SITE_URL}${path}#software`,
    name: nome,
    url: `${SITE_URL}${path}`,
    description: descricao,
    applicationCategory: 'BusinessApplication',
    applicationSubCategory: categoria,
    operatingSystem: 'Windows',
    inLanguage: 'pt-BR',
    image: `${SITE_URL}${imagem}`,
    featureList: recursos,
    publisher: { '@id': `${SITE_URL}/#empresa` },
  };
}

function migalhas(nome, path) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: nome, item: `${SITE_URL}${path}` },
    ],
  };
}

const DESC_AUTOMAX = 'Automax: sistema de gestão para lojas e varejo com PDV, Pix dinâmico, TEF, NF-e, NFC-e, estoque, boleto e pronto para a Reforma Tributária (IBS e CBS). Peça uma demonstração.';
const DESC_METTRE = 'Mettre: sistema para restaurantes, pizzarias e lanchonetes com balcão, mesas, delivery integrado ao iFood, impressão na cozinha e NFC-e. Peça uma demonstração.';

/* Páginas públicas, na ordem do sitemap. */
export const PAGINAS = {
  '/': {
    titulo: 'House Tech Sistemas · Sistema para lojas (Automax) e restaurantes (Mettre)',
    descricao: 'Sistemas de gestão com NFC-e, NF-e, PDV, Pix e TEF: Automax para lojas e varejo e Mettre para restaurantes e lanchonetes. Implantação e suporte da House Tech Sistemas, de Cuiabá-MT.',
    imagem: IMAGEM_PADRAO,
    prioridade: '1.0',
    jsonld: [ORGANIZACAO, SITE],
  },
  '/automax': {
    titulo: 'Automax · Sistema para lojas com PDV, NFC-e, Pix e TEF | House Tech',
    descricao: DESC_AUTOMAX,
    imagem: IMAGEM_PADRAO,
    prioridade: '0.9',
    jsonld: [
      software({
        nome: 'Automax', path: '/automax', descricao: DESC_AUTOMAX, categoria: 'Sistema de gestão (ERP) e PDV para varejo', imagem: IMAGEM_PADRAO,
        recursos: ['Frente de caixa (PDV)', 'NF-e, NFC-e e MDF-e', 'Pix dinâmico e TEF', 'Reforma Tributária: IBS e CBS', 'Estoque e formação de preço', 'Contas a receber com boleto', 'Ordem de serviço'],
      }),
      migalhas('Automax', '/automax'),
    ],
  },
  '/mettre': {
    titulo: 'Mettre · Sistema para restaurantes, delivery e iFood | House Tech',
    descricao: DESC_METTRE,
    imagem: '/assets/mettre/01_venda_balcao.jpg',
    prioridade: '0.9',
    jsonld: [
      software({
        nome: 'Mettre', path: '/mettre', descricao: DESC_METTRE, categoria: 'Sistema para restaurantes e food service', imagem: '/assets/mettre/01_venda_balcao.jpg',
        recursos: ['Venda no balcão e mesas', 'Delivery com integração iFood', 'Impressão por setor (cozinha, bar)', '9 formas de pagamento', 'NFC-e'],
      }),
      migalhas('Mettre', '/mettre'),
    ],
  },
  '/privacidade': {
    titulo: 'Política de Privacidade · House Tech Sistemas',
    descricao: 'Como a House Tech Sistemas trata os dados pessoais de quem visita o site, pede demonstração ou usa o suporte (LGPD).',
    prioridade: '0.3',
  },
  '/termos': {
    titulo: 'Termos de Uso · House Tech Sistemas',
    descricao: 'Termos de uso do site da House Tech Sistemas.',
    prioridade: '0.3',
  },
};

/* Áreas do sistema (suporte, cliente, admin): não devem aparecer no Google. */
const PRIVADA = {
  titulo: 'Área do cliente · House Tech Sistemas',
  descricao: 'Área de suporte para clientes da House Tech Sistemas.',
  privada: true,
};

export function seoDaRota(pathname) {
  const p = pathname !== '/' ? pathname.replace(/\/+$/, '') : '/';
  return PAGINAS[p] ? { ...PAGINAS[p], path: p } : { ...PRIVADA, path: p };
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* Tags do <head> em texto, para o HTML gerado no build. */
export function headHTML(seo) {
  const url = `${SITE_URL}${seo.path === '/' ? '/' : seo.path}`;
  const linhas = [
    `<title>${esc(seo.titulo)}</title>`,
    `<meta name="description" content="${esc(seo.descricao)}" />`,
  ];
  if (seo.privada) {
    linhas.push('<meta name="robots" content="noindex, nofollow" />');
  } else {
    const img = `${SITE_URL}${seo.imagem || IMAGEM_PADRAO}`;
    linhas.push(
      '<meta name="robots" content="index, follow, max-image-preview:large" />',
      `<link rel="canonical" href="${url}" />`,
      '<meta property="og:type" content="website" />',
      '<meta property="og:locale" content="pt_BR" />',
      `<meta property="og:site_name" content="${MARCA}" />`,
      `<meta property="og:title" content="${esc(seo.titulo)}" />`,
      `<meta property="og:description" content="${esc(seo.descricao)}" />`,
      `<meta property="og:url" content="${url}" />`,
      `<meta property="og:image" content="${img}" />`,
      '<meta name="twitter:card" content="summary_large_image" />',
    );
    if (seo.jsonld) {
      const dados = JSON.stringify({ '@context': 'https://schema.org', '@graph': seo.jsonld }).replace(/</g, '\\u003c');
      linhas.push(`<script type="application/ld+json">${dados}</script>`);
    }
  }
  return linhas.join('\n    ');
}

/* No navegador: atualiza título, descrição, canônico e robots ao trocar de página. */
export function aplicarSeo(pathname) {
  const seo = seoDaRota(pathname);
  document.title = seo.titulo;
  const meta = (attr, nome) => {
    let el = document.head.querySelector(`meta[${attr}="${nome}"]`);
    if (!el) { el = document.createElement('meta'); el.setAttribute(attr, nome); document.head.append(el); }
    return el;
  };
  meta('name', 'description').setAttribute('content', seo.descricao);
  meta('name', 'robots').setAttribute('content', seo.privada ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');
  let canon = document.head.querySelector('link[rel="canonical"]');
  if (seo.privada) { canon?.remove(); return; }
  if (!canon) { canon = document.createElement('link'); canon.rel = 'canonical'; document.head.append(canon); }
  canon.href = `${SITE_URL}${seo.path}`;
  for (const [k, v] of [['og:title', seo.titulo], ['og:description', seo.descricao], ['og:url', canon.href]]) {
    meta('property', k).setAttribute('content', v);
  }
}
