import { lazy, Suspense } from 'react';
import { Link, Route, Routes } from 'react-router';
import { PersonDetailSkeleton } from './components/PersonDetailSkeleton.jsx';
import { people } from './data/people.js';

// Module level: declared once, never inside a component
const PersonDetail = lazy(() => import('./pages/PersonDetail.jsx'));

export function App() {
  return (
    <main>
      <h1>Lab 4 — Router v7</h1>

      <nav aria-label="People">
        <ul>
          {people.map((p) => (
            <li key={p.id}>
              <Link to={`/people/${p.id}`}>{p.name}</Link>
            </li>
          ))}
        </ul>
      </nav>

      <Routes>
        <Route path="/" element={<p>Select a person.</p>} />
        <Route
          path="/people/:id"
          element={
            <Suspense fallback={<PersonDetailSkeleton />}>
              <PersonDetail people={people} />
            </Suspense>
          }
        />
        <Route path="*" element={<p role="alert">404: Page Not Found</p>} />
      </Routes>
    </main>
  );
}