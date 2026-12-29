import { repository } from "../../../package.json";

export const GITHUB_URL = repository.url.replace(/^git\+/, "").replace(/\.git$/, "");
export const GITHUB_ISSUES_URL = GITHUB_URL + "/issues";
export const NPM_URL = "https://www.npmjs.com/package/flotchat";
export const AUTHOR_URL = "https://luckya.vercel.app/";
// Hide the tip link until a public creator profile is configured.
const coffeeProfile = import.meta.env.VITE_BUY_ME_A_COFFEE_URL?.trim();
export const COFFEE_URL = /^https:\/\/(?:www\.)?buymeacoffee\.com\/[a-z0-9_-]+\/?$/i.test(coffeeProfile ?? "")
  ? coffeeProfile
  : undefined;
export const DOCS_URL = GITHUB_URL + "#readme";
export const INSTALL = "npm install flotchat";

export const FAQ_ITEMS = [
  {
    question: "What is Flotchat and how do I install it?",
    answer: "Flotchat is a floating AI chat widget for React websites. Run npm install flotchat in your project folder, then connect the widget to your chat API.",
  },
  {
    question: "Which frameworks can I use?",
    answer: "The widget works with React 18 and 19. The optional npx flotchat setup command creates starter files for Vite, Next.js and Create React App in JavaScript or TypeScript.",
  },
  {
    question: "How do I connect my own API?",
    answer: "Set the endpoint prop to your chat route. The widget sends a POST request with the visitor’s message, your context and up to six recent messages. Return JSON with a reply field or stream text using server-sent events (SSE).",
  },
  {
    question: "Where should I put my API key?",
    answer: "Keep your provider key on your server and pass only the endpoint URL to the widget. Client-side environment variables are visible in the browser, so use direct keys only for local testing.",
  },
  {
    question: "Can the chatbot answer questions about my product?",
    answer: "Yes. Pass your public product information, FAQs and support guidelines through the context prop. If you use your own endpoint, make sure it includes that context in the instructions it sends to your AI provider.",
  },
  {
    question: "Can I use my own logo and colors?",
    answer: "Set the logo prop to an image URL for the launcher and chat header. Choose the light or dark theme, customize the greeting and suggestions, and override the widget’s CSS variables to match your site.",
  },
];
