import { renderToString } from "react-dom/server";
import LandingPage from "./components/landing/LandingPage";
import { FAQ_ITEMS, GITHUB_URL, NPM_URL } from "./components/landing/landingData";

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareSourceCode",
      name: "Flot Chat",
      alternateName: "embidly",
      description: "A floating AI chat widget for React websites with custom endpoints and streaming replies.",
      programmingLanguage: "TypeScript",
      runtimePlatform: "React 18 or 19",
      license: "https://www.apache.org/licenses/LICENSE-2.0",
      codeRepository: GITHUB_URL,
      url: NPM_URL,
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQ_ITEMS.map(({ question, answer }) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    },
  ],
};

export function prerender(html: string) {
  const json = JSON.stringify(schema).replaceAll("<", "\\u003c");
  const markup = renderToString(<LandingPage />);
  let output = html
    .replace('<div id="root"></div>', () => `<div id="root">${markup}</div>`)
    .replace("</head>", () => `<script type="application/ld+json">${json}</script>\n  </head>`);

  // Only publish absolute site metadata when the deployment URL is known.
  const site = import.meta.env.VITE_SITE_URL?.trim();
  if (site) {
    const url = new URL(site);
    if (!["http:", "https:"].includes(url.protocol)) throw new Error("Expected an HTTP(S) VITE_SITE_URL");
    output = output
      .replaceAll('content="/flot-social.jpg"', `content="${url.origin}/flot-social.jpg"`)
      .replace("</head>", `<link rel="canonical" href="${url.origin}/" />\n    <meta property="og:url" content="${url.origin}/" />\n  </head>`);
  }
  return output;
}
