import { isPrim, isRef, nodeOf, kindOf, shortStr, primStr, followList, isPointerName } from '../utils/values';

export default function Visualizer({ step }) {
  if (!step) {
    return <div className="viz-empty">Press <b style={{ margin: '0 4px' }}>Run</b> to trace your code and watch the data come alive.</div>;
  }
  const heap = step.heap || {};
  const frames = step.callStack && step.callStack.length ? step.callStack : [{ func: 'main', line: step.line, vars: step.scopes?.[0]?.vars || {} }];

  return (
    <div className="panel">
      {step.retVal !== undefined && step.event === 'return' && (
        <div className="viz-card" style={{ borderColor: 'rgba(16,185,129,0.4)' }}>
          <div className="viz-card-h"><span className="viz-fn" style={{ color: 'var(--success)' }}>return value</span></div>
          <Value value={step.retVal} heap={heap} />
        </div>
      )}
      {[...frames].reverse().map((frame, idx) => (
        <FrameCard key={idx} frame={frame} heap={heap} isTop={idx === 0} depth={frames.length - idx} />
      ))}
    </div>
  );
}

function FrameCard({ frame, heap, isTop, depth }) {
  const entries = Object.entries(frame.vars || {});
  const scalars = entries.filter(([, v]) => isPrim(v));
  const structures = entries.filter(([, v]) => !isPrim(v) && nodeOf(v, heap));

  // primitive int vars used as array pointers
  const pointers = scalars
    .filter(([n, v]) => Number.isInteger(v.prim) || isPointerName(n))
    .map(([n, v]) => ({ name: n, value: v.prim }));

  // object-ref vars -> id, for linked-list / tree pointer tags
  const refVars = {};
  for (const [n, v] of entries) {
    if (isRef(v)) { (refVars[v.ref] ||= []).push(n); }
  }

  return (
    <div className={`viz-card ${isTop ? 'frame-top' : ''} animate-slide-up`}>
      <div className="viz-card-h">
        <span className="viz-fn">{frame.func}()</span>
        <span className="viz-line">line {frame.line}{depth > 1 ? ` · depth ${depth}` : ''}</span>
      </div>

      {scalars.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {scalars.map(([n, v]) => (
            <span key={n} className="chip animate-pop-in"><span style={{ color: 'var(--accent-secondary)' }}>{n}</span> = {primStr(v.prim)}</span>
          ))}
        </div>
      )}

      {structures.map(([name, v]) => (
        <div key={name}>
          <div className="viz-var-label"><span style={{ color: 'var(--accent-secondary)' }}>{name}</span></div>
          <Value value={v} heap={heap} pointers={pointers} refVars={refVars} />
        </div>
      ))}
    </div>
  );
}

function Value({ value, heap, pointers = [], refVars = {} }) {
  const kind = kindOf(value, heap);
  const node = nodeOf(value, heap);
  if (kind === 'primitive') return <span className="mono">{shortStr(value, heap)}</span>;
  if (!node) return <span className="mono">null</span>;

  switch (kind) {
    case 'array': case 'list': return <ArrayView node={node} heap={heap} pointers={pointers} />;
    case 'map': return <MapView node={node} heap={heap} />;
    case 'set': return <SetView node={node} heap={heap} />;
    case 'linkedlist': return <LinkedListView head={value} heap={heap} refVars={refVars} />;
    case 'tree': return <TreeView value={value} heap={heap} />;
    case 'object': return <ObjectView node={node} heap={heap} />;
    default: return <span className="mono">{shortStr(value, heap)}</span>;
  }
}

function ArrayView({ node, heap, pointers }) {
  return (
    <div className="array-row">
      {node.items.map((item, i) => {
        const here = pointers.filter((p) => p.value === i);
        return (
          <div className="cell-wrap" key={i}>
            <div className="ptr-badges">
              {here.map((p, k) => <span key={p.name} className={`ptr-badge ${k % 2 ? 'alt' : ''}`}>{p.name}</span>)}
            </div>
            <div className={`cell ${here.length ? 'pointed' : ''}`}>{shortStr(item, heap, 2)}</div>
            <div className="cell-idx">{i}</div>
          </div>
        );
      })}
      {node.items.length === 0 && <span className="empty-note">empty</span>}
    </div>
  );
}

function MapView({ node, heap }) {
  if (node.entries.length === 0) return <span className="empty-note">empty map</span>;
  return (
    <div style={{ marginTop: 6 }}>
      {node.entries.map(([k, v], i) => (
        <div className="kv-row" key={i}>
          <span className="kv-key">{shortStr(k, heap, 2)}</span>
          <span className="kv-arrow">→</span>
          <span className="kv-val">{shortStr(v, heap, 2)}</span>
        </div>
      ))}
    </div>
  );
}

function SetView({ node, heap }) {
  if (node.items.length === 0) return <span className="empty-note">empty set</span>;
  return <div style={{ marginTop: 6 }}>{node.items.map((x, i) => <span className="chip" key={i}>{shortStr(x, heap, 2)}</span>)}</div>;
}

function LinkedListView({ head, heap, refVars }) {
  const chain = followList(head, heap);
  if (chain.length === 0) return <span className="empty-note">null</span>;
  return (
    <div className="ll-row">
      {chain.map((n, i) => {
        const tags = refVars[n.id] || [];
        return (
          <div className="ll-node" key={i}>
            <div className={`ll-box ${tags.length ? 'pointed' : ''}`}>
              {tags.length > 0 && <span className="ll-ptrtag">{tags.join(', ')}</span>}
              {shortStr(n.val, heap, 2)}
            </div>
            {n.cycleTo !== undefined ? (
              <span className="ll-cycle">↺ back to #{n.cycleTo}</span>
            ) : i < chain.length - 1 ? (
              <span className="ll-arrow">→</span>
            ) : (
              <span className="ll-arrow">→ null</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

function TreeView({ value, heap }) {
  return <div className="tree"><TreeNodeView value={value} heap={heap} depth={0} /></div>;
}

function TreeNodeView({ value, heap, depth }) {
  if (!isRef(value)) return null;
  const node = nodeOf(value, heap);
  if (!node || node.kind !== 'object') return null;
  if (depth > 6) return <div className="tval">…</div>;
  const f = Object.fromEntries(node.fields);
  const hasChild = (f.left && isRef(f.left)) || (f.right && isRef(f.right));
  return (
    <div className="tnode">
      <div className="tval">{shortStr(f.val, heap, 1)}</div>
      {hasChild && (
        <div className="tchildren">
          <div className="tchild">{f.left && isRef(f.left) ? <TreeNodeView value={f.left} heap={heap} depth={depth + 1} /> : <div className="tval" style={{ opacity: 0.25 }}>·</div>}</div>
          <div className="tchild">{f.right && isRef(f.right) ? <TreeNodeView value={f.right} heap={heap} depth={depth + 1} /> : <div className="tval" style={{ opacity: 0.25 }}>·</div>}</div>
        </div>
      )}
    </div>
  );
}

function ObjectView({ node, heap }) {
  return (
    <div style={{ marginTop: 6 }}>
      <div className="viz-line" style={{ marginBottom: 4 }}>{node.className}</div>
      {node.fields.map(([k, v], i) => (
        <div className="kv-row" key={i}>
          <span className="kv-key">{k}</span>
          <span className="kv-arrow">:</span>
          <span className="kv-val">{shortStr(v, heap, 2)}</span>
        </div>
      ))}
    </div>
  );
}
