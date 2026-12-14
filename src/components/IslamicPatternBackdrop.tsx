import React from "react";
import type { UkhuwwahThemeOption } from "../theme/ukhuwwahTheme";

/**
 * Adaptive subtle Islamic geometric Rub el Hizb & Arabesque star-lattice
 * background watermark that dynamically adapts to the active Soft Autumn theme.
 */
export const IslamicPatternBackdrop: React.FC<{
  theme: UkhuwwahThemeOption;
}> = ({ theme }) => {
  const patternId = `nyantri_islamic_lattice_${theme.id}`;
  const secondaryColor = theme.isLight ? theme.accentDark : theme.highlight;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
      style={{ background: theme.bgGradient }}
    >
      <svg
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
        style={{ opacity: theme.patternOpacity }}
      >
        <defs>
          <pattern
            id={patternId}
            width="120"
            height="120"
            patternUnits="userSpaceOnUse"
          >
            {/* Outer Octagonal Rub el Hizb frame */}
            <rect
              x="24"
              y="24"
              width="72"
              height="72"
              rx="4"
              fill="none"
              stroke={theme.patternColor}
              strokeWidth="1.15"
            />
            <rect
              x="24"
              y="24"
              width="72"
              height="72"
              rx="4"
              transform="rotate(45 60 60)"
              fill="none"
              stroke={theme.patternColor}
              strokeWidth="1.15"
            />

            {/* Inner rosette & star-and-cross connectors */}
            <circle
              cx="60"
              cy="60"
              r="22"
              fill="none"
              stroke={secondaryColor}
              strokeWidth="0.95"
              strokeDasharray="3 3"
            />
            <path
              d="M60 12 L68 38 L94 26 L82 52 L108 60 L82 68 L94 94 L68 82 L60 108 L52 82 L26 94 L38 68 L12 60 L38 52 L26 26 L52 38 Z"
              fill="none"
              stroke={theme.patternColor}
              strokeWidth="0.85"
            />

            {/* Corner arabesque cross connectors for seamless tile tessellation */}
            <circle
              cx="0"
              cy="0"
              r="14"
              fill="none"
              stroke={secondaryColor}
              strokeWidth="0.9"
            />
            <circle
              cx="120"
              cy="0"
              r="14"
              fill="none"
              stroke={secondaryColor}
              strokeWidth="0.9"
            />
            <circle
              cx="0"
              cy="120"
              r="14"
              fill="none"
              stroke={secondaryColor}
              strokeWidth="0.9"
            />
            <circle
              cx="120"
              cy="120"
              r="14"
              fill="none"
              stroke={secondaryColor}
              strokeWidth="0.9"
            />
            <circle cx="60" cy="60" r="3.2" fill={secondaryColor} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
};
