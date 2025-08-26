import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { PWAInstaller } from "./lib/notifications";

// Initialize PWA installer
PWAInstaller.init();

createRoot(document.getElementById("root")!).render(<App />);
