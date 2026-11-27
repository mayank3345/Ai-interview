export default function ScoreRing({ score }) {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));

  return (
    <div className="score-ring" style={{ '--score': `${safeScore * 3.6}deg` }}>
      <div className="score-ring-inner">
        <strong>{safeScore}</strong><span>/ 100</span>
      </div>
    </div>
  );
}
