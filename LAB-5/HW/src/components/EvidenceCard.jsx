import styles from './EvidenceCard.module.css';

export function EvidenceCard({ clip }) {
  return (
    <article className={styles.card}>
      <h2 className={styles.title}>{clip.title}</h2>
    </article>
  );
}
