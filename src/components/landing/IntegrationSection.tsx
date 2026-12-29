import { track } from "../../siteAnalytics";
import { useState } from "react";
import CodeBlock from "./CodeBlock";
import Icon from "./Icons";
import { DOCS_URL, INSTALL } from "./landingData";
import SetupVideo from "./SetupVideo";

const frameworks = {
  "Vite": "import.meta.env.VITE_CHAT_ENDPOINT",
  "Next.js": "process.env.NEXT_PUBLIC_CHAT_ENDPOINT",
  "Create React App": "process.env.REACT_APP_CHAT_ENDPOINT",
};

const reactApp = `import Flotchat from "./components/Flotchat";

export default function App() {
  return (
    <>
      {/* Your existing page */}
      <Flotchat />
    </>
  );
}`;

const nextLayout = `import Flotchat from "../components/Flotchat";

export default function RootLayout({
  children,
}: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Flotchat />
      </body>
    </html>
  );
}`;

export default function IntegrationSection() {
  const [framework, setFramework] = useState<keyof typeof frameworks>("Vite");
  const endpoint = frameworks[framework];
  const variable = endpoint.split(".").pop();
  const isNext = framework === "Next.js";
  const sourceDir = isNext ? "" : "src/";
  const startCommand = framework === "Create React App" ? "npm start" : "npm run dev";
  const snippet = `${isNext ? '"use client";\n\n' : ""}import { ChatBot } from "flotchat";
import "flotchat/style.css";
import myBusinessContext from "../data/flotchatContext";

export default function Flotchat() {
  return (
    <ChatBot
      endpoint={${endpoint}}
      context={myBusinessContext}
    />
  );
}`;

  return (
    <section id="integration" aria-label="Chat widget setup" className="integration">
      <SetupVideo />
      <div className="integration-code" id="setup-guide">
        <div className="setup-intro">
          <h2>Set up Flotchat</h2>
          <p>
            Run <code>{INSTALL}</code> in your project folder. If the starter files
            don’t appear, run <code>npx flotchat</code>. Choose your framework to see the TypeScript examples.
          </p>
        </div>
        <div className="switcher" role="group" aria-label="Choose a framework">
          {(Object.keys(frameworks) as (keyof typeof frameworks)[]).map((name) => (
            <button type="button" key={name} aria-pressed={name === framework} aria-controls="setup-steps"
              onClick={() => {
                setFramework(name);
                track(name === "Vite" ? "vite" : name === "Next.js" ? "next" : "cra");
              }}>{name}</button>
          ))}
        </div>
        <ol className="examples" id="setup-steps" aria-label={`${framework} setup steps`}>
          <li>
            <h3>Connect your chat API</h3>
            <p>
              Add your chat API’s POST URL to <code>.env.local</code> in your project root.
              Keep your AI provider’s key on the server.
            </p>
            <CodeBlock title=".env.local" code={`${variable}=/api/chat`} />
          </li>
          <li>
            <h3>Describe your product</h3>
            <p>
              Replace the course example with public details like pricing or opening hours.
              The widget sends these details to your server as <code>context</code>.
            </p>
            <CodeBlock title={`${sourceDir}data/flotchatContext.ts`} code={'export default "Our design course runs for six weeks.";'} />
          </li>
          <li>
            <h3>Configure the widget</h3>
            <p>
              In the generated component, replace the <code>apiKey</code> prop with <code>endpoint</code>.{" "}
              {isNext
                ? <>Keep <code>"use client"</code> at the top so the chat runs in the browser.</>
                : <>{framework} reads the URL from <code>{framework === "Vite" ? "import.meta.env" : "process.env"}</code>.</>}
            </p>
            <CodeBlock title={`${sourceDir}components/Flotchat.tsx`} code={snippet} />
          </li>
          <li>
            <h3>{isNext ? "Add chat to the root layout" : "Add chat to your app"}</h3>
            <p>
              {isNext
                ? <>Place <code>&lt;Flotchat /&gt;</code> after <code>{"{children}"}</code> in the App Router layout. If you use <code>src/</code>, keep the layout, component and data files there.</>
                : <>Import the widget into your existing app. Render <code>&lt;Flotchat /&gt;</code> once alongside your page content to show the floating button.</>}
            </p>
            <CodeBlock title={isNext ? "app/layout.tsx" : "src/App.tsx"} code={isNext ? nextLayout : reactApp} />
          </li>
        </ol>
        <div className="setup-check">
          <p>Restart your dev server with <code>{startCommand}</code>. Open the chat and ask about a detail you added in step 2. Your API can return a reply like <code>{'{"reply":"Six weeks."}'}</code>.</p>
          <a href={DOCS_URL} target="_blank" rel="noreferrer">
            Read the documentation <Icon name="external" size={15} />
          </a>
        </div>
      </div>
    </section>
  );
}
