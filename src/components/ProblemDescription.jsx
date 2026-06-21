export default function ProblemDescription({ problem }) {
  if (!problem) return null;
  return (
    <div className="prob-desc">
      <div className="flex items-center gap-2" style={{ marginBottom: 8 }}>
        <h2 style={{ margin: 0 }}>{problem.title}</h2>
        <span className={`pill ${problem.difficulty}`}>{problem.difficulty}</span>
      </div>
      <div className="desc-body">{problem.description}</div>
      <div className="panel-h">Examples</div>
      {problem.examples.map((ex, i) => (
        <div className="example-card hover-lift" key={i}>
          <div><span className="lbl">Input:</span> <span className="mono">{ex.input}</span></div>
          <div style={{ marginTop: 4 }}><span className="lbl">Output:</span> <span className="mono">{ex.output}</span></div>
          {ex.explanation && <div style={{ marginTop: 4, color: 'var(--text-muted)' }}>{ex.explanation}</div>}
        </div>
      ))}
    </div>
  );
}
