import { useEffect, useRef, useState } from "react";
import FlotMark from "../chatbot/FlotMark";
import Hero from "./Hero";
import IntegrationSection from "./IntegrationSection";
import PlaygroundSection from "./PlaygroundSection";
import SupportDialog from "./SupportDialog";
import Icon from "./Icons";
import { AUTHOR_URL, COFFEE_URL, DOCS_URL, FAQ_ITEMS, GITHUB_ISSUES_URL, GITHUB_URL, NPM_URL } from "./landingData";
import "./LandingPage.css";

function Brand() {
  return <a className="brand" href="#home" aria-label="Flotchat home">
    <FlotMark onDark />Flotchat
  </a>;
}

function CoffeeLink() {
  if (!COFFEE_URL) return null;
  return (
    <a className="coffee-link" href={COFFEE_URL} target="_blank" rel="noopener noreferrer"
      aria-label="Buy me a coffee" title="Buy me a coffee">
      <Icon name="coffee" size={19} />
      <span>Buy me a coffee</span>
    </a>
  );
}

function Navigation() {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 981px)");
    function close() { setOpen(false); }
    function outside(event: Event) {
      if (!header.current?.contains(event.target as Node)) close();
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close();
        menu.current?.focus();
      }
    }
    desktop.addEventListener("change", close);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <header className="site-header" ref={header}
      onClick={(e) => { if (!menu.current?.contains(e.target as Node)) setOpen(false); }}>
      <div className="nav-inner">
        <button className="icon-button menu-toggle" type="button" ref={menu}
          aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}
          aria-controls="site-nav" onClick={() => setOpen(!open)}>
          <Icon name={open ? "close" : "menu"} size={24} />
        </button>
        <nav id="site-nav" className={open ? "open" : ""} aria-label="Primary">
          <a href="#how-it-works">How it works</a>
          <a href="#integration">Setup</a>
          <a href="#playground">Playground</a>
          <a href="#faq">FAQ</a>
          <CoffeeLink />
          <a className="mobile-github" href={GITHUB_URL} target="_blank" rel="noreferrer"
            aria-label="Flotchat on GitHub"><Icon name="github" size={22} /></a>
        </nav>
        <Brand />
        <div className="nav-actions">
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" aria-label="Flotchat on GitHub"
            title="GitHub" className="icon-button"><Icon name="github" size={22} /></a>
          <CoffeeLink />
          <SupportDialog />
        </div>
      </div>
    </header>
  );
}

export default function LandingPage() {
  useEffect(() => {
    // In client-only builds the browser can look for the fragment before React mounts.
    if (!window.location.hash || window.scrollY) return;
    const target = document.getElementById(window.location.hash.slice(1));
    target?.scrollIntoView({ behavior: "instant" });
  }, []);

  return (
    <div className="landing" id="home">
      <a href="#main-content" className="skip">Skip to content</a>
      <Navigation />
      <main id="main-content">
        <Hero />
        <IntegrationSection />
        <PlaygroundSection />
        <section id="faq" className="faq section-wrap" aria-labelledby="faq-title">
          <h2 id="faq-title" className="section-title">Frequently asked questions</h2>
          {FAQ_ITEMS.map(({ question, answer }) => (
            <details key={question} name="faq">
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </section>
      </main>
      <footer className="footer">
        <div className="shell">
          <div className="footer-main">
            <div className="footer-intro">
              <Brand />
              <p>A floating chat widget for React, powered by your own API.</p>
              <CoffeeLink />
            </div>
            <nav aria-label="Product">
              <h2>Product</h2>
              <a href="#how-it-works">How it works</a>
              <a href="#integration">Setup guide</a>
              <a href="#playground">Playground</a>
            </nav>
            <nav aria-label="Developers">
              <h2>Developers</h2>
              <a href={DOCS_URL}>Documentation</a>
              <a href={GITHUB_URL + "#props"}>API reference</a>
              <a href={NPM_URL}>npm package <Icon name="external" size={13} /></a>
            </nav>
            <nav aria-label="Help and community">
              <h2>Community</h2>
              <a href="#faq">FAQ</a>
              <a href={GITHUB_ISSUES_URL}>Report an issue</a>
              <a href={GITHUB_URL}><Icon name="github" size={16} /> GitHub</a>
            </nav>
          </div>
          <div className="footer-bottom">
            <p>© {new Date().getFullYear()} Flotchat. All rights reserved.</p>
            <nav aria-label="Legal">
              <a href="/terms.html">Terms and Conditions</a>
              <a href="/privacy.html">Privacy Policy</a>
            </nav>
            <a className="credit" href={AUTHOR_URL} target="_blank" rel="noreferrer">
              Built by Lucky <Icon name="external" size={14} />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
