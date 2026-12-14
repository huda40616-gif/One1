import React from "react";
import type { UkhuwwahThemeOption } from "../theme/ukhuwwahTheme";

interface MonolineColors {
  primary: string;
  secondary: string;
  strokeWidth?: number;
  dotRadius?: number;
}

/**
 * Geometric Monoline "nyantri" vector paths matching the brand wordmark.
 * Coordinate bounds: x = 14..234 (center 124), y = 14..110 (center 62).
 */
function buildMonolinePathsString({
  primary,
  secondary,
  strokeWidth = 9.2,
  dotRadius = 5,
}: MonolineColors): string {
  return `
    <g fill="none" stroke="${primary}" stroke-width="${strokeWidth}" stroke-linecap="butt" stroke-linejoin="round">
      <path d="M 18 74 V 31 A 13 13 0 0 1 44 31 V 74" />
      <circle cx="111" cy="55" r="15" />
      <line x1="126" y1="36" x2="126" y2="74" />
      <path d="M 141 74 V 52 A 12 12 0 0 1 165 52 V 74" />
      <path d="M 180 14 V 61 A 9 9 0 0 0 189 70 H 192" />
      <line x1="137" y1="27" x2="216" y2="27" />
      <path d="M 201 74 V 52 A 12 12 0 0 1 213 40 H 216" />
    </g>
    <g fill="none" stroke="${secondary}" stroke-width="${strokeWidth}" stroke-linecap="butt" stroke-linejoin="round">
      <path d="M 59 36 V 59 A 11 11 0 0 0 81 59 V 36" />
      <path d="M 81 59 V 95.5 A 10.5 10.5 0 0 1 60 95.5 A 10.5 10.5 0 0 1 70.5 85 H 216 A 13 13 0 0 0 229 72 V 36" />
    </g>
    <circle cx="229" cy="26.5" r="${dotRadius}" fill="${secondary}" />
  `;
}

const NyantriMonolineArtwork: React.FC<MonolineColors> = ({
  primary,
  secondary,
  strokeWidth = 8,
  dotRadius = 4.6,
}) => (
  <>
    <g
      fill="none"
      stroke={primary}
      strokeWidth={strokeWidth}
      strokeLinecap="butt"
      strokeLinejoin="round"
    >
      {/* First tall arch 'n' */}
      <path d="M 18 74 V 31 A 13 13 0 0 1 44 31 V 74" />
      {/* Geometric single-story 'a' */}
      <circle cx="111" cy="55" r="15" />
      <line x1="126" y1="36" x2="126" y2="74" />
      {/* Second x-height 'n' */}
      <path d="M 141 74 V 52 A 12 12 0 0 1 165 52 V 74" />
      {/* 't' vertical hook & extended crossbar */}
      <path d="M 180 14 V 61 A 9 9 0 0 0 189 70 H 192" />
      <line x1="137" y1="27" x2="216" y2="27" />
      {/* 'r' stem & curved shoulder */}
      <path d="M 201 74 V 52 A 12 12 0 0 1 213 40 H 216" />
    </g>

    <g
      fill="none"
      stroke={secondary}
      strokeWidth={strokeWidth}
      strokeLinecap="butt"
      strokeLinejoin="round"
    >
      {/* 'y' U-bowl */}
      <path d="M 59 36 V 59 A 11 11 0 0 0 81 59 V 36" />
      {/* Continuous loop from 'y' descender -> underline bar -> 'i' stem */}
      <path d="M 81 59 V 95.5 A 10.5 10.5 0 0 1 60 95.5 A 10.5 10.5 0 0 1 70.5 85 H 216 A 13 13 0 0 0 229 72 V 36" />
    </g>

    {/* Dot of 'i' aligned with 't' crossbar */}
    <circle cx="229" cy="26.5" r={dotRadius} fill={secondary} />
  </>
);

/**
 * Compact square SVG favicon & badge featuring the geometric monoline "nyantri" logo.
 */
export function buildThemeLogoSvg(theme: UkhuwwahThemeOption): string {
  const artwork = buildMonolinePathsString({
    primary: "#F7F3EA",
    secondary: theme.highlight,
    strokeWidth: 9.2,
    dotRadius: 5,
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108">
  <defs>
    <linearGradient id="nyBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${theme.accentDark}"/>
      <stop offset="100%" stop-color="${theme.accent}"/>
    </linearGradient>
  </defs>
  <rect width="108" height="108" rx="26" fill="url(#nyBg)"/>
  <rect x="4" y="4" width="100" height="100" rx="22" fill="none" stroke="rgba(255,248,232,0.28)" stroke-width="1.6"/>
  <g transform="translate(54,54) scale(0.4) translate(-124,-62)">
    ${artwork}
  </g>
</svg>`;
}

export function syncBrowserThemeBranding(theme: UkhuwwahThemeOption): void {
  if (typeof document === "undefined") return;
  try {
    const svg = buildThemeLogoSvg(theme);
    const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

    let iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!iconLink) {
      iconLink = document.createElement("link");
      iconLink.rel = "icon";
      document.head.appendChild(iconLink);
    }
    iconLink.type = "image/svg+xml";
    iconLink.href = dataUrl;

    let themeMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!themeMeta) {
      themeMeta = document.createElement("meta");
      themeMeta.name = "theme-color";
      document.head.appendChild(themeMeta);
    }
    themeMeta.content = theme.accentDark;

    // Sync CSS variables for global glassmorphism & readable native controls
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty("--nyantri-bg", theme.background);
    rootStyle.setProperty("--nyantri-glass", theme.surface);
    rootStyle.setProperty("--nyantri-glass-elevated", theme.surfaceElevated);
    rootStyle.setProperty("--nyantri-glass-reading", theme.surfaceReading);
    rootStyle.setProperty("--nyantri-glass-border", theme.glassBorder);
    rootStyle.setProperty("--nyantri-glass-shadow", theme.glassShadow);
    rootStyle.setProperty("--nyantri-highlight", theme.highlight);
    rootStyle.setProperty("--nyantri-accent", theme.accent);
    rootStyle.setProperty("--nyantri-select-bg", theme.isLight ? "#FAF6EE" : theme.canvasBg);
    rootStyle.setProperty("--nyantri-select-fg", theme.isLight ? "#2B2623" : "#F7F3EA");
  } catch {
    // ignore DOM errors
  }
}

/**
 * Geometric Monoline Logotype for "nyantri"
 * Adapts primary and highlight strokes cleanly to the active theme.
 */
export const NyantriLogotype: React.FC<{
  theme: UkhuwwahThemeOption;
  size?: "sm" | "md" | "lg";
  className?: string;
}> = ({ theme, size = "md", className = "" }) => {
  const heightCls =
    size === "lg"
      ? "h-14 sm:h-16"
      : size === "sm"
      ? "h-8 sm:h-9"
      : "h-11 sm:h-12";

  const primaryColor = theme.isLight ? theme.accentDark : theme.onBackground;
  const secondaryColor = theme.highlight;

  return (
    <svg
      viewBox="0 0 248 122"
      className={`${heightCls} w-auto select-none ${className}`}
      role="img"
      aria-label="Logotype nyantri"
    >
      <NyantriMonolineArtwork
        primary={primaryColor}
        secondary={secondaryColor}
        strokeWidth={8}
        dotRadius={4.6}
      />
    </svg>
  );
};

/**
 * Compact square Brand Logo Badge for Header & Desktop Navigation Rail
 */
export const NyantriBrandLogo: React.FC<{
  theme: UkhuwwahThemeOption;
  className?: string;
}> = ({ theme, className = "w-full h-full" }) => {
  return (
    <svg
      viewBox="0 0 108 108"
      className={className}
      role="img"
      aria-label="Logo nyantri"
    >
      <defs>
        <linearGradient id={`nyantriBg_${theme.id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={theme.accentDark} />
          <stop offset="100%" stopColor={theme.accent} />
        </linearGradient>
      </defs>
      <rect width="108" height="108" rx="24" fill={`url(#nyantriBg_${theme.id})`} />
      <rect
        x="3.5"
        y="3.5"
        width="101"
        height="101"
        rx="21"
        fill="none"
        stroke="rgba(255, 248, 232, 0.28)"
        strokeWidth="1.8"
      />
      <g transform="translate(54,54) scale(0.4) translate(-124,-62)">
        <NyantriMonolineArtwork
          primary="#F7F3EA"
          secondary={theme.highlight}
          strokeWidth={9.2}
          dotRadius={5}
        />
      </g>
    </svg>
  );
};
