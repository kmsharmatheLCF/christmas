'use client';

import React, { useEffect, useState } from 'react';
import { Music2, Pause, Play, Volume2, VolumeX } from 'lucide-react';

export function MusicDock() {
  const [music, setMusic] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(35);
  const [musicPrompt, setMusicPrompt] = useState(false);

  useEffect(() => {
    if (!music) return;
    const AudioCtor = window.AudioContext;
    if (!AudioCtor) return;
    const context = new AudioCtor();
    const notes = [
      523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46, 523.25, 659.25, 783.99, 1046.5,
    ];
    let step = 0;

    const playNote = () => {
      if (context.state === 'suspended') {
        void context
          .resume()
          .then(() => setMusicPrompt(false))
          .catch(() => setMusicPrompt(true));
      }
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = notes[step % notes.length];
      gain.gain.setValueAtTime(0, context.currentTime);
      gain.gain.linearRampToValueAtTime(
        muted ? 0 : Math.max(0.0001, volume / 1000),
        context.currentTime + 0.035
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 1.5);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 1.55);
      step++;
    };

    playNote();
    let resume: (() => void) | undefined;
    if (context.state === 'suspended') {
      setMusicPrompt(true);
      resume = () => {
        void context
          .resume()
          .then(() => setMusicPrompt(false))
          .catch(() => setMusicPrompt(true));
      };
      window.addEventListener('pointerdown', resume, { once: true });
      window.addEventListener('keydown', resume, { once: true });
    }

    const interval = window.setInterval(playNote, 850);
    return () => {
      window.clearInterval(interval);
      if (resume) {
        window.removeEventListener('pointerdown', resume);
        window.removeEventListener('keydown', resume);
      }
      void context.close();
    };
  }, [music, muted, volume]);

  return (
    <>
      <div className="music-dock">
        <button
          className="music-main"
          onClick={() => {
            setMusic(!music);
            setMusicPrompt(false);
          }}
          aria-label={music ? 'Pause music' : 'Play music'}
        >
          {music ? <Pause size={16} /> : <Play size={16} />}
        </button>
        <div className="music-info">
          <span>{music ? 'NOW PLAYING' : 'MUSIC PAUSED'}</span>
          <strong>{music ? 'A Winter’s Waltz' : 'A little Christmas music?'}</strong>
        </div>
        <button
          className="mute-button"
          onClick={() => setMuted(!muted)}
          aria-label={muted ? 'Unmute' : 'Mute'}
        >
          {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
        </button>
        <input
          aria-label="Volume"
          type="range"
          min="0"
          max="100"
          value={volume}
          onChange={(e) => setVolume(+e.target.value)}
          style={{ '--range': `${volume}%` } as React.CSSProperties}
        />
        <div className="music-bars" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>
        {musicPrompt && (
          <span className="music-toast">
            Tap anywhere to enable music <Music2 size={14} />
          </span>
        )}
      </div>
    </>
  );
}
