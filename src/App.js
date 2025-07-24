import React from 'react';
import Sidebar from './components/Sidebar';
import './App.css';

function App() {
  return (
    <div className="app-container">
      <Sidebar />
      <div className="content">
        <h1>Bienvenue sur QARA Guide</h1>
        <p>Plateforme de conformité réglementaire prête à l'emploi.</p>
      </div>
    </div>
  );
}

export default App;
