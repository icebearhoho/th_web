import { EvidenceCard } from './EvidenceCard.jsx';
import styles from './EvidenceGrid.module.css';

export function EvidenceGrid({ clips, page, pageSize = 6, onPageChange }) {
  // Pure derivation in the render pass: nothing is stored or synced.
  const totalPages = Math.ceil(clips.length / pageSize) || 1;
  const startIdx = (page - 1) * pageSize;
  const visibleItems = clips.slice(startIdx, startIdx + pageSize);

  return (
    <section className={styles.evidenceContainer} aria-label="Evidence clips">
      <div className={styles.gridLayout}>
        {visibleItems.map((clip) => (
          <EvidenceCard key={clip._id} clip={clip} />
        ))}
      </div>
      <nav className={styles.pagination} aria-label="Pagination">
        <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          Previous page
        </button>
        <output>{`Page ${page} of ${totalPages}`}</output>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next page
        </button>
      </nav>
    </section>
  );
}
