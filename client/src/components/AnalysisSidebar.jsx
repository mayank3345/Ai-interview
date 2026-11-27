import { ArrowRight, FileText, History, Plus, ShieldCheck, Sparkles } from 'lucide-react';

const formatDate = (date) => new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
}).format(new Date(date));

function HistoryList({ analyses, activeId, onSelect }) {
  if (!analyses.length) {
    return <div className="history-empty">Your past analyses will<br />show up here.</div>;
  }

  return analyses.map((analysis) => (
    <button
      key={analysis.id}
      className={`history-item ${String(analysis.id) === String(activeId) ? 'selected' : ''}`}
      onClick={() => onSelect(analysis.id)}
    >
      <span className="history-file"><FileText size={15} /></span>
      <span className="history-label">
        <strong>{analysis.jobTitle}</strong>
        <small>{analysis.companyName || 'Company not specified'} · {formatDate(analysis.createdAt)}</small>
      </span>
      <span className="history-score">{analysis.atsScore}</span>
    </button>
  ));
}

export default function AnalysisSidebar({ analyses, activeId, onSelect, onNewAnalysis, user }) {
  return (
    <aside className="sidebar">
      <button onClick={onNewAnalysis} className="button button-dark sidebar-new">
        <Plus size={17} /> Start a new analysis
        <ArrowRight size={15} />
      </button>

      <div className="sidebar-heading"><span>YOUR WORKSPACE</span></div>
      <div className="sidebar-link active">
        <Sparkles size={16} /><span>Resume match</span><span className="nav-indicator" />
      </div>

      <div className="history-heading">
        <History size={15} /><span>RECENT ANALYSES</span><span className="history-count">{analyses.length}</span>
      </div>
      <div className="history-list">
        <HistoryList analyses={analyses} activeId={activeId} onSelect={onSelect} />
      </div>

      <div className="sidebar-bottom">
        <div className="credit-card">
          <div className="credit-icon"><Sparkles size={15} /></div>
          <div className="credit-text">
            <strong>{user?.creditsRemaining ?? '—'} analyses left</strong>
            <span>Keep preparing at your pace.</span>
          </div>
        </div>
        <div className="sidebar-foot">
          <span>PREPWISE <span className="brand-period">.</span> 2025</span>
          <span className="sidebar-foot-seal"><ShieldCheck size={13} /> PRIVATE BY DESIGN</span>
        </div>
      </div>
    </aside>
  );
}
