import { useState } from 'react';
import './styles/components.css';
import Dashboard from './components/Dashboard';
import Workspace from './components/Workspace';
import { problems } from './data/problems';

export default function App() {
  const [view, setView] = useState('dashboard');
  const [problemId, setProblemId] = useState(problems[0].id);

  if (view === 'dashboard') {
    return (
      <div className="app">
        <Dashboard onSelectProblem={(id) => { 
          setProblemId(id); 
          setView('workspace'); 
        }} />
      </div>
    );
  }

  return (
    <Workspace 
      key={problemId} 
      problemId={problemId} 
      onBack={() => setView('dashboard')} 
    />
  );
}
