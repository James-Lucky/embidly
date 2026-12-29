import { useRef, useState } from "react";

export default function SetupVideo() {
  const player = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);

  function play() {
    const video = player.current;
    if (!video) return;
    setStarted(true);
    video.play().catch(() => setStarted(false));
    video.focus({ preventScroll: true });
  }

  return (
    <div className="walkthrough">
      <video
        ref={player}
        width="1920" height="1080"
        tabIndex={started ? 0 : -1}
        controls={started}
        playsInline
        preload="none"
        poster="/setup-poster.webp?v=2"
        src="/flot-chat-setup.mp4?v=2"
        aria-label="Install flotchat in a Vite React project and connect a chat endpoint with a sample response"
        onEnded={() => setStarted(false)}
        onError={() => setFailed(true)}
      >
        <track kind="captions" src="/flot-chat-setup.vtt?v=2" srcLang="en" label="English" />
      </video>
      {failed ? (
        <a className="video-play" href="/flot-chat-setup.mp4?v=2"><span>Open the setup video</span></a>
      ) : !started && (
        <button className="video-play" type="button" onClick={play} aria-label="Play the 39-second setup video">
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor">
            <path d="M4 3.3C4 2.3 5.1 1.7 6 2.2l11 6.7c.85.5.85 1.7 0 2.2L6 17.8c-.9.5-2-.1-2-1.1Z" />
          </svg>
        </button>
      )}
    </div>
  );
}
