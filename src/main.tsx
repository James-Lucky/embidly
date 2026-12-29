import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./index.css";
import LandingPage from "./components/landing/LandingPage";
import { startSiteAnalytics } from "./siteAnalytics";

startSiteAnalytics();
const root = document.getElementById("root")!;
const page = <StrictMode><LandingPage /></StrictMode>;

if (root.hasChildNodes()) {
  hydrateRoot(root, page);
} else {
  createRoot(root).render(page);
}
