import { BriefcaseBusiness, CircleHelp, FileText, MessageCircle, ShieldCheck, Target, X, ArrowRight } from 'lucide-react';
import ResumeUpload from './ResumeUpload.jsx';

export default function AnalysisForm({
  file,
  onFileChange,
  jobDescription,
  onJobDescriptionChange,
  onSubmit,
  isSubmitting,
  error,
  onClearError,
  hasCredits,
  showHowItWorks,
}) {
  const isReady = Boolean(file) && jobDescription.trim().length >= 50;

  return (
    <>
      <form className="prep-form" onSubmit={onSubmit}>
        <div className="form-section-head">
          <div className="form-step">01</div>
          <div>
            <h2>Bring your materials</h2>
            <p>Share your resume and the role you have in mind.</p>
          </div>
          <span className="required-note"><span>*</span> REQUIRED</span>
        </div>

        <div className="input-grid">
          <div className="input-column">
            <label className="field-label">
              <span>YOUR RESUME</span><span className="field-helper">PDF · MAX 5 MB</span>
            </label>
            <ResumeUpload file={file} onFileChange={onFileChange} />
            <div className="privacy-line"><ShieldCheck size={13} /> Your document is handled privately.</div>
          </div>

          <div className="input-column">
            <label htmlFor="job-description" className="field-label">
              <span>JOB DESCRIPTION <i>*</i></span>
              <span className="field-helper">MIN. 50 CHARACTERS</span>
            </label>
            <div className="textarea-wrap">
              <textarea
                id="job-description"
                placeholder="Paste the job description here… Include the responsibilities and skills so we can tailor your prep."
                value={jobDescription}
                maxLength={20000}
                onChange={(event) => onJobDescriptionChange(event.target.value)}
                required
                minLength={50}
              />
              <span className={`char-count ${jobDescription.length >= 50 ? 'valid-count' : ''}`}>
                {jobDescription.length.toLocaleString()} / 20,000
              </span>
            </div>
            <div className="textarea-note">
              <BriefcaseBusiness size={13} /> The more detail, the more useful your match.
            </div>
          </div>
        </div>

        {error && (
          <div className="alert error-alert form-alert">
            <CircleHelp size={16} />{error}
            <button type="button" onClick={onClearError} aria-label="Dismiss error"><X size={14} /></button>
          </div>
        )}

        <div className="form-actions">
          <div className="privacy-line">
            <ShieldCheck size={14} /><span>Your resume is only used to prepare this analysis.</span>
          </div>
          <button
            className="button button-primary analyze-button"
            disabled={isSubmitting || !isReady || !hasCredits}
          >
            {isSubmitting ? <><span className="spinner" /> Preparing your match…</> : <>Prepare my match <ArrowRight size={16} /></>}
          </button>
        </div>
      </form>

      {showHowItWorks && <HowItWorks />}
    </>
  );
}

function HowItWorks() {
  return (
    <div className="how-it-works">
      <div className="how-heading">
        <span className="eyebrow">A SIMPLE WAY TO GET READY</span><span className="how-line" />
      </div>
      <div className="how-steps">
        <Step icon={<FileText size={17} />} iconClass="icon-lilac" title="We read the details">
          Your resume and role requirements set the context.
        </Step>
        <Step icon={<Target size={17} />} iconClass="icon-peach" title="You see the connection">
          Get a match snapshot and useful keywords.
        </Step>
        <Step icon={<MessageCircle size={17} />} iconClass="icon-mint" title="You practice with purpose">
          Explore bullet ideas and interview prompts.
        </Step>
      </div>
    </div>
  );
}

function Step({ icon, iconClass, title, children }) {
  return (
    <div className="how-step">
      <span className={`how-icon ${iconClass}`}>{icon}</span>
      <div><strong>{title}</strong><span>{children}</span></div>
    </div>
  );
}
