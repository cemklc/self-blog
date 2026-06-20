import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger";

const styles: Record<Variant, string> = {
  primary:
    "bg-foreground text-background hover:bg-accent disabled:opacity-60",
  secondary:
    "border border-border bg-background text-foreground hover:border-accent/60 hover:text-accent disabled:opacity-60",
  ghost: "text-muted hover:text-foreground",
  danger:
    "border border-red-200 dark:border-red-900 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30",
};

export function Button({
  variant = "primary",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium transition",
        styles[variant],
        className
      )}
    />
  );
}
