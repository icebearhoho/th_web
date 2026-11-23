import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router';
import { AppLayout } from './components/AppLayout.jsx';
import PeopleLayout from './components/PeopleLayout.jsx';
import { PersonDetailSkeleton } from './components/PersonDetailSkeleton.jsx';
import { people } from './data/people.js';
import { SimpleForm } from './form/SimpleForm.jsx';
import { About } from './pages/About.jsx';
import { Home } from './pages/Home.jsx';

// Module level: declared once, never inside a component
const PersonDetail = lazy(() => import('./pages/PersonDetail.jsx'));

export function App() {
  return (
    <Routes>
      <Route path="/" element={<AppLayout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="form" element={<SimpleForm />} />
        <Route path="people" element={<PeopleLayout people={people} />}>
          <Route
            path=":id"
            element={
              <Suspense fallback={<PersonDetailSkeleton />}>
                <PersonDetail people={people} />
              </Suspense>
            }
          />
        </Route>
      </Route>
    </Routes>
  );
}