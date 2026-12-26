import React from 'react';

interface LoadingScreenProps {
  progress: number;
}

export default function LoadingScreen({ progress }: LoadingScreenProps) {
  return (
    <div className="loading-screen" role="status" aria-live="polite">
      <img
        src="/orbi.png"
        alt="Orbi, your purple octopus guide"
        className="loading-orbi-img"
      />
      <h1 className="loading-title">ORBI – My Universe</h1>
      <p className="loading-subtitle">
        Getting your magical space world ready… {Math.round(progress)}%
      </p>
      <div className="loading-bar-track" aria-label="Loading progress">
        <div
          className="loading-bar-fill"
          style={{ width: `${Math.min(100, Math.max(8, progress))}%` }}
        />
      </div>
      <p className="loading-privacy">
        🔒 Your creations stay safely on this device.
      </p>
    </div>
  );
}
