import { AlertTriangle, XCircle, Info, Lightbulb, Cpu, CheckCircle2 } from 'lucide-react';

const ICONS = {
  error: <XCircle size={15} className="lint-icon" color="#fca5a5" />,
  warn: <AlertTriangle size={15} className="lint-icon" color="#fcd34d" />,
  info: <Info size={15} className="lint-icon" color="#93c5fd" />,
  hint: <Lightbulb size={15} className="lint-icon" color="#c4b5fd" />,
};

export default function CodeAssistPanel({ analysis }) {
  if (!analysis) return <div className="viz-empty">Edit your code to get live analysis and hints.</div>;
  const { signals = [], algorithm, complexity } = analysis;
  const clean = signals.length === 0;

  return (
    <div className="panel">
      {algorithm && (
        <div className="algo-card">
          <div className="panel-h" style={{ marginBottom: 6 }}><Cpu size={13} /> Semantic Engine</div>
          <div className="algo-name">{algorithm.name}</div>
          <div className="algo-note">{algorithm.note}</div>
          {complexity && <div className="complexity">⏱ Time: {complexity.time}</div>}
          {complexity?.note && <div className="algo-note" style={{ marginTop: 8 }}>💡 {complexity.note}</div>}
        </div>
      )}

      <div className="panel-h">Code Assist</div>
      {clean && (
        <div className="lint" style={{ borderLeft: '3px solid var(--success)' }}>
          <CheckCircle2 size={15} className="lint-icon" color="#6ee7b7" />
          <div>No issues detected. Your logic looks complete — run it to confirm the result.</div>
        </div>
      )}
      {signals.map((s, i) => (
        <div key={i} className={`lint ${s.severity}`}>
          {ICONS[s.severity] || ICONS.info}
          <div>
            <div>{s.message}</div>
            {s.line != null && <div className="lint-line">line {s.line}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}
