import { Link } from 'react-router';

export function Home({ people }) {
  return (
    <section aria-labelledby="home-title">
      <h2 id="home-title">Home</h2>
      <p>Select a person.</p>
      <ul>
        {people.map((p) => (
          <li key={p.id}>
            <Link to={`/people/${p.id}`}>{p.name}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}