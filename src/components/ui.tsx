import { type ComponentProps, type ReactNode, useId } from "react";

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  loading?: boolean;
};

const BUTTON_VARIANTS = {
  primary: "brut bg-brand-700 text-white hover:bg-brand-800 focus-visible:outline-brand-700",
  secondary: "brut bg-white text-ink hover:bg-brand-50 focus-visible:outline-ink",
  danger: "brut bg-danger text-white focus-visible:outline-danger",
  ghost: "text-ink hover:bg-brand-50 focus-visible:outline-ink",
} as const;

export function Button({ variant = "primary", loading, disabled, className, children, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cx(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2 text-sm font-bold",
        "focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60",
        BUTTON_VARIANTS[variant],
        className,
      )}
      {...props}
    >
      {loading && <Spinner className="size-4" />}
      {children}
    </button>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <svg className={cx("animate-spin", className)} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
      <path d="M4 12a8 8 0 0 1 8-8" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

type FieldProps = Omit<ComponentProps<"input">, "id"> & {
  label: string;
  error?: string;
  hint?: string;
};

export function Field({ label, error, hint, className, ...props }: FieldProps) {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cx(
          "block min-h-11 w-full rounded-xl border-2 bg-white px-3 py-2 text-base text-slate-900",
          "placeholder:text-slate-400 focus:border-brand-600 focus:outline-2 focus:outline-brand-600/30",
          error ? "border-danger" : "border-ink",
          className,
        )}
        {...props}
      />
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-sm text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type SelectProps = Omit<ComponentProps<"select">, "id"> & { label: string; error?: string };

export function Select({ label, error, className, children, ...props }: SelectProps) {
  const id = useId();
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <select
        id={id}
        aria-invalid={error ? true : undefined}
        className={cx(
          "block min-h-11 w-full rounded-xl border-2 bg-white px-3 py-2 text-base text-slate-900",
          "focus:border-brand-600 focus:outline-2 focus:outline-brand-600/30",
          error ? "border-danger" : "border-ink",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function Alert({ tone = "error", children }: { tone?: "error" | "success" | "info"; children: ReactNode }) {
  const tones = {
    error: "bg-white text-danger border-danger",
    success: "bg-brand-100 text-ink border-ink",
    info: "bg-white text-ink border-ink",
  } as const;
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cx("rounded-xl border-2 px-4 py-3 text-sm font-medium", tones[tone])}>
      {children}
    </div>
  );
}

export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div className={cx("rounded-3xl border-2 border-ink bg-white p-6 shadow-card", className)} {...props} />;
}

export function PageSpinner() {
  return (
    <div className="flex min-h-dvh items-center justify-center text-brand-700" role="status" aria-label="Chargement">
      <Spinner className="size-8" />
    </div>
  );
}
