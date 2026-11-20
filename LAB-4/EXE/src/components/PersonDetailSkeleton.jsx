import styles from './PersonDetailSkeleton.module.css';

export function PersonDetailSkeleton() {
  return (
    <section className={styles.skeleton} aria-busy="true" aria-live="polite">
      <span className={styles.srOnly}>Loading person details…</span>
      <span className={styles.bar} aria-hidden="true" />
      <span className={styles.bar} aria-hidden="true" />
      <span className={styles.bar} aria-hidden="true" />
      <span className={styles.bar} aria-hidden="true" />
    </section>
  );
}