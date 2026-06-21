import { Check } from 'lucide-react';

function lineText(code, line) {
  const lines = code.split('\n');
  return lines[line - 1] || '';
}

function matchBeat(beats, text) {
  for (let i = 0; i < beats.length; i++) {
    try {
      if (new RegExp(beats[i].match).test(text)) return i;
    } catch { /* invalid regex ignored */ }
  }
  return -1;
}

export default function GuidedPanel({ problem, code, steps, stepIndex }) {
  const beats = problem?.guided || [];
  if (beats.length === 0) return <div className="viz-empty">No guided walkthrough for this problem.</div>;

  const current = stepIndex >= 0 && steps[stepIndex] ? matchBeat(beats, lineText(code, steps[stepIndex].line)) : -1;

  const reached = new Set();
  for (let s = 0; s <= stepIndex && s < steps.length; s++) {
    const idx = matchBeat(beats, lineText(code, steps[s].line));
    if (idx >= 0) reached.add(idx);
  }

  return (
    <div className="panel">
      <div className="panel-h">Guided Walkthrough</div>
      <p className="algo-note" style={{ marginBottom: '1rem' }}>
        Step through the code — each stage of the algorithm lights up as the matching line runs.
      </p>
      {beats.map((b, i) => {
        const isCurrent = i === current;
        const isDone = reached.has(i) && !isCurrent;
        return (
          <div key={i} className={`beat ${isCurrent ? 'current' : ''} ${isDone ? 'done' : ''}`}>
            <div className="beat-num">{isDone ? <Check size={13} /> : i + 1}</div>
            <div>
              <div className="beat-title">{b.title}</div>
              <div className="beat-text">{b.text}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
