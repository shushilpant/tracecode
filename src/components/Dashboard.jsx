import { useState, useMemo } from 'react';
import { Search, Hash, Code2 } from 'lucide-react';
import { problems } from '../data/problems';

export default function Dashboard({ onSelectProblem }) {
  const [search, setSearch] = useState('');

  const filteredProblems = useMemo(() => {
    return problems.filter(p => 
      p.title.toLowerCase().includes(search.toLowerCase()) || 
      p.difficulty.toLowerCase().includes(search.toLowerCase())
    );
  }, [search]);

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="dashboard-hero">
          <h1>Master Algorithms with <span className="text-glow">CodeZero</span></h1>
          <p>Step-by-step interactive execution of the most essential LeetCode patterns.</p>
        </div>
        
        <div className="search-bar">
          <Search size={20} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search problems, topics, or difficulty..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="problems-grid">
        <div className="table-header">
          <div className="col-id"><Hash size={16}/></div>
          <div className="col-title">Title</div>
          <div className="col-diff">Difficulty</div>
          <div className="col-action"></div>
        </div>
        
        <div className="table-body">
          {filteredProblems.map((p, idx) => (
            <div key={p.id} className="problem-row animate-slide-up" style={{ animationDelay: `${idx * 0.05}s` }} onClick={() => onSelectProblem(p.id)}>
              <div className="col-id">{idx + 1}</div>
              <div className="col-title">{p.title}</div>
              <div className="col-diff">
                <span className={`diff-badge ${p.difficulty}`}>{p.difficulty}</span>
              </div>
              <div className="col-action">
                <button className="btn btn-ghost btn-sm">
                  <Code2 size={14} /> Solve
                </button>
              </div>
            </div>
          ))}
          {filteredProblems.length === 0 && (
            <div className="empty-state">
              No problems found matching "{search}"
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
