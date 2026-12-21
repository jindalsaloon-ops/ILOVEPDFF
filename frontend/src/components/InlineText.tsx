import { Fragment, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

const TOKEN_RE = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;
const LINK_RE = /^\[([^\]]+)\]\(([^)]+)\)$/;

/**
 * Tiny, safe inline renderer used by blog content and long-form pages.
 * Supports **bold** and [label](/internal-path) — no HTML injection.
 */
export function InlineText({ text }: { text: string }) {
  const parts = text.split(TOKEN_RE).filter((part) => part.length > 0);
  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return <strong key={index}>{part.slice(2, -2)}</strong>;
        }
        const link = LINK_RE.exec(part);
        if (link) {
          const [, label, href] = link;
          if (href.startsWith('/')) {
            return (
              <Link key={index} to={href}>
                {label}
              </Link>
            );
          }
          const external = /^https?:\/\//i.test(href);
          return (
            <a key={index} href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
              {label}
            </a>
          );
        }
        return <Fragment key={index}>{part}</Fragment>;
      })}
    </>
  );
}

export function InlineParagraph({ text, className }: { text: string; className?: string }): ReactNode {
  return (
    <p className={className}>
      <InlineText text={text} />
    </p>
  );
}
