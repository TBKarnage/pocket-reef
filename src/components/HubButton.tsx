import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { soundEngine } from '../game/sound';

export const HubButton: React.FC = () => {
  const handleBackToHub = () => {
    soundEngine.playClick();
    try {
      const host = window.location.hostname;
      const isHubHost = host === 'games.burks.pro' || host.endsWith('.burks.pro');
      const cameFromHub =
        Boolean(document.referrer) &&
        new URL(document.referrer).origin === window.location.origin &&
        new URL(document.referrer).pathname === '/';

      const navigate = () => {
        if (isHubHost && cameFromHub) {
          window.history.back();
        } else if (isHubHost) {
          window.location.href = '/';
        } else {
          window.location.href = 'https://games.burks.pro/';
        }
      };

      const docWithTransition = document as Document & {
        startViewTransition?: (cb: () => void) => void;
      };
      if (isHubHost && cameFromHub && typeof docWithTransition.startViewTransition === 'function') {
        docWithTransition.startViewTransition(navigate);
      } else {
        navigate();
      }
    } catch {
      window.location.href = 'https://games.burks.pro/';
    }
  };

  return (
    <button
      type="button"
      className="hub-btn"
      onClick={handleBackToHub}
      aria-label="Back to Games Hub"
      title="Return to games.burks.pro"
    >
      <ArrowLeft size={14} strokeWidth={2.5} />
      <span>Hub</span>
    </button>
  );
};
