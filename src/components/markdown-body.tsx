import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

export function MarkdownBody({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "max-w-[68ch] text-[17px] leading-relaxed text-foreground/90",
        "[&>*+*]:mt-5",
        "[&_p]:font-sans",
        "[&_a]:text-accent [&_a]:underline [&_a]:underline-offset-4 [&_a]:decoration-accent/40 hover:[&_a]:decoration-accent",
        "[&_strong]:text-foreground [&_strong]:font-semibold",
        "[&_em]:italic [&_em]:font-serif",
        "[&_h2]:mt-12 [&_h2]:font-serif [&_h2]:text-3xl [&_h2]:tracking-tight",
        "[&_h3]:mt-8 [&_h3]:font-serif [&_h3]:text-2xl [&_h3]:tracking-tight",
        "[&_blockquote]:border-l-2 [&_blockquote]:border-accent [&_blockquote]:pl-5 [&_blockquote]:font-serif [&_blockquote]:italic [&_blockquote]:text-muted [&_blockquote]:text-xl",
        "[&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6",
        "[&_li]:my-1.5",
        "[&_hr]:my-10 [&_hr]:border-border",
        "[&_code]:rounded [&_code]:bg-muted-soft [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[0.9em] [&_code]:font-mono",
        className
      )}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  );
}
