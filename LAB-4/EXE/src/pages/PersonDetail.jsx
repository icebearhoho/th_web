import { useParams } from 'react-router';
import styles from './PersonDetail.module.css';

export default function PersonDetail({ people }) {
  // Parameter extraction with useParams, then record retrieval with people.find()
  const { id } = useParams();
  const person = people.find((p) => p.id === id);

  // Explicit 404 boundary guard
  if (!person) {
    return (
      <p role="alert" className={`${styles.detail} ${styles.notFound}`}>
        404: Person Not Found
      </p>
    );
  }

  return (
    <dl className={`${styles.detail} ${styles.fields}`}>
      <dt>Name</dt>
      <dd>{person.name}</dd>
      <dt>Role</dt>
      <dd>{person.role}</dd>
    </dl>
  );
}