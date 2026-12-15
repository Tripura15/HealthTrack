import React from 'react';
import { Activity, Share2, Stethoscope, User } from 'lucide-react';

export default function Header({ viewMode, onChangeViewMode, onCopyShareLink }) {
  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="brand-group">
          <div className="brand-icon" aria-hidden="true">
            <Activity size={24} />
          </div>
          <div>
            <h1 className="brand-title">HealthTrack</h1>
            <p className="brand-subtitle">
              Patient Symptom Tracking &amp; Clinical Review Dashboard
            </p>
          </div>
        </div>

        <div className="mode-controls">
          <div className="mode-pill-group" role="group" aria-label="View mode">
            <button
              type="button"
              className={`mode-btn ${viewMode === 'patient' ? 'active' : ''}`}
              onClick={() => onChangeViewMode('patient')}
            >
              <User size={15} />
              Patient Mode
            </button>
            <button
              type="button"
              className={`mode-btn ${viewMode === 'provider' ? 'active' : ''}`}
              onClick={() => onChangeViewMode('provider')}
            >
              <Stethoscope size={15} />
              Provider Review
            </button>
          </div>

          <button
            type="button"
            className="share-btn"
            onClick={onCopyShareLink}
            title="Copy read-only provider review link for this patient"
          >
            <Share2 size={15} />
            Share with Provider
          </button>
        </div>
      </div>
    </header>
  );
}
