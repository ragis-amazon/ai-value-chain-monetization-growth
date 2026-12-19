import {
  VALUE_CHAIN_BREAKDOWN_HREF,
  VALUE_CHAIN_LAYERS,
} from '@/lib/value-chain';

export function ValueChainDiagram() {
  return (
    <section className="sx-chain" aria-label="AI value chain price diagram">
      <div className="sx-chain-cols">
        {VALUE_CHAIN_LAYERS.map((layer, i) => (
          <div key={layer.id} className="sx-chain-col-wrap">
            {i > 0 ? (
              <span className="sx-chain-arrow" aria-hidden>
                →
              </span>
            ) : null}
            <article className="sx-chain-col" data-layer={layer.id}>
              <h2 className="sx-chain-label">{layer.shortLabel}</h2>
              <p className="sx-chain-metric">{layer.metric}</p>
              <p className="sx-chain-headline">{layer.headline}</p>
              <ul className="sx-chain-products">
                {layer.products.map((p) => (
                  <li key={p.id}>
                    <span>{p.shortLabel}</span>
                    <span className="sx-chain-price">{p.priceLabel}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        ))}
      </div>
      <p className="sx-chain-note">
        Avg. public list prices, checked Dec 18, 2026 ·{' '}
        <a
          href={VALUE_CHAIN_BREAKDOWN_HREF}
          target="_blank"
          rel="noopener noreferrer"
        >
          Full breakdown ↗
        </a>
      </p>
    </section>
  );
}
