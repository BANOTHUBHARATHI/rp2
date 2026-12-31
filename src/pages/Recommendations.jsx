import { useState, useEffect } from 'react';
import { fetchRecommendations } from '../api';
import { Lightbulb, AlertTriangle, AlertCircle, Info, CheckCircle, Zap } from 'lucide-react';

const iconMap = {
  AlertTriangle: AlertTriangle,
  AlertCircle: AlertCircle,
  Info: Info,
  CheckCircle: CheckCircle,
  Zap: Zap,
};

export default function Recommendations() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchRecommendations().then(d => { setData(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-spinner"><div className="spinner" /><span style={{ color: 'var(--text-secondary)' }}>Generating AI insights...</span></div>;

  if (data?.error) return (
    <div className="empty-state">
      <div className="empty-icon">💡</div>
      <h3>No Recommendations</h3>
      <p>{data.error}</p>
      <a href="/generator" className="btn btn-primary">Generate Demo</a>
    </div>
  );

  const recs = data?.recommendations || [];
  const filtered = filter === 'all' ? recs : recs.filter(r => r.type === filter);

  const countByType = {
    danger: recs.filter(r => r.type === 'danger').length,
    warning: recs.filter(r => r.type === 'warning').length,
    info: recs.filter(r => r.type === 'info').length,
    success: recs.filter(r => r.type === 'success').length,
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>AI Recommendations</h2>
          <p className="subtitle">Intelligent inventory management suggestions</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Lightbulb size={18} style={{ color: 'var(--primary)' }} />
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{recs.length} insights generated</span>
        </div>
      </div>

      {/* Filter Pills */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {[
          { key: 'all', label: 'All', count: recs.length },
          { key: 'danger', label: '🔴 Critical', count: countByType.danger },
          { key: 'warning', label: '🟡 Warnings', count: countByType.warning },
          { key: 'info', label: '🔵 Info', count: countByType.info },
          { key: 'success', label: '🟢 Success', count: countByType.success },
        ].map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`btn btn-sm ${filter === f.key ? 'btn-primary' : 'btn-secondary'}`}
          >
            {f.label} ({f.count})
          </button>
        ))}
      </div>

      {/* AI Assistant Header */}
      <div className="glass-card" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '16px', padding: '1.25rem 1.5rem' }}>
        <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', flexShrink: 0 }}>
          🤖
        </div>
        <div>
          <h4 style={{ marginBottom: '4px' }}>SmartStock AI Assistant</h4>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            I've analyzed your inventory data and generated {recs.length} actionable recommendations to optimize your stock levels and reduce costs.
          </p>
        </div>
      </div>

      {/* Recommendation Cards */}
      <div>
        {filtered.map((rec, i) => (
          <div key={i} className={`rec-card ${rec.type} animate-slide-in`} style={{ animationDelay: `${i * 0.06}s` }}>
            <div style={{ flexShrink: 0, marginTop: '2px' }}>
              {rec.type === 'danger' ? '🔴' : rec.type === 'warning' ? '🟡' : rec.type === 'info' ? '🔵' : '🟢'}
            </div>
            <div>
              <div className="rec-title">{rec.title}</div>
              <div className="rec-message">{rec.message}</div>
              {rec.product !== 'All' && (
                <div style={{ marginTop: '6px' }}>
                  <span className="badge badge-medium" style={{ background: 'rgba(99,102,241,0.15)', color: 'var(--primary-light)' }}>{rec.product}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="empty-state" style={{ padding: '2rem' }}>
          <p>No recommendations match the selected filter.</p>
        </div>
      )}
    </div>
  );
}
