import { ArrowRight, Sparkles } from 'lucide-react';

export default function BulletSuggestions({ suggestions }) {
  if (!suggestions.length) {
    return (
      <div className="empty-panel">
        <Sparkles size={19} />
        <strong>No bullet suggestions this time</strong>
        <span>Your resume may already be a close fit.</span>
      </div>
    );
  }

  return suggestions.map((suggestion, index) => (
    <article className="rewrite-card" key={`${suggestion.before}-${index}`}>
      <div className="rewrite-number">{String(index + 1).padStart(2, '0')}</div>
      <div className="rewrite-content">
        <div className="rewrite-before">
          <span className="rewrite-label">YOUR ORIGINAL</span>
          <p>{suggestion.before}</p>
        </div>
        <div className="rewrite-arrow"><ArrowRight size={16} /></div>
        <div className="rewrite-after">
          <span className="rewrite-label">A TAILORED OPTION</span>
          <p>{suggestion.after}</p>
        </div>
      </div>
    </article>
  ));
}
