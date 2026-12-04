import { createRoot } from "react-dom/client";
import { PocketTracker } from "./components/pocket-share";
import "./app/globals.css";
import "./app/reference-console.css";
import "./app/pocket-share.css";

const root = document.getElementById("root");
if (!root) throw new Error("Pocket Sidekick could not open.");

createRoot(root).render(<PocketTracker />);

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  const worker = new URL("./sw.js", document.baseURI);
  void navigator.serviceWorker.register(worker).catch(error => {
    console.warn("Pocket Sidekick offline setup was unavailable.", error);
  });
}
