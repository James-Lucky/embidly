import ArchitectureSection from "./ArchitectureSection";
import CopyButton from "./CopyButton";
import { INSTALL } from "./landingData";
import "./Hero.css";

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <h1 id="hero-title">Your website.<br />Now with <em>AI chat.</em></h1>
        <p>Add a floating AI chatbot to your React site. Connect your own API and answer questions about your product.</p>
        <CopyButton text={INSTALL} command />
      </div>
      <ArchitectureSection />
    </section>
  );
}
