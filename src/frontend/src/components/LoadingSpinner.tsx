interface LoadingSpinnerProps {
  message?: string;
}

export default function LoadingSpinner({
  message = "Loading…",
}: LoadingSpinnerProps) {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center bg-background gap-5"
      aria-live="polite"
      aria-label={message}
      data-ocid="app.loading_state"
    >
      {/* Spinner ring */}
      <div className="relative w-14 h-14">
        <svg
          className="animate-spin w-14 h-14"
          viewBox="0 0 56 56"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="28"
            cy="28"
            r="24"
            stroke="currentColor"
            strokeWidth="4"
            className="text-primary/20"
          />
          <path
            d="M28 4 a24 24 0 0 1 24 24"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            className="text-primary"
          />
        </svg>
      </div>
      <p className="text-sm font-medium text-muted-foreground">{message}</p>
    </div>
  );
}
