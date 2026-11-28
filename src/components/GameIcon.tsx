import React from 'react';
import {
  Castle,
  CircleDot,
  Coins,
  Droplets,
  FlaskConical,
  Heart,
  HeartPulse,
  Leaf,
  Palette,
  Snowflake,
  Sparkles,
  Sun,
  Zap,
} from 'lucide-react';

export type GameIconName =
  | 'nutritiousFood'
  | 'miracleFood'
  | 'ichMed'
  | 'fungalMed'
  | 'bioCure'
  | 'growthHormone'
  | 'fertilityDrops'
  | 'fish'
  | 'tropicalFish'
  | 'bubbles'
  | 'heater'
  | 'kelp'
  | 'coral'
  | 'castle'
  | 'chest'
  | 'anemone'
  | 'bugFrozen'
  | 'bugButton'
  | 'bugLook'
  | 'coins';

interface GameIconProps {
  name: GameIconName;
  size?: number;
  className?: string;
}

export const GameIcon: React.FC<GameIconProps> = ({ name, size = 22, className }) => {
  switch (name) {
    case 'nutritiousFood':
      return <Leaf size={size} className={className} color="#4ade80" strokeWidth={2.2} />;
    case 'miracleFood':
      return <Sparkles size={size} className={className} color="#fde047" strokeWidth={2.2} />;
    case 'ichMed':
      return <Droplets size={size} className={className} color="#38bdf8" strokeWidth={2.2} />;
    case 'fungalMed':
      return <FlaskConical size={size} className={className} color="#c084fc" strokeWidth={2.2} />;
    case 'bioCure':
      return <HeartPulse size={size} className={className} color="#5eead4" strokeWidth={2.2} />;
    case 'growthHormone':
      return <Zap size={size} className={className} color="#facc15" strokeWidth={2.2} />;
    case 'fertilityDrops':
      return (
        <Heart
          size={size}
          className={className}
          color="#f472b6"
          fill="#f472b6"
          strokeWidth={2}
        />
      );
    case 'heater':
      return <Sun size={size} className={className} color="#fbbf24" strokeWidth={2.2} />;
    case 'castle':
      return <Castle size={size} className={className} color="#cbd5e1" strokeWidth={2.1} />;
    case 'bugFrozen':
      return <Snowflake size={size} className={className} color="#7dd3fc" strokeWidth={2.2} />;
    case 'bugButton':
      return <CircleDot size={size} className={className} color="#93c5fd" strokeWidth={2.2} />;
    case 'bugLook':
      return <Palette size={size} className={className} color="#f9a8d4" strokeWidth={2.2} />;
    case 'coins':
      return <Coins size={size} className={className} color="#ffd54f" strokeWidth={2.2} />;
    case 'fish':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <path d="M5 12L1.5 8.5V15.5L5 12Z" fill="#38bdf8" stroke="#083344" strokeWidth="1.2" strokeLinejoin="round" />
          <ellipse cx="13" cy="12" rx="7.5" ry="5" fill="#fb923c" stroke="#083344" strokeWidth="1.3" />
          <path d="M10 7.5C11.5 4.8 14.5 5 15.5 7.5" fill="#38bdf8" stroke="#083344" strokeWidth="1.1" strokeLinejoin="round" />
          <circle cx="16.8" cy="11.2" r="1.3" fill="#ffffff" />
          <circle cx="17.1" cy="11.2" r="0.65" fill="#082f49" />
        </svg>
      );
    case 'tropicalFish':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <path d="M5.5 12L1.5 7.5L2.8 12L1.5 16.5L5.5 12Z" fill="#fde047" stroke="#083344" strokeWidth="1.2" strokeLinejoin="round" />
          <ellipse cx="13" cy="12" rx="7.2" ry="5.5" fill="#f472b6" stroke="#083344" strokeWidth="1.3" />
          <path d="M11 6.8V17.2M14.5 7.2V16.8" stroke="#fef08a" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="17" cy="11" r="1.3" fill="#ffffff" />
          <circle cx="17.3" cy="11" r="0.65" fill="#082f49" />
        </svg>
      );
    case 'bubbles':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <circle cx="9.5" cy="14.5" r="5" fill="#38bdf8" fillOpacity="0.28" stroke="#7dd3fc" strokeWidth="1.7" />
          <circle cx="8" cy="12.8" r="1.2" fill="#e0f2fe" />
          <circle cx="16.5" cy="8" r="3.4" fill="#38bdf8" fillOpacity="0.28" stroke="#7dd3fc" strokeWidth="1.6" />
          <circle cx="15.5" cy="6.8" r="0.8" fill="#e0f2fe" />
          <circle cx="16.8" cy="16.8" r="2.2" fill="#38bdf8" fillOpacity="0.28" stroke="#7dd3fc" strokeWidth="1.5" />
        </svg>
      );
    case 'kelp':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <path d="M8 21C7 17 10 14 8.5 10C7.5 7 9.5 4.5 9 3" stroke="#22c55e" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M14.5 21C15.5 17.5 13 14.5 14.5 11C15.5 8 14 5.5 15 4" stroke="#4ade80" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="6.2" cy="13.5" rx="2.3" ry="1.2" transform="rotate(-25 6.2 13.5)" fill="#4ade80" />
          <ellipse cx="17.2" cy="14" rx="2.3" ry="1.2" transform="rotate(25 17.2 14)" fill="#86efac" />
        </svg>
      );
    case 'coral':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M12 20V11M12 14C9.5 13.5 7.5 11.5 7.5 8.5V5.5M12 12C14.5 11.5 16.5 9.5 16.5 6.5V4.5M7.5 10C6 9.5 4.5 8 4.5 6M16.5 9C18 8.5 19.5 7 19.5 5.5"
            stroke="#fb7185"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M7 20H17" stroke="#f43f5e" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'chest':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <path d="M4 10C4 7.5 6 6 12 6C18 6 20 7.5 20 10V11H4V10Z" fill="#b45309" stroke="#fcd34d" strokeWidth="1.4" />
          <rect x="4" y="11" width="16" height="8" rx="2" fill="#92400e" stroke="#fcd34d" strokeWidth="1.4" />
          <rect x="10.2" y="10" width="3.6" height="4.2" rx="0.8" fill="#fde047" />
          <circle cx="12" cy="12" r="0.8" fill="#78350f" />
        </svg>
      );
    case 'anemone':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <path d="M12 20V13M12 16C9 14 7 10 6 6M12 16C10 12 9.5 8 10 4.5M12 16C14 12 14.5 8 14 4.5M12 16C15 14 17 10 18 6" stroke="#e879f9" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="6" cy="5.8" r="1.4" fill="#f9a8d4" />
          <circle cx="10" cy="4.4" r="1.4" fill="#f9a8d4" />
          <circle cx="14" cy="4.4" r="1.4" fill="#f9a8d4" />
          <circle cx="18" cy="5.8" r="1.4" fill="#f9a8d4" />
        </svg>
      );
  }
};
