import { NavLink, Outlet } from "react-router-dom";

export default function Layout() {
  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__title">
          <h1>Local Finance RAG</h1>
          <p>Apple 10-K QA with MongoDB + Ollama</p>
        </div>
        <nav className="main-nav" aria-label="Primary">
          <NavLink to="/" end className="main-nav__link">
            Chat
          </NavLink>
          <NavLink to="/history" className="main-nav__link">
            History
          </NavLink>
        </nav>
      </header>
      <Outlet />
    </div>
  );
}
