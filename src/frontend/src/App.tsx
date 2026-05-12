import { ErrorBoundary } from "@/components/ErrorBoundary";
import { RouterProvider } from "@tanstack/react-router";
import { Toaster } from "sonner";
import { router } from "./router";

export default function App() {
  return (
    <ErrorBoundary pageName="the application">
      <RouterProvider router={router} />
      <Toaster position="top-right" richColors closeButton />
    </ErrorBoundary>
  );
}
