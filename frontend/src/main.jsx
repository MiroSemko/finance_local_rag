import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { QueryHistoryProvider } from "./context/QueryHistoryContext.jsx";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <QueryHistoryProvider>
        <App />
      </QueryHistoryProvider>
    </BrowserRouter>
  </React.StrictMode>
);
