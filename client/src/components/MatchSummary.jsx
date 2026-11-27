import { ArrowUpRight, Check, CheckCircle2, Target } from 'lucide-react';
import ScoreRing from './ScoreRing.jsx';

export default function MatchSummary({ analysis }) {
  const keywords = analysis.missingKeywords || [];

  return (
    <>
      <div className="section-heading">
        <div>
          <span className="eyebrow"><CheckCircle2 size={14} /> YOUR RESULTS</span>
          <h2>A clearer picture<span className="heading-period">.</span></h2>
          <p>Useful next steps, shaped around this role.</p>
        </div>
        <span className="saved-tag"><span className="saved-dot" /> SAVED TO YOUR HISTORY</span>
      </div>

      <div className="match-card">
        <div className="match-main">
          <div className="match-score-copy">
            <span className="eyebrow">YOUR RESUME MATCH</span>
            <h3>
              {analysis.jobTitle || 'Role match'}
              {analysis.companyName && <span> at {analysis.companyName}</span>}
            </h3>
            <p>A starting point for tailoring your experience to this opportunity.</p>
            <div className="match-confidence">
              <span><Check size={13} /> Matched against this job description</span>
            </div>
          </div>
          <ScoreRing score={analysis.atsScore} />
        </div>

        <div className="match-divider" />
        <div className="keyword-area">
          <div className="keyword-title">
            <div className="keyword-icon"><Target size={16} /></div>
            <div>
              <strong>Skills to bring forward</strong>
              <span>Relevant keywords to consider adding where they fit</span>
            </div>
          </div>
          <div className="keyword-pills">
            {keywords.length ? keywords.map((keyword, index) => (
              <span key={`${keyword}-${index}`} className="keyword-pill">
                {keyword}<ArrowUpRight size={11} />
              </span>
            )) : (
              <span className="keyword-none"><Check size={13} /> Nothing significant missing</span>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
