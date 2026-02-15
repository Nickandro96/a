import React, { useMemo, useState } from 'react';
import Sidebar from './components/Sidebar';
import './App.css';

const questionBank = [
  {
    id: 'MDR-10.9',
    title: 'Comment la surveillance post-marché est-elle dimensionnée selon la classe du DM ?',
    objective: 'Vérifier que le PMS est proportionné au risque et à la classe du dispositif.',
    summary:
      'Le fabricant doit maintenir un PMS actif, documenté, alimenté par des données réelles et cohérent avec le CER.',
    article: 'MDR Article 83, 84, Annexe III',
    process: 'PMS / Vigilance',
    role: 'Fabricant + PRRC',
    criticality: 'Élevée',
    relatedIso: ['ISO 13485 §8.2.1', 'ISO 14971 §10'],
    expectedEvidence: [
      'Plan PMS version en vigueur',
      'Dernier PSUR / PMS Report',
      'Lien explicite PMS ↔ CER',
      'Actions CAPA issues du PMS'
    ]
  },
  {
    id: 'MDR-15.2',
    title: 'Le rôle réel du PRRC est-il démontré au-delà de la fiche de poste ?',
    objective: 'Confirmer l’effectivité du PRRC dans les décisions qualité/réglementaire.',
    summary:
      'Le PRRC doit être impliqué dans la libération, le suivi conformité et la vigilance avec des preuves datées.',
    article: 'MDR Article 15',
    process: 'Gouvernance réglementaire',
    role: 'PRRC / Direction',
    criticality: 'Moyenne',
    relatedIso: ['ISO 13485 §5.5', 'ISO 13485 §7.3'],
    expectedEvidence: [
      'Compte-rendus de revue signés',
      'Décisions qualité impliquant PRRC',
      'Matrice de délégation à jour'
    ]
  }
];

const responseOptions = [
  { key: 'conforme', label: 'Conforme', tone: 'ok' },
  { key: 'partiel', label: 'Partiel', tone: 'warn' },
  { key: 'non_conforme', label: 'Non conforme', tone: 'danger' },
  { key: 'na', label: 'N/A', tone: 'muted' }
];

const timelineColorMap = {
  conforme: 'green',
  partiel: 'orange',
  non_conforme: 'red',
  na: 'gray'
};

function App() {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [responses, setResponses] = useState({});
  const [notes, setNotes] = useState({});
  const [activeTab, setActiveTab] = useState('context');
  const [aiEnabled, setAiEnabled] = useState(true);
  const [expertMode, setExpertMode] = useState(false);
  const [inspectorSimulation, setInspectorSimulation] = useState(false);

  const currentQuestion = questionBank[questionIndex];
  const currentResponse = responses[currentQuestion.id] || null;

  const completion = Math.round((Object.keys(responses).length / questionBank.length) * 100);

  const conformityScore = useMemo(() => {
    const values = Object.values(responses);
    if (!values.length) return 100;

    const scoreMap = {
      conforme: 100,
      partiel: 60,
      non_conforme: 20,
      na: 100
    };

    const avg = values.reduce((acc, key) => acc + (scoreMap[key] || 0), 0) / values.length;
    return Math.round(avg);
  }, [responses]);

  const aiInsights = useMemo(() => {
    if (!aiEnabled) return [];

    const baseSuggestions = [
      'Ce que l’ON cherche réellement : cohérence entre déclaratif et preuve terrain.',
      'Document à demander : enregistrement daté montrant la mise en œuvre réelle du processus.',
      'Interviews recommandées : PRRC, RA manager, responsable vigilance.'
    ];

    if (currentResponse === 'partiel') {
      return [
        ...baseSuggestions,
        'Risque probable : NC mineure à majeure selon la répétabilité des écarts.',
        'Impact certification : demande d’actions correctives sous délai court.',
        'Question complémentaire : démontrer la traçabilité complète sur un cas réel.'
      ];
    }

    if (currentResponse === 'non_conforme') {
      return [
        ...baseSuggestions,
        'Risque probable : NC majeure avec escalade inspection possible.',
        'Impact patient : détection tardive des signaux faibles de sécurité.',
        'Action immédiate : vérifier cohérence PMS vs CER et preuves CAPA en cours.'
      ];
    }

    if (expertMode) {
      return [
        ...baseSuggestions,
        'Mode Inspecteur ON : angle mort classique = procédures valides mais non appliquées en routine.',
        'Piège réglementaire : indicateurs PMS sans seuil d’alerte objectivé.'
      ];
    }

    return baseSuggestions;
  }, [aiEnabled, currentResponse, expertMode]);

  const coherenceAlert = useMemo(() => {
    const values = Object.values(responses);
    const weakSignals = values.filter((r) => r === 'partiel' || r === 'non_conforme').length;

    if (weakSignals >= 2) {
      return 'Attention : plusieurs signaux faibles détectés, risque de sous-dimensionnement du système qualité.';
    }

    if (currentResponse === 'non_conforme') {
      return 'Alerte : incohérence probable entre maîtrise documentaire et exécution terrain.';
    }

    return null;
  }, [responses, currentResponse]);

  const handleResponse = (value) => {
    setResponses((prev) => ({ ...prev, [currentQuestion.id]: value }));
  };

  const goToQuestion = (index) => {
    if (index >= 0 && index < questionBank.length) {
      setQuestionIndex(index);
    }
  };

  return (
    <div className="app-container">
      <Sidebar />

      <main className="audit-layout">
        <header className="audit-header">
          <div>
            <h1>Audit MDR V3 — Dispositif implantable classe III</h1>
            <p>Progression {completion}% • Score conformité live {conformityScore}%</p>
          </div>

          <div className="header-controls">
            <span className={`criticality-badge ${currentQuestion.criticality.toLowerCase()}`}>
              Criticité : {currentQuestion.criticality}
            </span>

            <label className="switch-row">
              <input type="checkbox" checked={expertMode} onChange={(e) => setExpertMode(e.target.checked)} />
              Mode Expert
            </label>

            <label className="switch-row">
              <input type="checkbox" checked={aiEnabled} onChange={(e) => setAiEnabled(e.target.checked)} />
              IA ON/OFF
            </label>
          </div>
        </header>

        <section className="audit-main-grid">
          <div className="question-zone card">
            <div className="question-meta">{currentQuestion.id}</div>
            <h2>{currentQuestion.title}</h2>
            <p className="objective">Objectif réglementaire : {currentQuestion.objective}</p>
            <p className="summary">Résumé exigence MDR : {currentQuestion.summary}</p>

            <div className="response-grid">
              {responseOptions.map((option) => (
                <button
                  key={option.key}
                  type="button"
                  className={`response-btn ${option.tone} ${currentResponse === option.key ? 'active' : ''}`}
                  onClick={() => handleResponse(option.key)}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <label className="notes-label" htmlFor="notes">
              Observations terrain / Analyse auditeur / Points critiques
            </label>
            <textarea
              id="notes"
              className="notes-box"
              value={notes[currentQuestion.id] || ''}
              onChange={(e) => setNotes((prev) => ({ ...prev, [currentQuestion.id]: e.target.value }))}
              placeholder="Décrire faits observés, preuves collectées, impacts potentiels et recommandations."
            />

            <div className="navigation-row">
              <button type="button" onClick={() => goToQuestion(questionIndex - 1)} disabled={questionIndex === 0}>
                Précédent
              </button>
              <button
                type="button"
                onClick={() => goToQuestion(questionIndex + 1)}
                disabled={questionIndex === questionBank.length - 1}
              >
                Suivant
              </button>
            </div>
          </div>

          <aside className="copilot-panel card">
            <div className="tabs">
              <button
                type="button"
                className={activeTab === 'context' ? 'active' : ''}
                onClick={() => setActiveTab('context')}
              >
                Contexte
              </button>
              <button
                type="button"
                className={activeTab === 'copilot' ? 'active' : ''}
                onClick={() => setActiveTab('copilot')}
              >
                IA Copilot
              </button>
              <button
                type="button"
                className={activeTab === 'evidence' ? 'active' : ''}
                onClick={() => setActiveTab('evidence')}
              >
                Preuves
              </button>
            </div>

            {activeTab === 'context' && (
              <div className="tab-content">
                <p>
                  <strong>Article MDR :</strong> {currentQuestion.article}
                </p>
                <p>
                  <strong>Processus :</strong> {currentQuestion.process}
                </p>
                <p>
                  <strong>Rôle économique :</strong> {currentQuestion.role}
                </p>
                <p>
                  <strong>ISO liés :</strong> {currentQuestion.relatedIso.join(' • ')}
                </p>
              </div>
            )}

            {activeTab === 'copilot' && (
              <div className="tab-content">
                <div className="switch-row subtle">
                  <input
                    type="checkbox"
                    checked={inspectorSimulation}
                    onChange={(e) => setInspectorSimulation(e.target.checked)}
                    id="inspectorSimulation"
                  />
                  <label htmlFor="inspectorSimulation">Simulation audit ON (mode hostile)</label>
                </div>

                <ul>
                  {aiInsights.map((insight) => (
                    <li key={insight}>{insight}</li>
                  ))}
                </ul>

                {inspectorSimulation && (
                  <div className="inspector-box">
                    <p>Question ON simulée :</p>
                    <strong>“Montrez-moi la preuve terrain la plus récente contredisant votre procédure.”</strong>
                  </div>
                )}

                {coherenceAlert && <div className="alert-box">{coherenceAlert}</div>}
              </div>
            )}

            {activeTab === 'evidence' && (
              <div className="tab-content">
                <p>Documents attendus :</p>
                <ul>
                  {currentQuestion.expectedEvidence.map((doc) => (
                    <li key={doc}>{doc}</li>
                  ))}
                </ul>
                <button type="button" className="upload-btn">
                  Upload rapide (placeholder)
                </button>
              </div>
            )}
          </aside>
        </section>

        <footer className="timeline card">
          <div className="timeline-header">
            <h3>Timeline des questions</h3>
            <button type="button" className="print-btn">
              Générer rapport audit
            </button>
          </div>

          <div className="timeline-track">
            {questionBank.map((question, idx) => {
              const state = responses[question.id] || 'na';
              return (
                <button
                  key={question.id}
                  type="button"
                  className={`timeline-dot ${timelineColorMap[state]} ${idx === questionIndex ? 'current' : ''}`}
                  onClick={() => goToQuestion(idx)}
                  title={`${question.id} - ${state}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </footer>
      </main>
    </div>
  );
}

export default App;
