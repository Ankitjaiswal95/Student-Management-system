import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { FiBookOpen, FiGrid, FiMenu, FiPlus, FiUsers, FiX } from 'react-icons/fi';

const pageTitles = {
  '/': 'Overview',
  '/students': 'Students',
  '/students/new': 'Add student'
};

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const isEdit = /\/students\/[^/]+\/edit$/.test(location.pathname);
  const pageTitle = isEdit
    ? 'Edit student'
    : location.pathname.startsWith('/students/') && location.pathname !== '/students/new'
      ? 'Student profile'
      : pageTitles[location.pathname] || 'Overview';

  function closeSidebar() {
    setSidebarOpen(false);
  }

  return (
    <div className="app-shell">
      {sidebarOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={closeSidebar} />}
      <aside className={`sidebar ${sidebarOpen ? 'sidebar--open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><FiBookOpen /></div>
          <div className="brand-name">campusly<span>.</span><small>STUDENT PORTAL</small></div>
          <button className="icon-button sidebar-close" aria-label="Close navigation" onClick={closeSidebar}><FiX /></button>
        </div>
        <div className="nav-caption">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          <NavLink to="/" end onClick={closeSidebar}><FiGrid /><span>Overview</span></NavLink>
          <NavLink to="/students" onClick={closeSidebar}><FiUsers /><span>Students</span></NavLink>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <div className="note-icon"><FiBookOpen /></div>
            <strong>Everything in one place</strong>
            <p>Keep student records organized and up to date.</p>
            <NavLink to="/students/new" onClick={closeSidebar}>Add a student <span>↗</span></NavLink>
          </div>
          <div className="sidebar-footer">
            <div className="avatar avatar--admin">A</div>
            <div><strong>Administrator</strong><span>Campus manager</span></div>
            <span className="online-dot" aria-label="Online" />
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <button className="icon-button menu-button" aria-label="Open navigation" onClick={() => setSidebarOpen(true)}><FiMenu /></button>
          <div className="breadcrumb"><span>Workspace</span><i>/</i><strong>{pageTitle}</strong></div>
          <NavLink className="button button--primary topbar-cta" to="/students/new"><FiPlus /> Add student</NavLink>
        </header>
        <main className="page-content"><Outlet /></main>
      </div>
    </div>
  );
}
