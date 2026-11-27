import { useState } from 'react';
import { ChevronDown, CircleHelp, MessageCircle } from 'lucide-react';

export default function InterviewQuestions({ questions }) {
  const [openTips, setOpenTips] = useState({});

  if (!questions.length) {
    return (
      <div className="empty-panel">
        <MessageCircle size={19} />
        <strong>No practice questions yet</strong>
        <span>Try another analysis to get tailored questions.</span>
      </div>
    );
  }

  return questions.map((item, index) => {
    const tipsAreOpen = Boolean(openTips[index]);

    return (
      <article className="question-card" key={`${item.question}-${index}`}>
        <div className="question-top">
          <span className="question-number">QUESTION {String(index + 1).padStart(2, '0')}</span>
          <span className="question-type">INTERVIEW PRACTICE</span>
        </div>
        <h3>{item.question}</h3>
        <button
          className={`tips-toggle ${tipsAreOpen ? 'open' : ''}`}
          onClick={() => setOpenTips((current) => ({ ...current, [index]: !current[index] }))}
        >
          <CircleHelp size={15} />
          {tipsAreOpen ? 'Hide answer tips' : 'View answer tips'}
          <ChevronDown size={15} />
        </button>
        {tipsAreOpen && (
          <div className="answer-tips">
            <span>THINGS TO CONSIDER</span>
            <p>{item.answerTips}</p>
          </div>
        )}
      </article>
    );
  });
}
