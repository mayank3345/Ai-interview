import { LogOut, Plus } from 'lucide-react';
import Brand from './Brand.jsx';

export default function AppHeader({ user, onLogout, onNewAnalysis }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Brand />
        <div className="topbar-right">
          <span className="topbar-context"><span className="pulse-dot" /> YOUR PREP SPACE</span>
          <span className="topbar-divider" />
          <div className="user-chip">
            <span className="user-avatar">{user?.name?.[0]?.toUpperCase() || 'U'}</span>
            <span className="user-name">{user?.name}</span>
          </div>
          <button className="icon-button logout-button" onClick={onLogout} title="Sign out">
            <LogOut size={17} />
          </button>
          <button className="button button-primary header-new" onClick={onNewAnalysis}>
            <Plus size={16} /> New analysis
          </button>
        </div>
      </div>
    </header>
  );
}
