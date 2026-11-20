import { NavLink, Outlet } from 'react-router';

const linkClass = ({ isActive }) => (isActive ? 'active-link' : 'link');

export default function PeopleLayout({ people }) {
  return (
    <div className="people-frame">
      <nav aria-label="People" className="sidebar">
        {people.map((p) => (
          <NavLink key={p.id} to={`/people/${p.id}`} className={linkClass}>
            {p.name}
          </NavLink>
        ))}
      </nav>

      {/* <section>, not <main>: AppLayout already provides the page's <main> */}
      <section className="content-area">
        <Outlet />
      </section>
    </div>
  );
}