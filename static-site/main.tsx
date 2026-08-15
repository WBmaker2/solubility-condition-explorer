import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { SolubilityExplorer } from "../app/components/SolubilityExplorer";
import "../app/globals.css";
import "../app/styles/tokens.css";
import "../app/styles/shell.css";
import "../app/styles/experiment.css";
import "../app/styles/beaker.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <SolubilityExplorer />
  </StrictMode>,
);
