import Link from "next/link";

interface LogoProps {
  className?: string;
  inverted?: boolean;
}

export function Logo({ className = "", inverted = false }: LogoProps) {
  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-2.5 group focus:outline-none ${className}`}
    >
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm transition-transform duration-200 group-hover:scale-105">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-5 w-5"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
          <path d="M3 6h18" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
        <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-amber-500 ring-2 ring-background" />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-heading text-lg font-extrabold tracking-tight ${
            inverted ? "text-white" : "text-foreground"
          }`}
        >
          Bechedaw<span className="text-primary">.com</span>
        </span>
        <span
          className={`text-[10px] font-medium tracking-wide uppercase ${
            inverted ? "text-slate-300" : "text-muted-foreground"
          }`}
        >
          Verified Resale
        </span>
      </span>
    </Link>
  );
}
