import { NavLink, Outlet, Route, Routes } from 'react-router';
import PhotoGalleryLayout from './components/PhotoGalleryLayout';

function RootLayout() {
  return (
    <div className="app-shell">
      <header className="site-header">
        <h1 className="site-title">Lab 4 // Evidence Gallery SPA</h1>
        <nav className="top-nav" aria-label="Primary navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            Gallery
          </NavLink>
          <NavLink
            to="/about"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            Audit Spec
          </NavLink>
        </nav>
      </header>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

function AuditSpecPage() {
  return (
    <section aria-labelledby="spec-heading">
      <h2 id="spec-heading">WCAG 2.2 AA &amp; Deep-Linking Spec</h2>
      <dl className="meta-list">
        <dt>Router</dt>
        <dd>React Router v7 (Routes, Outlet, NavLink, useSearchParams)</dd>
        <dt>Lightbox</dt>
        <dd>Native HTML5 &lt;dialog&gt; with showModal() focus trap</dd>
        <dt>Performance</dt>
        <dd>Explicit 800x500 dimensions (CLS = 0) &amp; lazy loading</dd>
      </dl>
    </section>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootLayout />}>
        <Route index element={<PhotoGalleryLayout />} />
        <Route path="about" element={<AuditSpecPage />} />
      </Route>
    </Routes>
  );
}
