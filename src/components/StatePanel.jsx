import { isPrim, shortStr, primStr } from '../utils/values';

function valClass(v) {
  if (!isPrim(v)) return '';
  const p = v.prim;
  if (p === null) return 'null';
  if (typeof p === 'number') return 'num';
  if (typeof p === 'boolean') return 'bool';
  if (typeof p === 'string') return 'str';
  return '';
}

export default function StatePanel({ step, prevStep }) {
  if (!step) return <div className="viz-empty">Variable state appears here while you step through the code.</div>;
  const heap = step.heap || {};
  const frame = step.callStack?.[step.callStack.length - 1] || step.scopes?.[0] || { vars: {} };
  const prevFrame = prevStep?.callStack?.[prevStep.callStack.length - 1];
  const prevVars = prevFrame && prevFrame.func === frame.func ? prevFrame.vars : {};

  const entries = Object.entries(frame.vars || {});

  return (
    <div className="panel">
      <div className="panel-section">
        <div className="panel-h">Local Variables · {frame.func}()</div>
        {entries.length === 0 && <div className="empty-note">no variables in scope yet</div>}
        {entries.map(([name, v]) => {
          const changed = JSON.stringify(prevVars[name]) !== JSON.stringify(v);
          return (
            <div key={name} className={`var-row ${changed ? 'changed' : ''}`}>
              <span className="var-name">{name}</span>
              <span className={`var-val ${valClass(v)}`}>{isPrim(v) ? primStr(v.prim) : shortStr(v, heap)}</span>
            </div>
          );
        })}
      </div>

      {step.callStack && step.callStack.length > 1 && (
        <div className="panel-section">
          <div className="panel-h">Call Stack · depth {step.callStack.length}</div>
          {[...step.callStack].reverse().map((f, i) => (
            <div key={i} className={`frame ${i === 0 ? 'top' : ''}`}>
              <div className="frame-head">
                <span className="frame-fn">{f.func}()</span>
                <span>line {f.line}</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {Object.entries(f.vars || {}).map(([n, v]) => (
                  <span key={n} className="chip" style={{ fontSize: '0.72rem' }}>{n}={isPrim(v) ? primStr(v.prim) : shortStr(v, heap, 1)}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {step.event === 'return' && step.retVal !== undefined && (
        <div className="panel-section">
          <div className="panel-h">Returned</div>
          <div className="var-row"><span className="var-name">↩</span><span className="var-val">{shortStr(step.retVal, heap)}</span></div>
        </div>
      )}
    </div>
  );
}
