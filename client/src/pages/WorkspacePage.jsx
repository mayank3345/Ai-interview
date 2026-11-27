import { useCallback, useEffect, useState } from 'react';
import { Menu, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { api, messageFor } from '../api.js';
import AnalysisForm from '../components/AnalysisForm.jsx';
import AnalysisResults from '../components/AnalysisResults.jsx';
import AnalysisSidebar from '../components/AnalysisSidebar.jsx';
import AppHeader from '../components/AppHeader.jsx';
import { setHistory, setSelectedAnalysis, clearSelectedAnalysis } from '../features/analyses/analysesSlice.js';

export default function WorkspacePage({ refreshUser, onLogout }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const analyses = useSelector((state) => state.analyses.history);
  const analysis = useSelector((state) => state.analyses.selectedAnalysis);
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const loadHistory = useCallback(async () => {
    try {
      const { data } = await api.get('/analyses');
      dispatch(setHistory(data.analyses));
    } catch (requestError) {
      if (requestError.response?.status === 401) onLogout();
    }
  }, [dispatch, onLogout]);

  useEffect(() => { loadHistory(); }, [loadHistory]);

  async function openAnalysis(id) {
    setError('');
    dispatch(clearSelectedAnalysis());

    try {
      const { data } = await api.get(`/analyses/${id}`);
      dispatch(setSelectedAnalysis(data.analysis));
      window.setTimeout(() => {
        document.getElementById('results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 40);
    } catch (requestError) {
      setError(messageFor(requestError));
    }

    setIsMobileMenuOpen(false);
  }

  function startNewAnalysis() {
    dispatch(clearSelectedAnalysis());
    setFile(null);
    setJobDescription('');
    setError('');
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function submitAnalysis(event) {
    event.preventDefault();
    if (!file) {
      setError('Add your resume PDF to continue.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    const formData = new FormData();
    formData.append('resume', file);
    formData.append('jobDescription', jobDescription);

    try {
      const { data } = await api.post('/analyses', formData);
      dispatch(setSelectedAnalysis(data.analysis));
      setFile(null);
      setJobDescription('');
      await loadHistory();
      await refreshUser();
      window.setTimeout(() => {
        document.getElementById('results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    } catch (requestError) {
      setError(messageFor(requestError));
      if (requestError.response?.status === 402) await refreshUser();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="app-shell">
      <AppHeader user={user} onLogout={onLogout} onNewAnalysis={startNewAnalysis} />
      <div className="app-body">
        <MobileToolbar
          onOpenMenu={() => setIsMobileMenuOpen((isOpen) => !isOpen)}
          onNewAnalysis={startNewAnalysis}
        />
        <div className="app-frame">
          <div className={`sidebar-wrap ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
            <AnalysisSidebar
              analyses={analyses}
              activeId={analysis?.id}
              onSelect={openAnalysis}
              onNewAnalysis={startNewAnalysis}
              user={user}
            />
            <button className="mobile-sidebar-close" onClick={() => setIsMobileMenuOpen(false)} aria-label="Close menu">
              <X size={18} />
            </button>
          </div>

          <main className="main-content">
            <WelcomeHeading />
            <AnalysisForm
              file={file}
              onFileChange={setFile}
              jobDescription={jobDescription}
              onJobDescriptionChange={setJobDescription}
              onSubmit={submitAnalysis}
              isSubmitting={isSubmitting}
              error={error}
              onClearError={() => setError('')}
              hasCredits={(user?.creditsRemaining ?? 0) > 0}
              showHowItWorks={!analysis}
            />
            {analysis && <AnalysisResults analysis={analysis} />}
            <WorkspaceFooter />
          </main>
        </div>
      </div>
    </div>
  );
}

function MobileToolbar({ onOpenMenu, onNewAnalysis }) {
  return (
    <div className="mobile-toolbar">
      <button className="icon-button" onClick={onOpenMenu} aria-label="Open workspace menu"><Menu size={19} /></button>
      <span>YOUR WORKSPACE</span>
      <button onClick={onNewAnalysis} className="mobile-new"><Sparkles size={14} /> New</button>
    </div>
  );
}

function WelcomeHeading() {
  return (
    <div className="welcome-row">
      <div>
        <span className="eyebrow"><span className="eyebrow-dot" /> YOUR NEXT OPPORTUNITY</span>
        <h1>Make your next move<span className="heading-period">.</span></h1>
        <p>A little preparation goes a long way. Let’s get started.</p>
      </div>
      <div className="welcome-stamp">
        <span className="stamp-rays"><Sparkles size={20} /></span>
        <span>SMALL STEPS.<br /><strong>BIG MOMENTUM.</strong></span>
      </div>
    </div>
  );
}

function WorkspaceFooter() {
  return (
    <footer className="main-footer">
      <span>PREPWISE <span className="brand-period">.</span> FOR THE ROAD AHEAD</span>
      <span><ShieldCheck size={13} /> YOUR INFORMATION STAYS YOURS</span>
    </footer>
  );
}
