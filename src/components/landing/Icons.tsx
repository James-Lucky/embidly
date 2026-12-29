const symbols = {
  visitor: <><circle cx="12" cy="7.8" r="4" /><path d="M4.5 20.5v-1a7.5 5.3 0 0 1 15 0v1" /></>,
  server: <><rect x="2.75" y="3.5" width="18.5" height="7" rx="2.2" /><rect x="2.75" y="13.5" width="18.5" height="7" rx="2.2" /><path d="M6.5 7h.1m-.1 10h.1" strokeWidth="2.3" /></>,
  chat: <><path d="M20.8 11c0 4.5-3.9 8-8.8 8-1.4 0-2.6-.2-3.8-.7L3.5 20l1.2-4.3A7.5 7.5 0 0 1 3.2 11c0-4.5 3.9-8 8.8-8s8.8 3.5 8.8 8Z" /><path d="M8.5 11h.05m3.45 0h.05m3.45 0h.05" strokeWidth="2.1" /></>,
  routing: <><rect x="3" y="3" width="5.5" height="5.5" rx="1.4" /><rect x="15.5" y="15.5" width="5.5" height="5.5" rx="1.4" /><path d="M8.5 5.75h7a3.13 3.13 0 0 1 0 6.25h-7a3.13 3.13 0 0 0 0 6.25h7" /></>,
  models: <><path d="M12 2 2 7.5 12 13l10-5.5L12 2ZM2 12l10 5.5L22 12M2 16.5 12 22l10-5.5" /></>,
  coffee: <>
    <path d="M3.5 9h13v3.8A6.2 6.2 0 0 1 10.3 19h-.6a6.2 6.2 0 0 1-6.2-6.2V9Z" />
    <path d="M16.5 10h1.8a2.8 2.8 0 0 1 0 5.6h-2.4M3 21.5h15M7 6c1.4-1.6-1.4-2.4 0-4m5 4c1.4-1.6-1.4-2.4 0-4" />
  </>,
  menu: <path d="M3.5 8h17m-17 8h17" />,
  close: <path d="m5 5 14 14M5 19 19 5" />,
  copy: <><rect x="8.5" y="8.5" width="12" height="12.3" rx="2.4" /><path d="M15.5 5.5a2.4 2.4 0 0 0-2.4-2.4H5.6a2.4 2.4 0 0 0-2.4 2.4V13a2.4 2.4 0 0 0 2.4 2.4" /></>,
  check: <path d="m4 12 5.5 5.5L20 6.5" />,
  terminal: <path d="m4 6 6 6-6 6m9 0h7" />,
  arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
  external: <path d="M5 19 19 5M6 5h13v13" />,
  github: <path fill="currentColor" stroke="none" d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.24c-3.34.73-4.04-1.41-4.04-1.41-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.09-.73.09-.73 1.21.09 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.01 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.24 3.22c0 4.61-2.81 5.62-5.49 5.92.43.38.82 1.11.82 2.24v3.28c0 .32.22.7.83.58A12 12 0 0 0 12 .5Z" />,
};

export default function Icon({ name, size = 20 }: { name: keyof typeof symbols; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      {symbols[name]}
    </svg>
  );
}
