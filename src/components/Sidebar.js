import React from 'react';
import './Sidebar.css';

const Sidebar = () => {
  return (
    <div className="sidebar">
      <h2>QARA Menu</h2>
      <ul>
        <li>Accueil</li>
        <li>Normes ISO</li>
        <li>MDR / FDA</li>
        <li>Réponses à l’audit</li>
        <li>Documentation type</li>
        <li>Rééducation</li>
        <li>Abonnement</li>
      </ul>
    </div>
  );
};

export default Sidebar;
