import { InternetIdentityProvider } from "@caffeineai/core-infrastructure";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

BigInt.prototype.toJSON = function () {
  return this.toString();
};

declare global {
  interface BigInt {
    toJSON(): string;
  }
}

// Apply dark mode from localStorage before first paint (no flash)
const storedTheme = localStorage.getItem("studio_theme");
if (storedTheme === "light") {
  document.documentElement.classList.remove("dark");
} else {
  // Default to dark (Black+Gold theme)
  document.documentElement.classList.add("dark");
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000,
    },
  },
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <InternetIdentityProvider>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </InternetIdentityProvider>
  </React.StrictMode>,
);
