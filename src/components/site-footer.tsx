export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border/60">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-10 text-sm text-muted">
        <span>© {new Date().getFullYear()} Travels</span>
        <span className="font-serif italic">slow stories</span>
      </div>
    </footer>
  );
}
