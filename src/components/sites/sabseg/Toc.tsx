export interface TocEntry { id: string; text: string; level: number }

export function Toc({ toc }: { toc: TocEntry[] }) {
  return (
    <nav className="table-of-contents" aria-label="Índice del artículo">
      <div className="toc-title">Tabla de contenidos</div>
      <div className="toc-nav"><ul className="toc-list">
        {toc.map((t) => <li key={t.id} className={`toc-item toc-level-${t.level}`}><a className="toc-text" href={`#${t.id}`}>{t.text}</a></li>)}
      </ul></div>
    </nav>
  );
}

export function TocMobile({ toc }: { toc: TocEntry[] }) {
  return (
    <div className="toc-mobile"><details className="toc-mobile-container">
      <summary className="titu-toc">Tabla de contenidos<span className="mas" aria-hidden="true">+</span></summary>
      <ul className="toc-lista">{toc.map((t) => <li key={t.id} className={`toc-item-mobile toc-level-${t.level}`}><a href={`#${t.id}`}>{t.text}</a></li>)}</ul>
    </details></div>
  );
}
