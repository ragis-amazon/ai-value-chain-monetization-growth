import Link from 'next/link';
import { ValueChainDiagram } from '@/components/landing/value-chain-diagram';
import {
  VALUE_CHAIN_RESEARCH,
  VALUE_CHAIN_SOURCE_GAPS,
  type ResearchProduct,
} from '@/lib/value-chain-data';
import {
  extractSourceHref,
  formatPriceValue,
  formatProductAverage,
} from '@/lib/value-chain';
import '@fontsource/roboto-mono/400.css';
import '../landing.css';
import './value-chain.css';

export const metadata = {
  title: "AI Value Chain — Ragi's Garage",
  description:
    'Public list prices across hyperscalers, inference platforms, and AI applications. Checked Dec 18, 2026.',
};

function ProductTable({
  products,
  caption,
}: {
  products: readonly ResearchProduct[];
  caption: string;
}) {
  return (
    <div className="vc-table-wrap">
      <table className="vc-table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Product</th>
            <th scope="col">Unit</th>
            <th scope="col">Avg / display</th>
            <th scope="col">Per-provider prices</th>
            <th scope="col">Source</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td>
                <span className="vc-product-name">{p.name}</span>
                {p.note ? <p className="vc-product-note">{p.note}</p> : null}
              </td>
              <td className="vc-mono">{p.unit}</td>
              <td className="vc-mono vc-avg">{formatProductAverage(p)}</td>
              <td>
                {p.prices ? (
                  <ul className="vc-prices">
                    {Object.entries(p.prices).map(([provider, price]) => (
                      <li key={provider}>
                        <span>{provider}</span>
                        <span className="vc-mono">{formatPriceValue(price)}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span className="vc-muted">—</span>
                )}
              </td>
              <td>
                <a
                  className="vc-source"
                  href={extractSourceHref(p.source)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Source ↗
                </a>
                <p className="vc-checked">Checked {p.checked}</p>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ValueChainPage() {
  const { layers, markupEstimates, method, checked, title } = VALUE_CHAIN_RESEARCH;

  return (
    <div className="landing-sx landing-sx-scroll">
      <header className="sx-nav">
        <Link href="/" className="sx-wordmark">
          Ragi&apos;s Garage
        </Link>
        <nav className="sx-nav-links" aria-label="Primary">
          <Link href="/">Home</Link>
          <Link href="/value-chain">Value Chain</Link>
          <Link href="/nebius/dashboard">Nebius</Link>
          <Link href="/dashboard">Inference</Link>
          <Link href="/frontier/dashboard">Frontier</Link>
          <Link href="/prds/inference">PRDs</Link>
        </nav>
        <Link href="/" className="sx-nav-box">
          ← Back home
        </Link>
      </header>

      <main className="vc-main">
        <p className="sx-eyebrow">ragis-garage.dev · checked {checked}</p>
        <h1 className="sx-title">AI Value Chain</h1>
        <p className="sx-sub">{title}</p>
        <p className="sx-lead">{method}</p>

        <div className="sx-section-bar" role="presentation">
          <span>Layers at a glance</span>
          <span>{layers.length} layers</span>
        </div>
        <ValueChainDiagram summaryOnly hideBreakdownLink />

        {layers.map((layer) => (
          <section key={layer.id} className="vc-layer" id={layer.id}>
            <div className="sx-section-bar" role="presentation">
              <span>
                {String(layer.order).padStart(2, '0')} · {layer.name}
              </span>
              <span>{layer.unit}</span>
            </div>
            <p className="vc-layer-metric">{layer.metric}</p>
            <p className="vc-layer-providers">
              Providers: {layer.providers.join(' · ')}
            </p>
            <ProductTable
              products={layer.products}
              caption={`${layer.name} product prices`}
            />
            {'subTier' in layer && layer.subTier ? (
              <div className="vc-subtier">
                <div className="sx-section-bar" role="presentation">
                  <span>{layer.subTier.shortLabel}</span>
                  <span>{layer.subTier.name}</span>
                </div>
                <p className="vc-layer-providers">
                  Providers: {layer.subTier.providers.join(' · ')}
                </p>
                <ProductTable
                  products={layer.subTier.products}
                  caption={`${layer.subTier.name} product prices`}
                />
              </div>
            ) : null}
          </section>
        ))}

        <section className="vc-markup" id="markup">
          <div className="sx-section-bar" role="presentation">
            <span>Margin stack / value capture</span>
            <span>Estimates</span>
          </div>
          <ul className="vc-markup-list">
            {markupEstimates.map((m) => (
              <li key={m.id} className="vc-markup-card">
                <div className="vc-markup-head">
                  <h2>{m.label}</h2>
                  {m.estimate ? (
                    <span className="vc-badge">Estimate</span>
                  ) : (
                    <span className="vc-badge vc-badge-muted">Not estimated</span>
                  )}
                </div>
                {'from' in m && m.from && 'to' in m && m.to ? (
                  <p className="vc-markup-path">
                    {m.from.layer}: {formatPriceValue(m.from.value)} {m.from.unit}
                    {' → '}
                    {m.to.layer}: {formatPriceValue(m.to.value)} {m.to.unit}
                    {m.ratio != null ? (
                      <span className="vc-mono"> · ratio {m.ratio}×</span>
                    ) : null}
                  </p>
                ) : null}
                <p className="vc-product-note">{m.note}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="vc-gaps" id="notes">
          <div className="sx-section-bar" role="presentation">
            <span>Notes &amp; source gaps</span>
            <span>Dec 18, 2026</span>
          </div>
          <ul className="vc-gaps-list">
            {VALUE_CHAIN_SOURCE_GAPS.map((gap) => (
              <li key={gap}>{gap}</li>
            ))}
          </ul>
        </section>

        <p className="vc-back">
          <Link href="/">← Back to Ragi&apos;s Garage</Link>
        </p>
      </main>

      <footer className="sx-footer">
        <nav className="sx-footer-links" aria-label="Footer">
          <Link href="/">Home</Link>
          <Link href="/value-chain">Value Chain</Link>
          <Link href="/docs">Docs</Link>
          <Link href="/prds/inference">PRDs</Link>
        </nav>
        <p className="sx-copy">© 2026 Ragi&apos;s Garage</p>
      </footer>
    </div>
  );
}
