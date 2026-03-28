import { useState } from 'react';
import { useHLSPlayer } from '../hooks/useHLSPlayer';
import './HLSVideoPlayer.css';

const SAMPLE_STREAMS = [
  { label: 'TRT 1 (Live)',    url: 'https://tv-trt1.medya.trt.com.tr/master.m3u8' },
  { label: 'Mux test (ABR)',  url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8' },
  { label: 'Apple fMP4',      url: 'https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_fmp4/master.m3u8' },
];

export function HLSVideoPlayer() {
  const [inputUrl, setInputUrl]   = useState(SAMPLE_STREAMS[0].url);
  const [activeUrl, setActiveUrl] = useState(SAMPLE_STREAMS[0].url);
  const [autoAbr,   setAutoAbr]   = useState(true);

  const {
    videoRef,
    levels,
    currentLevel,
    bandwidth,
    buffered,
    state,
    error,
    segments,
    setLevel,
  } = useHLSPlayer(activeUrl);

  function handleLoad() {
    const url = inputUrl.trim();
    if (url) setActiveUrl(url);
  }

  function handleQuality(idx) {
    if (idx === 'auto') {
      setAutoAbr(true);
      setLevel(null);
    } else {
      setAutoAbr(false);
      setLevel(Number(idx));
    }
  }

  const stateBadgeClass = `state-badge state-${state}`;

  return (
    <div className="hlsp-root">
      <header className="hlsp-header">
        <h1>hls-engine</h1>
        <p className="hlsp-subtitle">Powered by <code>hls-engine</code> — built from scratch</p>
      </header>

      {/* URL input */}
      <div className="hlsp-url-row">
        <input
          type="text"
          value={inputUrl}
          onChange={e => setInputUrl(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleLoad()}
          placeholder="https://example.com/stream/master.m3u8"
          spellCheck={false}
        />
        <button onClick={handleLoad}>Load</button>
      </div>

      {/* Sample stream shortcuts */}
      <div className="hlsp-samples">
        {SAMPLE_STREAMS.map(s => (
          <button
            key={s.url}
            className={activeUrl === s.url ? 'sample active' : 'sample'}
            onClick={() => { setInputUrl(s.url); setActiveUrl(s.url); }}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Video */}
      <div className="hlsp-video-wrap">
        <video ref={videoRef} controls playsInline />
        {state === 'loading' && (
          <div className="hlsp-overlay">
            <div className="hlsp-spinner" />
          </div>
        )}
      </div>

      {/* Error banner */}
      {error && (
        <div className={`hlsp-error ${error.fatal ? 'fatal' : ''}`}>
          {error.fatal ? '⛔ Fatal' : '⚠ Warning'} — {error.details}: {error.message}
        </div>
      )}

      {/* Stats row */}
      <div className="hlsp-stats">
        <div className="stat">
          <span className="stat-label">State</span>
          <span className={stateBadgeClass}>{state}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Bandwidth</span>
          <span className="stat-value">{bandwidth > 0 ? `${bandwidth} kbps` : '—'}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Buffered</span>
          <span className="stat-value">{buffered} s</span>
        </div>
        <div className="stat">
          <span className="stat-label">Level</span>
          <span className="stat-value">{levels.length > 0 ? `${currentLevel + 1} / ${levels.length}` : '—'}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Segments</span>
          <span className="stat-value">{segments}</span>
        </div>
      </div>

      {/* Quality selector */}
      {levels.length > 0 && (
        <div className="hlsp-quality">
          <span className="quality-label">Quality</span>
          <button
            className={autoAbr ? 'q-btn active' : 'q-btn'}
            onClick={() => handleQuality('auto')}
          >
            Auto
          </button>
          {levels.map(lvl => (
            <button
              key={lvl.index}
              className={!autoAbr && currentLevel === lvl.index ? 'q-btn active' : 'q-btn'}
              title={`${Math.round(lvl.bandwidth / 1000)} kbps`}
              onClick={() => handleQuality(lvl.index)}
            >
              {lvl.resolution ? `${lvl.resolution.height}p` : `${Math.round(lvl.bandwidth / 1000)}k`}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
