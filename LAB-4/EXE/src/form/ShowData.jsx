import styles from './ShowData.module.css';

// Semantic key-value inspector: replaces an unstructured JSON.stringify dump.
export const ShowData = ({ data }) => {
  return (
    <dl className={styles.inspector}>
      {Object.entries(data).map(([key, value]) => (
        <div key={key} className={styles.row}>
          <dt>{key}</dt>
          <dd>{String(value)}</dd>
        </div>
      ))}
    </dl>
  );
};