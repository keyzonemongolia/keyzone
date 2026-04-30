// KeyZone SVG Bracket Logo — matches the original logo's gradient colors
// Left bracket: blue (#2196F3) → purple (#7B1FA2)
// Right bracket: pink/red (#E91E8C) → orange (#FF5722) → yellow (#FFC107)

interface KeyZoneLogoProps {
  height?: number;
  className?: string;
}

export function KeyZoneBrackets({ height = 40, className = "" }: KeyZoneLogoProps) {
  const w = height * 0.55;
  return (
    <svg
      width={w * 2 + height * 0.3}
      height={height}
      viewBox="0 0 110 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        {/* Left bracket gradient: blue → purple */}
        <linearGradient id="leftGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2196F3" />
          <stop offset="50%" stopColor="#7B1FA2" />
          <stop offset="100%" stopColor="#9C27B0" />
        </linearGradient>
        {/* Right bracket gradient: pink → orange → yellow */}
        <linearGradient id="rightGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E91E8C" />
          <stop offset="50%" stopColor="#FF5722" />
          <stop offset="100%" stopColor="#FFC107" />
        </linearGradient>
      </defs>

      {/* Left bracket { */}
      <path
        d="M38 8 C28 8 22 14 22 22 L22 32 C22 38 18 40 14 40 C18 40 22 42 22 48 L22 58 C22 66 28 72 38 72"
        stroke="url(#leftGrad)"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Right bracket } */}
      <path
        d="M72 8 C82 8 88 14 88 22 L88 32 C88 38 92 40 96 40 C92 40 88 42 88 48 L88 58 C88 66 82 72 72 72"
        stroke="url(#rightGrad)"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

export function KeyZoneFullLogo({ height = 40, className = "" }: KeyZoneLogoProps) {
  return (
    <span className={`flex items-center gap-2 ${className}`}>
      <KeyZoneBrackets height={height} />
      <span
        style={{ fontSize: height * 0.52, fontWeight: 900, letterSpacing: "-0.02em" }}
        className="text-white leading-none"
      >
        Key<span
          style={{
            background: "linear-gradient(135deg, #7B1FA2 0%, #E91E8C 50%, #FF5722 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >Zone</span>
      </span>
    </span>
  );
}
