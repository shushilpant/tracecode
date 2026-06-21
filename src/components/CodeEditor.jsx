import { useRef, useEffect } from 'react';
import EditorImport from 'react-simple-code-editor';
import Prism from 'prismjs';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-java';
import 'prismjs/components/prism-c';
import 'prismjs/components/prism-cpp';
import 'prismjs/components/prism-csharp';
// syntax token colors come from our custom theme in index.css

// react-simple-code-editor ships a double-default under this bundler/runtime
const Editor = EditorImport.default || EditorImport;

const LINE_HEIGHT = 24;
const PAD = 16;

const GRAMMAR = {
  javascript: Prism.languages.javascript,
  python: Prism.languages.python,
  java: Prism.languages.java,
  c: Prism.languages.c,
  cpp: Prism.languages.cpp,
  csharp: Prism.languages.csharp,
};

export default function CodeEditor({ code, setCode, language, activeLine, errorLine, isReturn }) {
  const wrapRef = useRef(null);

  // keep the highlighted line in view while stepping
  useEffect(() => {
    if (!activeLine || !wrapRef.current) return;
    const top = PAD + (activeLine - 1) * LINE_HEIGHT;
    const el = wrapRef.current;
    if (top < el.scrollTop + 40 || top > el.scrollTop + el.clientHeight - 60) {
      el.scrollTo({ top: Math.max(0, top - el.clientHeight / 2), behavior: 'smooth' });
    }
  }, [activeLine]);

  const highlight = (c) => Prism.highlight(c, GRAMMAR[language] || Prism.languages.javascript, language);

  const hlLine = errorLine || activeLine;
  const hlClass = errorLine ? 'error' : isReturn ? 'return' : 'active';

  return (
    <div className="editor-wrap" ref={wrapRef}>
      <div className="editor-scroll">
        {hlLine > 0 && (
          <div
            className={`line-highlight ${hlClass}`}
            style={{ top: `${PAD + (hlLine - 1) * LINE_HEIGHT}px` }}
          />
        )}
        <Editor
          value={code}
          onValueChange={setCode}
          highlight={highlight}
          padding={PAD}
          className="editor-area"
          style={{ minHeight: '100%', position: 'relative', zIndex: 1, background: 'transparent' }}
        />
      </div>
    </div>
  );
}
