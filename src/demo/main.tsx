import { createRoot } from "react-dom/client";
import DemoApp from "./DemoApp";
import { initLang } from "../lib/i18n";
import "../index.css";

// Escolhe o idioma antes do primeiro desenho (preferência salva ou do navegador).
initLang();

createRoot(document.getElementById("root")!).render(<DemoApp />);
