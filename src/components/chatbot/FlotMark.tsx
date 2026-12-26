interface FlotMarkProps {
  size?: number;
  onDark?: boolean;
}

/** Shared by the landing page and the widget. The dots reveal the surface underneath. */
export default function FlotMark({ size = 32, onDark = false }: FlotMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 45"
      width={size}
      height={size * 45 / 48}
      className="chatbot-mark"
      aria-hidden="true"
    >
      <path
        fill={onDark ? "#dfbcff" : "#985cc9"}
        d="M38.2 14.6c-.1-.7.4-.9 1-.7 5 2.3 7.9 6.6 7.9 12.9 0 4.5-1.7 7.7-4.8 10.1 0 1.7.5 3.4 1.4 4.6.8 1.3-.1 2.5-1.6 2.2-3.3-.6-5.8-1.9-7.7-3.6-1.6.2-3.1.3-4.6.3-5.7 0-10.2-1.9-12.9-5.3-.5-.7-.2-1.2.6-1.2h.7c13.1 0 20.2-6.8 20.2-18 0-.5-.1-.9-.2-1.3Z"
      />
      <path
        fill={onDark ? "#fff" : "#2d163b"}
        fillRule="evenodd"
        d="M18 1C6.5 1 1 6.6 1 16c0 5.2 1.9 8.8 5.5 11.3.4 2-.4 4-1.4 5.5-.8 1.3.2 2.5 1.8 2.1 3.7-.8 6.1-2.1 8.3-4.2 1 .1 2 .2 3 .2 11.5 0 17.3-5 17.3-15S29.5 1 18 1Z
           M10.8 13.55a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 1 0 0-4.8Z
           M18.3 13.55a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 1 0 0-4.8Z
           M25.8 13.55a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 1 0 0-4.8Z"
      />
    </svg>
  );
}
