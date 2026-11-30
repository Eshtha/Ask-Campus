import { Link, useNavigate } from 'react-router-dom';
import { Bot, LogOut, Menu, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function PublicNav() {
  const { user } = useAuth();
  return (
    <nav className="nav">
      <Link className="brand" to="/">
        <span className="brand-mark"><Bot size={20} /></span>
        <span>AskCampus</span>
      </Link>
      <div className="nav-links">
        <a href="#features">Features</a>
        <a href="#how">How it works</a>
        <a href="#faq">FAQ</a>
      </div>
      <div className="nav-actions">
        {user ? (
          <Link className="btn btn-primary" to={user.role === 'admin' ? '/admin' : '/dashboard'}>Open app</Link>
        ) : (
          <>
            <Link className="btn btn-ghost" to="/login">Sign in</Link>
            <Link className="btn btn-primary" to="/register">Get started</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export function AppShell({ children, title, student = true }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = async () => {
    await logout();
    navigate('/');
  };
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand sidebar-brand" to={student ? '/dashboard' : '/admin'}>
          <span className="brand-mark"><Bot size={20} /></span>
          <span>AskCampus</span>
        </Link>
        <div className="sidebar-nav">
          {student ? (
            <>
              <Link to="/dashboard">Overview</Link>
              <Link to="/chat">AI Assistant</Link>
            </>
          ) : (
            <>
              <Link to="/admin">Overview</Link>
              <Link to="/admin/faqs">FAQs</Link>
              <Link to="/admin/categories">Categories</Link>
              <Link to="/admin/students">Students</Link>
              <Link to="/admin/conversations">Conversations</Link>
              <Link to="/admin/reports">Reports</Link>
            </>
          )}
        </div>
        <button className="sidebar-profile" onClick={handleLogout}>
          <span className="avatar"><User size={17} /></span>
          <span><strong>{user?.name}</strong><small>{user?.role}</small></span>
          <LogOut size={16} />
        </button>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" aria-label="Menu"><Menu size={20} /></button>
          <h1>{title}</h1>
        </header>
        <div className="main-content">{children}</div>
      </main>
    </div>
  );
}
