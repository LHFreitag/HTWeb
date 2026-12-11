/* Usado só no build (scripts/prerender.mjs): gera o HTML das páginas públicas do site,
   para o Google e as prévias de link (WhatsApp, Instagram) lerem o conteúdo sem rodar o JavaScript.
   No navegador, o main.jsx monta o app normalmente por cima deste HTML. */
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { Routes, Route } from 'react-router-dom';
import SiteHome from './site/pages/SiteHome';
import ProductLanding from './site/pages/ProductLanding';
import PrivacidadePage from './site/pages/PrivacidadePage';
import TermosPage from './site/pages/TermosPage';

export { PAGINAS, SITE_URL, headHTML, seoDaRota } from './site/seo';

export function render(url) {
  return renderToString(
    <StaticRouter location={url}>
      <Routes>
        <Route path="/" element={<SiteHome />} />
        <Route path="/automax" element={<ProductLanding produto="automax" />} />
        <Route path="/mettre" element={<ProductLanding produto="mettre" />} />
        <Route path="/privacidade" element={<PrivacidadePage />} />
        <Route path="/termos" element={<TermosPage />} />
      </Routes>
    </StaticRouter>,
  );
}
