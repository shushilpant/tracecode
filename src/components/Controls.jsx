import { Play, Pause, StepForward, StepBack, RotateCcw, SkipBack, SkipForward } from 'lucide-react';

export default function Controls({
  stepIndex, total, isPlaying, speed,
  onPlay, onPause, onStep, onBack, onReset, onSeek, onSpeed, onFirst, onLast,
}) {
  const atStart = stepIndex <= 0;
  const atEnd = stepIndex >= total - 1;
  const disabled = total === 0;

  return (
    <div className="controls-bar">
      <div className="controls-cluster">
        <button className="btn-icon" onClick={onReset} disabled={disabled} title="Reset">
          <RotateCcw size={15} />
        </button>
        <button className="btn-icon" onClick={onFirst} disabled={disabled || atStart} title="First step">
          <SkipBack size={15} />
        </button>
        <button className="btn-icon" onClick={onBack} disabled={disabled || atStart} title="Step back">
          <StepBack size={15} />
        </button>
        <button
          className="btn btn-primary"
          style={{ width: 92 }}
          onClick={isPlaying ? onPause : onPlay}
          disabled={disabled || (atEnd && !isPlaying)}
        >
          {isPlaying ? <Pause size={15} /> : <Play size={15} />}
          {isPlaying ? 'Pause' : 'Play'}
        </button>
        <button className="btn-icon" onClick={onStep} disabled={disabled || atEnd} title="Step forward">
          <StepForward size={15} />
        </button>
        <button className="btn-icon" onClick={onLast} disabled={disabled || atEnd} title="Last step">
          <SkipForward size={15} />
        </button>
      </div>

      <input
        className="scrubber"
        type="range"
        min={0}
        max={Math.max(0, total - 1)}
        value={stepIndex < 0 ? 0 : stepIndex}
        onChange={(e) => onSeek(Number(e.target.value))}
        disabled={disabled}
      />
      <span className="step-counter">{total ? `${stepIndex + 1} / ${total}` : '— / —'}</span>

      <select className="speed-select" value={speed} onChange={(e) => onSpeed(Number(e.target.value))} title="Playback speed">
        <option value={1200}>0.5×</option>
        <option value={700}>1×</option>
        <option value={350}>2×</option>
        <option value={150}>4×</option>
      </select>
    </div>
  );
}
