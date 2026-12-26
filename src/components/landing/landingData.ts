export const GITHUB_URL = "https://github.com/James-Lucky/embidly";
export const GITHUB_ISSUES_URL = GITHUB_URL + "/issues";
export const NPM_URL = "https://www.npmjs.com/package/embidly";
export const AUTHOR_URL = "https://luckya.vercel.app/";
export const DOCS_URL = GITHUB_URL + "#readme";
export const INSTALL = "npm install embidly";

export const FAQ_ITEMS = [
  {
    question: "What’s the difference between Flot Chat and embidly?",
    answer: "Flot Chat is the floating AI chat widget you see here. Embidly is the package you install from npm to add it to your React app.",
  },
  {
    question: "Which frameworks can I use?",
    answer: "The widget works with React 18 and 19. The optional npx embidly setup command creates starter files for Vite, Next.js and Create React App in JavaScript or TypeScript.",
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
