'use client';

import { useEffect, useRef, useState } from 'react';

type Props = {
  src: string;
  poster?: string;
  lazy?: boolean;
  className?: string;
  label?: string;
};

const isReal = (v?: string) => Boolean(v) && !String(v).startsWith('PASTE_');

export default function AutoVideo({ src, poster, lazy = false, className = '', label = 'Video' }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const pausedByUser = useRef(false);
  const [allowed, setAllowed] = useState(false);
  const [load, setLoad] = useState(!lazy);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAllowed(isReal(src) && !reduce && conn?.saveData !== true);
  }, [src]);

  useEffect(() => {
    if (!lazy || !wrap.current) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setLoad(true);
          io.disconnect();
        }
      },
      { rootMargin: '400px' }
    );
    io.observe(wrap.current);
    return () => io.disconnect();
  }, [lazy]);

  useEffect(() => {
    const v = vid.current;
    if (!v || !allowed || !load) return;
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;
    const play = () => {
      if (!pausedByUser.current) v.play().catch(() => {});
    };
    const onPlaying = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onVis = () => (document.hidden ? v.pause() : play());
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : v.pause()), { threshold: 0.2 });
    v.addEventListener('canplay', play);
    v.addEventListener('playing', onPlaying);
    v.addEventListener('pause', onPause);
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pointerdown', play, { once: true });
    window.addEventListener('touchstart', play, { once: true, passive: true });
    io.observe(v);
    play();
    return () => {
      v.removeEventListener('canplay', play);
      v.removeEventListener('playing', onPlaying);
      v.removeEventListener('pause', onPause);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pointerdown', play);
      window.removeEventListener('touchstart', play);
      io.disconnect();
    };
  }, [allowed, load]);

  const toggle = () => {
    const v = vid.current;
    if (!v) return;
    if (v.paused) {
      pausedByUser.current = false;
      setPaused(false);
      v.play().catch(() => {});
    } else {
      pausedByUser.current = true;
      setPaused(true);
      v.pause();
    }
  };

  const showVideo = allowed && load && !failed;

  return (
    <div ref={wrap} className={`absolute inset-0 overflow-hidden bg-[#0A2540] ${className}`}>
      {isReal(poster) && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={poster}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          loading={lazy ? 'lazy' : 'eager'}
          decoding="async"
        />
      )}
      {showVideo && (
        <video
          ref={vid}
          src={src}
          poster={isReal(poster) ? poster : undefined}
          muted
          loop
          playsInline
          autoPlay
          preload={lazy ? 'auto' : 'metadata'}
          aria-label={label}
          onError={() => setFailed(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            playing ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
      {showVideo && (
        <button
          type="button"
          onClick={toggle}
          aria-label={paused ? 'Play video' : 'Pause video'}
          className="absolute bottom-4 left-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/50 text-white"
        >
          {paused ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
            </svg>
          )}
        </button>
      )}
    </div>
  );
}
