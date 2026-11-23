import { NavLink, Outlet } from 'react-router';

// NavLink passes { isActive } to className; it also sets aria-current="page" by itself.
const linkClass = ({ isActive }) => (isActive ? 'active' : '');

export function AppLayout() {
  return (
    <>
      <nav>
        {/* `end`: without it, "/" is active on every route (v7 replacement for `exact`) */}
        <NavLink to="/" end className={linkClass}>
          Home
        </NavLink>
        {/* no `end`: stays active on /people/:id */}
        <NavLink to="/people" className={linkClass}>
          People
        </NavLink>
        <NavLink to="/form" className={linkClass}>
          Form
        </NavLink>
        <NavLink to="/about" className={linkClass}>
          About
        </NavLink>
      </nav>

      <main>
        <Outlet />
      </main>
    </>
  );
}