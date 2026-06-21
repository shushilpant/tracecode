import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Play, Code2, BookOpen, Boxes, ListTree, Compass, Sparkles, CircleCheck, CircleX, TriangleAlert, ArrowLeft } from 'lucide-react';
import CodeEditor from './CodeEditor';
import Controls from './Controls';
import Visualizer from './Visualizer';
import StatePanel from './StatePanel';
import GuidedPanel from './GuidedPanel';
import CodeAssistPanel from './CodeAssistPanel';
import ProblemDescription from './ProblemDescription';
import { problems, LANGUAGES } from '../data/problems';
import { runCode } from '../engine';
import { analyzeCode } from '../engine/semantic';
import { plain, resultsMatch } from '../utils/values';
import { generateTemplate } from '../utils/template';

export default function Workspace({ problemId, onBack }) {
  const [language, setLanguage] = useState('java');
  const problem = useMemo(() => problems.find((p) => p.id === problemId), [problemId]);

  // user-typed solutions, persisted across reloads / problem switches
  const [codeMap, setCodeMap] = useState(() => {
    try { return JSON.parse(localStorage.getItem('codezero:solutions') || '{}'); }
    catch { return {}; }
  });
  useEffect(() => {
    try { localStorage.setItem('codezero:solutions', JSON.stringify(codeMap)); }
    catch { /* storage full or unavailable — keep working in-memory */ }
  }, [codeMap]);
  const key = `${problemId}:${language}`;
  const code = codeMap[key] ?? generateTemplate(problem.starter[language], language);
  const setCode = (c) => setCodeMap((m) => ({ ...m, [key]: c }));

  const [steps, setSteps] = useState([]);
  const [error, setError] = useState(null);
  const [stepIndex, setStepIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(700);
  const [running, setRunning] = useState(false);
  const [loadMsg, setLoadMsg] = useState('');
  const [result, setResult] = useState(null); // pass | fail | error
  const [centerTab, setCenterTab] = useState('code');
  const [rightTab, setRightTab] = useState('visualize');

  const playRef = useRef(null);

  const resetTrace = useCallback(() => {
    setSteps([]); setError(null); setStepIndex(-1); setIsPlaying(false); setResult(null);
  }, []);

  const selectLanguage = (l) => { setLanguage(l); resetTrace(); };

  const analysis = useMemo(() => analyzeCode(code, language, problem), [code, language, problem]);

  const run = async () => {
    resetTrace();
    setRunning(true);
    setLoadMsg(language === 'python' ? 'Loading Python…' : '');
    const entry = { ...problem.entry[language], args: problem.testArgs };
    try {
      const res = await runCode(language, code, entry, (m) => setLoadMsg(m));
      setSteps(res.steps);
      setError(res.error);
      setStepIndex(0);
      setCenterTab('code');
      // evaluate correctness
      if (res.error) setResult('error');
      else {
        const lastRet = [...res.steps].reverse().find((s) => s.event === 'return' && s.retVal !== undefined);
        if (lastRet && problem.expected !== undefined) {
          const got = plain(lastRet.retVal, lastRet.heap);
          setResult(resultsMatch(got, problem.expected) ? 'pass' : 'fail');
        }
      }
    } catch (e) {
      setError({ message: String(e.message || e), line: 1, kind: 'fatal' });
      setResult('error');
    } finally {
      setRunning(false);
      setLoadMsg('');
    }
  };

  useEffect(() => {
    if (!isPlaying || stepIndex >= steps.length - 1) return undefined;
    playRef.current = setTimeout(() => {
      setStepIndex((i) => {
        const next = Math.min(i + 1, steps.length - 1);
        if (next >= steps.length - 1) setIsPlaying(false);
        return next;
      });
    }, speed);
    return () => clearTimeout(playRef.current);
  }, [isPlaying, stepIndex, steps.length, speed]);

  const cur = stepIndex >= 0 ? steps[stepIndex] : null;
  const prev = stepIndex > 0 ? steps[stepIndex - 1] : null;
  const errorLine = error && cur && stepIndex === steps.length - 1 ? error.line : null;
  const activeLine = cur ? cur.line : 0;

  const lintCount = analysis.signals.filter((s) => s.severity === 'error' || s.severity === 'warn').length;

  const RIGHT_TABS = [
    { id: 'visualize', label: 'Visualize', icon: <Boxes size={14} /> },
    { id: 'state', label: 'Variables', icon: <ListTree size={14} /> },
    { id: 'guided', label: 'Guided', icon: <Compass size={14} /> },
    { id: 'assist', label: 'Code Assist', icon: <Sparkles size={14} /> },
  ];

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand" style={{ cursor: 'pointer' }} onClick={onBack}>
          <button className="btn-icon" style={{ width: 34, height: 34, marginRight: '0.5rem' }}>
            <ArrowLeft size={16} />
          </button>
          <div className="brand-mark"><Code2 size={18} /></div>
          CodeZero
        </div>
        <div className="flex items-center gap-2">
          {running && <span className="loading-pill"><span className="spinner" />{loadMsg || 'Running…'}</span>}
          <select className="lang-select" value={language} onChange={(e) => selectLanguage(e.target.value)}>
            {LANGUAGES.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
          </select>
          <button className="btn btn-primary" onClick={run} disabled={running}>
            <Play size={15} /> Run
          </button>
        </div>
      </header>

      <div className="app-body animate-slide-up">
        <div className="workspace-row">
        {/* editor column */}
        <section className="center">
          <div className="prob-head">
            <h2>{problem.title}</h2>
            <span className={`pill ${problem.difficulty}`}>{problem.difficulty}</span>
            {result && (
              <span className={`result-badge ${result === 'pass' ? 'result-pass' : result === 'fail' ? 'result-fail' : 'result-run'}`}>
                {result === 'pass' ? <><CircleCheck size={14} /> Correct</>
                  : result === 'fail' ? <><CircleX size={14} /> Wrong answer</>
                  : <><TriangleAlert size={14} /> {error?.kind === 'syntax' ? 'Syntax error' : error?.kind === 'limit' ? 'Infinite loop' : 'Runtime error'}</>}
              </span>
            )}
          </div>

          <div className="tabs" style={{ justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: '0.25rem' }}>
              <div className={`tab ${centerTab === 'code' ? 'active' : ''}`} onClick={() => setCenterTab('code')}><Code2 size={14} /> Code</div>
              <div className={`tab ${centerTab === 'problem' ? 'active' : ''}`} onClick={() => setCenterTab('problem')}><BookOpen size={14} /> Problem</div>
            </div>
            {centerTab === 'code' && (
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="btn btn-ghost btn-sm" onClick={() => setCode(generateTemplate(problem.starter[language], language))}>Reset Template</button>
                <button className="btn btn-ghost btn-sm" onClick={() => setCode(problem.starter[language])}>Show Solution</button>
              </div>
            )}
          </div>

          {centerTab === 'code' ? (
            <CodeEditor
              code={code}
              setCode={(c) => { setCode(c); }}
              language={language}
              activeLine={activeLine}
              errorLine={errorLine}
              isReturn={cur?.event === 'return'}
            />
          ) : (
            <div style={{ flex: 1, overflow: 'auto' }}><ProblemDescription problem={problem} /></div>
          )}

          {error && (
            <div style={{ padding: '0.5rem 0.9rem', background: 'var(--danger-bg)', borderTop: '1px solid var(--danger)', color: 'var(--danger)', fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}>
              ✕ {error.message}{error.line ? ` (line ${error.line})` : ''}
            </div>
          )}

        </section>

        {/* inspector column */}
        <section className="side">
          <div className="tabs">
            {RIGHT_TABS.map((t) => (
              <div key={t.id} className={`tab ${rightTab === t.id ? 'active' : ''}`} onClick={() => setRightTab(t.id)}>
                {t.icon} {t.label}
                {t.id === 'assist' && lintCount > 0 && <span className="badge-count alert">{lintCount}</span>}
              </div>
            ))}
          </div>

          <div className="flex-1" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {rightTab === 'visualize' && <Visualizer step={cur} />}
            {rightTab === 'state' && <StatePanel step={cur} prevStep={prev} />}
            {rightTab === 'guided' && <GuidedPanel problem={problem} code={code} steps={steps} stepIndex={stepIndex} />}
            {rightTab === 'assist' && <CodeAssistPanel analysis={analysis} />}
          </div>

          <div className="console">
            <div className="console-h">Console</div>
            <pre>{cur?.stdout || <span style={{ color: 'var(--text-muted)' }}>— no output —</span>}</pre>
          </div>
        </section>
        </div>

        <Controls
          stepIndex={stepIndex}
          total={steps.length}
          isPlaying={isPlaying}
          speed={speed}
          onPlay={() => { if (stepIndex >= steps.length - 1) setStepIndex(0); setIsPlaying(true); }}
          onPause={() => setIsPlaying(false)}
          onStep={() => setStepIndex((i) => Math.min(i + 1, steps.length - 1))}
          onBack={() => setStepIndex((i) => Math.max(i - 1, 0))}
          onReset={() => { setStepIndex(0); setIsPlaying(false); }}
          onFirst={() => { setStepIndex(0); setIsPlaying(false); }}
          onLast={() => { setStepIndex(steps.length - 1); setIsPlaying(false); }}
          onSeek={(i) => { setStepIndex(i); setIsPlaying(false); }}
          onSpeed={setSpeed}
        />
      </div>
    </div>
  );
}
