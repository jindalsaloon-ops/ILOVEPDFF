import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { CATEGORY_BY_ID, type ToolMeta } from '../data/tools';

export function ToolCard({ tool }: { tool: ToolMeta }) {
  const category = CATEGORY_BY_ID[tool.category];
  const style = {
    '--accent': category.color,
    '--soft': category.soft,
  } as CSSProperties;
  const Icon = tool.icon;

  return (
    <Link to={`/tool/${tool.slug}`} className="tool-card" style={style}>
      <div className="tool-card-head">
        <span className="tool-icon" aria-hidden="true">
          <Icon size={24} strokeWidth={2.1} />
        </span>
        {tool.badge ? (
          <span className="tool-pill tool-pill-accent">{tool.badge}</span>
        ) : tool.popular ? (
          <span className="tool-pill">
            <Sparkles size={12} aria-hidden="true" /> Popular
          </span>
        ) : null}
      </div>
      <h3 className="tool-card-title">{tool.name}</h3>
      <p className="tool-card-desc">{tool.description}</p>
      <span className="tool-card-cta">
        Use tool <ArrowRight size={16} aria-hidden="true" />
      </span>
    </Link>
  );
}
