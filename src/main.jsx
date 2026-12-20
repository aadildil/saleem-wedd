import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { pageContent } from './content.js';
import './styles.css';

const tracks = {
  sad: { name: 'Sad Saleem', src: '/assets/sad-saleem.mp3' },
  patient: { name: 'Patient Saleem', src: '/assets/patient-saleem.mp3' },
  romantic: { name: 'Romantic Saleem', src: '/assets/romantic-saleem.mp3' },
  happy: { name: 'Lover Boy Saleem', src: '/assets/happy-saleem.mp3' },
};

function App() {
  const audioRef = useRef(null);
  const [mood, setMood] = useState('sad');
  const [muted, setMuted] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicBlocked, setMusicBlocked] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [entryOpen, setEntryOpen] = useState(true);

  const attemptPlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || muted) return false;
    try {
      await audio.play();
      setMusicPlaying(true);
      setMusicBlocked(false);
      return true;
    } catch {
      setMusicPlaying(false);
      setMusicBlocked(true);
      return false;
    }
  }, [muted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.src = tracks.sad.src;
    audio.load();
    // Attempt on arrival. Browsers may reject audible autoplay until a user gesture.
    attemptPlay();
  }, []); // initial load only

  useEffect(() => {
    document.body.dataset.theme = mood;
    const audio = audioRef.current;
    if (!audio) return;
    audio.src = tracks[mood].src;
    audio.load();
    if (!muted) attemptPlay();
  }, [mood]);

  useEffect(() => {
    const onFirstIntent = (event) => {
      if (muted || musicPlaying || entryOpen) return;
      if (event.type === 'click' && event.target.closest('a, video, input, select, textarea, button, .entry-gate')) return;
      attemptPlay();
      window.removeEventListener('click', onFirstIntent);
      window.removeEventListener('keydown', onFirstIntent);
    };
    window.addEventListener('click', onFirstIntent);
    window.addEventListener('keydown', onFirstIntent);
    return () => {
      window.removeEventListener('click', onFirstIntent);
      window.removeEventListener('keydown', onFirstIntent);
    };
  }, [attemptPlay, muted, musicPlaying, entryOpen]);

  useEffect(() => {
    const videos = [...document.querySelectorAll('video')];
    const pauseOthers = (event) => {
      const current = event.currentTarget;
      audioRef.current?.pause();
      setMusicPlaying(false);
      videos.forEach((video) => { if (video !== current) video.pause(); });
    };
    videos.forEach((video) => video.addEventListener('play', pauseOthers));
    return () => videos.forEach((video) => video.removeEventListener('play', pauseOthers));
  }, []);

  useEffect(() => {
    const onKey = (event) => { if (event.key === 'Escape') setPhoto(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const chooseMood = (next) => {
    if (next === 'mute') {
      setMuted(true);
      audioRef.current?.pause();
      setMusicPlaying(false);
      setMusicBlocked(false);
      return;
    }
    setMuted(false);
    setMood(next);
    const audio = audioRef.current;
    if (audio) { audio.src = tracks[next].src; audio.load(); audio.play().then(() => { setMusicPlaying(true); setMusicBlocked(false); }).catch(() => { setMusicPlaying(false); setMusicBlocked(true); }); }
  };

  const enterWebsite = () => {
    // A tiny synthesized pop/approval sound; does not start background music.
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        const context = new AudioContextClass();
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(660, context.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(990, context.currentTime + 0.09);
        gain.gain.setValueAtTime(0.0001, context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.16, context.currentTime + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.18);
        oscillator.connect(gain); gain.connect(context.destination);
        oscillator.start(); oscillator.stop(context.currentTime + 0.19);
        oscillator.onended = () => context.close();
      }
    } catch { /* The website still opens if sound is unavailable. */ }
    setEntryOpen(false);
  };

  const toggleMute = () => {
    if (!muted) {
      setMuted(true);
      audioRef.current?.pause();
      setMusicPlaying(false);
      setMusicBlocked(false);
    } else {
      setMuted(false);
      const audio = audioRef.current;
      if (audio) audio.play().then(() => { setMusicPlaying(true); setMusicBlocked(false); }).catch(() => setMusicBlocked(true));
    }
  };

  return <>
    <div className={entryOpen ? 'site-under-entry is-blurred' : 'site-under-entry'} onClick={(event) => {
      const shot = event.target.closest('.shot');
      if (shot) { const img = shot.querySelector('img'); if (img) setPhoto(img.src); }
    }} dangerouslySetInnerHTML={{ __html: pageContent }} />
    <aside className={`mood-dock${entryOpen ? ' is-blurred' : ''}`} aria-label="Saleem mood and music selector">
      <div className="mood-dock-head"><span>Choose Saleem's mood</span><span>{muted ? `${tracks[mood].name.toUpperCase()} · MUTED` : musicBlocked ? `${tracks[mood].name.toUpperCase()} · TAP TO PLAY` : tracks[mood].name.toUpperCase()}</span></div>
      <div className="mood-options">
        {Object.entries(tracks).map(([key, track], index) => <button key={key} className="mood-btn" type="button" aria-pressed={mood === key && !muted} onClick={() => chooseMood(key)}>{track.name}<small>{String(index + 1).padStart(2, '0')} · {['DEFAULT', 'CALM', 'LOVE', 'LOVE & LAUGHTER'][index]}</small></button>)}
        <button className="mood-btn mute" type="button" aria-pressed={muted} onClick={toggleMute}>{muted ? '♫ Turn music on' : '♫ Mute background music'}</button>
      </div>
    </aside>
    <audio ref={audioRef} preload="auto" loop />
    {entryOpen && <div className="entry-gate" role="dialog" aria-modal="true" aria-label="Tap Saleem to enter the wedding website"><button className="entry-face-button" type="button" onClick={enterWebsite} aria-label="Tap Saleem to enter"><img src="/assets/saleem-entry.png" alt="Saleem in his signature dark high-collar outfit" /></button></div>}
    {photo && <div className="modal open" role="dialog" aria-modal="true" onClick={() => setPhoto(null)}><button className="close" aria-label="Close" onClick={() => setPhoto(null)}>×</button><img src={photo} alt="Expanded photo" /></div>}
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
