import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router';
import { AppLayout } from './components/AppLayout.jsx';
import { PersonDetailSkeleton } from './components/PersonDetailSkeleton.jsx';
import { people } from './data/people.js';
import { About } from './pages/About.jsx';
import { Home } from './pages/Home.jsx';
import { NotFound } from './pages/NotFound.jsx';

// Module level: declared once, never inside a component
const PersonDetail = lazy(() => import('./pages/PersonDetail.jsx'));

export function App() {
  return (
    <Routes>
      <Route path="/" element={<AppLayout />}>
        <Route index element={<Home people={people} />} />
        <Route path="about" element={<About />} />
        <Route
          path="people/:id"
          element={
            <Suspense fallback={<PersonDetailSkeleton />}>
              <PersonDetail people={people} />
            </Suspense>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}