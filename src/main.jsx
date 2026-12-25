import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { startAnalytics } from "./lib/analytics.js";

createRoot(document.getElementById("root")).render(<App />);
startAnalytics();
