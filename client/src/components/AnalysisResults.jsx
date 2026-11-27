import { useState } from 'react';
import { FileText, MessageCircle } from 'lucide-react';
import MatchSummary from './MatchSummary.jsx';
import BulletSuggestions from './BulletSuggestions.jsx';
import InterviewQuestions from './InterviewQuestions.jsx';

export default function AnalysisResults({ analysis }) {
  const [activeTab, setActiveTab] = useState('rewrites');
  const rewrites = analysis.bulletRewrites || [];
  const questions = analysis.interviewQuestions || [];

  return (
    <section className="results-section" id="results">
      <MatchSummary analysis={analysis} />
      <div className="results-tabs">
        <button
          onClick={() => setActiveTab('rewrites')}
          className={activeTab === 'rewrites' ? 'active' : ''}
        >
          <FileText size={16} /> Bullet suggestions <span className="tab-count">{rewrites.length}</span>
        </button>
        <button
          onClick={() => setActiveTab('questions')}
          className={activeTab === 'questions' ? 'active' : ''}
        >
          <MessageCircle size={16} /> Practice questions <span className="tab-count">{questions.length}</span>
        </button>
      </div>

      {activeTab === 'rewrites' ? (
        <div className="suggestion-list"><BulletSuggestions suggestions={rewrites} /></div>
      ) : (
        <div className="question-list"><InterviewQuestions questions={questions} /></div>
      )}
    </section>
  );
}
