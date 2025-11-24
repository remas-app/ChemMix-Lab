import React from 'react';

export type HazardLevel = 'none' | 'warning' | 'danger';

interface HazardIconProps {
  level: HazardLevel;
  tooltip: string;
}

const HazardIcon: React.FC<HazardIconProps> = ({ level, tooltip }) => {
  let iconContent: React.ReactNode;
  let className: string;

  switch (level) {
    case 'danger':
      iconContent = '⚠️'; // Warning sign emoji
      className = 'bg-red-500 text-white';
      break;
    case 'warning':
      iconContent = '❗'; // Exclamation mark emoji
      className = 'bg-yellow-500 text-gray-800';
      break;
    default:
      return null;
  }

  return (
    <span
      className={`ml-2 inline-flex items-center justify-center h-6 w-6 rounded-full text-xs font-bold ${className}`}
      title={tooltip}
      aria-label={`Hazard: ${tooltip}`}
    >
      {iconContent}
    </span>
  );
};

export default HazardIcon;