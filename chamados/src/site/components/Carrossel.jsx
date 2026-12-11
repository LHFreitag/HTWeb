import { Children, useCallback, useEffect, useRef, useState } from 'react';

/* No celular (até 640px) vira uma fileira que se passa com o dedo, com abas e pontos.
   No computador não muda nada: os itens seguem na grade original (as classes de className).
   Todo o conteúdo continua no HTML, então o Google lê tudo, inclusive os slides fora da tela. */
export default function Carrossel({ className = '', nome, rotulos, children }) {
  const trilho = useRef(null);
  const abas = useRef(null);
  const [ativo, setAtivo] = useState(0);
  const itens = Children.toArray(children);
  const total = itens.length;

  useEffect(() => {
    const el = trilho.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) setAtivo(Number(e.target.dataset.i)); });
    }, { root: el, threshold: 0.6 });
    [...el.children].forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, [total]);

  useEffect(() => {
    const box = abas.current;
    const aba = box?.children[ativo];
    if (box && aba) box.scrollTo({ left: aba.offsetLeft - 16, behavior: 'smooth' });
  }, [ativo]);

  const ir = useCallback((i) => {
    const el = trilho.current;
    const alvo = el?.children[Math.max(0, Math.min(total - 1, i))];
    if (!alvo) return;
    const reduzir = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: alvo.offsetLeft - el.offsetLeft - parseFloat(getComputedStyle(el).scrollPaddingLeft || 0), behavior: reduzir ? 'auto' : 'smooth' });
  }, [total]);

  return (
    <div className="carr">
      {rotulos && (
        <div className="carr-abas" ref={abas} aria-label={`Escolha: ${nome}`}>
          {rotulos.map((r, i) => (
            <button type="button" key={r} aria-current={i === ativo ? 'true' : undefined} onClick={() => ir(i)}>{r}</button>
          ))}
        </div>
      )}
      <div ref={trilho} className={`${className} carr-trilho`} role="region" aria-roledescription="carrossel" aria-label={nome}>
        {itens.map((item, i) => (
          <div className="carr-item" data-i={i} key={item.key ?? i} aria-label={`${i + 1} de ${total}`}>{item}</div>
        ))}
      </div>
      <div className="carr-nav">
        <button type="button" aria-label="Anterior" disabled={ativo === 0} onClick={() => ir(ativo - 1)}>‹</button>
        <span className="carr-pontos" aria-hidden="true">
          {itens.map((_, i) => <i key={i} className={i === ativo ? 'on' : undefined} />)}
        </span>
        <span className="carr-conta">{ativo + 1} de {total}</span>
        <button type="button" aria-label="Próximo" disabled={ativo === total - 1} onClick={() => ir(ativo + 1)}>›</button>
      </div>
    </div>
  );
}
