import { NavLink, Outlet } from 'react-router';

// NavLink passes { isActive } to className; it also sets aria-current="page" by itself.
const linkClass = ({ isActive }) => (isActive ? 'active-link' : 'link');

export function AppLayout() {
  return (
    <>
      <header>
        <h1>Lab 4 — Router v7</h1>
        <nav aria-label="Main">
          {/* `end`: without it, "/" is active on every route (v7 replacement for `exact`) */}
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/about" className={linkClass}>
            About
          </NavLink>
        </nav>
      </header>

      <main>
        <Outlet />
      </main>
    </>
  );
}