import { useEffect, useRef, useState, useCallback } from 'react';
import { HLSPlayer } from 'hls-engine';

/**
 * useHLSPlayer — React hook that manages an HLSPlayer instance.
 *
 * @param {string|null} src  — M3U8 URL to load (null = do nothing)
 * @param {object}      opts — HLSPlayer options
 */
export function useHLSPlayer(src, opts = {}) {
  const videoRef   = useRef(null);
  const playerRef  = useRef(null);

  const [levels,       setLevels]       = useState([]);
  const [currentLevel, setCurrentLevel] = useState(0);
  const [bandwidth,    setBandwidth]    = useState(0);
  const [buffered,     setBuffered]     = useState(0);
  const [state,        setState]        = useState('idle');
  const [error,        setError]        = useState(null);
  const [segments,     setSegments]     = useState(0);

  // Tick: update stats every 800ms
  useEffect(() => {
    const id = setInterval(() => {
      const p = playerRef.current;
      if (!p) return;
      setBandwidth(Math.round((p._loader?.bandwidth ?? 0) / 1000));
      setBuffered(parseFloat((p._bufMgr?.bufferedAhead() ?? 0).toFixed(1)));
      setCurrentLevel(p.currentLevel ?? 0);
      setState(p._state?.toLowerCase() ?? 'idle');
    }, 800);
    return () => clearInterval(id);
  }, []);

  // Create / destroy player when src or videoRef changes
  useEffect(() => {
    if (!videoRef.current || !src) return;

    setError(null);
    setLevels([]);
    setSegments(0);
    setState('loading');

    const player = new HLSPlayer(videoRef.current, {
      debug: false,
      maxBufferLength: 30,
      ...opts,
    });
    playerRef.current = player;

    player.on('manifest_loaded', () => {
      setLevels(player.levels);
    });

    player.on('level_switched', () => {
      setCurrentLevel(player.currentLevel);
    });

    player.on('frag_loaded', () => {
      setSegments(n => n + 1);
    });

    player.on('error', ({ fatal, details, error: err }) => {
      setError({ fatal, details, message: err?.message ?? String(err) });
      if (fatal) setState('error');
    });

    player.load(src);

    return () => {
      player.destroy();
      playerRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, videoRef.current]);

  const setLevel = useCallback((index) => {
    playerRef.current?.setLevel(index);
    setCurrentLevel(index ?? playerRef.current?.currentLevel ?? 0);
  }, []);

  return {
    videoRef,
    levels,
    currentLevel,
    bandwidth,
    buffered,
    state,
    error,
    segments,
    setLevel,
  };
}
