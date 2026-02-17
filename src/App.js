import React from 'react';
import Sidebar from './components/Sidebar';
import DashboardExecutive from './pages/DashboardExecutive';
import './App.css';

const normalizePath = (pathname) => {
  if (!pathname) {
    return '/';
  }

  const withoutTrailingSlash = pathname.replace(/\/+$/, '');
  return withoutTrailingSlash || '/';
};

const HomePage = () => (
  <>
    <h1>Bienvenue sur QARA Guide</h1>
    <p>Plateforme de conformité réglementaire prête à l'emploi.</p>
  </>
);

const NotFoundPage = () => (
  <>
    <h1>Page introuvable</h1>
    <p>La route demandée n'existe pas.</p>
  </>
);

const renderPage = (pathname) => {
  const route = normalizePath(pathname);

  if (route === '/') {
    return <HomePage />;
  }

  if (route === '/dashboard-executive') {
    return <DashboardExecutive />;
  }

  return <NotFoundPage />;
};

function App() {
  return (
    <div className="app-container">
      <Sidebar />
      <div className="content">{renderPage(window.location.pathname)}</div>
    </div>
  );
}

export default App;
