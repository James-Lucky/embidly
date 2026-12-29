interface PixelIconProps {
  size?: number;
  className?: string;
}

/** Berry pixel chat-bubble glyph (for Widget / Voice / Messaging) */
export function PixelChatIcon({ size = 28, className = "" }: PixelIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 10 10"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <path
        fill="#9d174d"
        d="M2 1h6v1h1v1h1v3H9v1H8v1H5v1H3v1H2V8H1V7H0V3h1V2h1V1Z"
      />
      <rect x="2" y="4" width="1" height="1" fill="#fdf2f8" />
      <rect x="4" y="4" width="1" height="1" fill="#fdf2f8" />
      <rect x="6" y="4" width="1" height="1" fill="#fdf2f8" />
    </svg>
  );
}

/** Indigo pixel braces glyph (for API / Proxy / SDK) */
export function PixelBracesIcon({ size = 28, className = "" }: PixelIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 10 10"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <path
        fill="#4f46e5"
        d="M2 1h2v1H3v2H2v2h1v2h1v1H2V7H1V6H0V4h1V3h1V1Zm4 0h2v2h1v1h1v2H9v1H8v2H6V8h1V6h1V4H7V2H6V1Z"
      />
      <rect x="4" y="4" width="2" height="2" fill="#c7d2fe" />
    </svg>
  );
}

/** Crimson pixel spark/terminal glyph (for CLI / Scaffolding / Studio) */
export function PixelTerminalIcon({ size = 28, className = "" }: PixelIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 10 10"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <rect x="0" y="1" width="10" height="8" fill="#be123c" />
      <rect x="1" y="2" width="8" height="6" fill="#fff1f2" />
      <path fill="#be123c" d="M2 3h1v1h1v1H3v1H2V5h1V4H2V3Zm3 3h3v1H5V6Z" />
    </svg>
  );
}

/** Moss pixel multi-node glyph (for Multi-LLM / Providers / Grounding) */
export function PixelNodesIcon({ size = 28, className = "" }: PixelIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 10 10"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <path
        fill="#3f6212"
        d="M3 1h4v1h1v1h1v4H8v1H7v1H3V8H2V7H1V3h1V2h1V1Z"
      />
      <rect x="3" y="3" width="1" height="1" fill="#ecfccb" />
      <rect x="6" y="3" width="1" height="1" fill="#ecfccb" />
      <rect x="4" y="6" width="2" height="1" fill="#ecfccb" />
    </svg>
  );
}

/** Crisp geometric rosette emblem inspired by woven editorial logos */
export function FlotchatRosette({
  size = 24,
  color = "currentColor",
  className = "",
}: {
  size?: number;
  color?: string;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      stroke={color}
      strokeWidth="1.6"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <circle cx="16" cy="16" r="3.2" />
      <ellipse cx="16" cy="16" rx="11.5" ry="5.5" transform="rotate(0 16 16)" />
      <ellipse cx="16" cy="16" rx="11.5" ry="5.5" transform="rotate(45 16 16)" />
      <ellipse cx="16" cy="16" rx="11.5" ry="5.5" transform="rotate(90 16 16)" />
      <ellipse cx="16" cy="16" rx="11.5" ry="5.5" transform="rotate(135 16 16)" />
    </svg>
  );
}
