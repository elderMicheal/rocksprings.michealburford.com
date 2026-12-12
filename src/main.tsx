import React from "react";
import ReactDOM from "react-dom/client";
import "./styles/tokens.css";
import "./styles/global.css";
import "./styles/app.css";
import "./styles/front-page.css";
import "./styles/town-scene-page.css";
import { initializePublicationSnapshot } from "./adapters/publication-source";

const root = ReactDOM.createRoot(
  document.getElementById("root") as HTMLElement,
);

async function bootstrap() {
  try {
    await initializePublicationSnapshot();
    const { App } = await import("./App");
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>,
    );
  } catch (error) {
    console.error(error);
    root.render(
      <main className="reader-loading" role="alert">
        The Rock Springs website could not load.
      </main>,
    );
  }
}

void bootstrap();
