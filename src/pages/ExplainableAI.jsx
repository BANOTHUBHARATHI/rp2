import { useState, useEffect } from 'react';
import { fetchExplainability } from '../api';
import { Sparkles, Cpu, Layers, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import {
  BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';

export default function ExplainableAI() {
  const [data, setData] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = (product = '') => {
    setLoading(true);
    fetchExplainability(product)
      .then(d => {
        setData(d);
        if (!product && d?.selected_product) setSelectedProduct(d.selected_product);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading && !data) {
    return (
      <div className="loading-spinner">
        <div className="spinner" />
        <span style={{ color: 'var(--text-secondary)' }}>Computing SHAP explanations...</span>
      </div>
    );
  }

  if (data?.error) {
    return (
      <div className="empty-state">
        <div className="empty-icon">🧠</div>
        <h3>No Trained Model</h3>
        <p>{data.error}</p>
        <div style={{ display: 'flex', gap: '12px' }}>
          <a href="/upload" className="btn btn-primary">Upload Data</a>
          <a href="/generator" className="btn btn-secondary">Generate Demo</a>
        </div>
      </div>
    );
  }

  const metrics = data?.model_metrics || {};
  const modelList = ['random_forest', 'xgboost', 'lstm', 'hybrid_ensemble']
    .map(k => metrics[k] ? { key: k, ...metrics[k] } : null)
    .filter(Boolean);

  const globalShap = data?.shap_global || [];
  const localExp = data?.local_explanation || {};
  const localContribs = localExp?.contributions || [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Explainable AI (SHAP) & Hybrid Models</h2>
          <p className="subtitle">TreeSHAP feature attribution and XGBoost + LSTM + Random Forest ensemble diagnostics</p>
        </div>
      </div>

      {/* Hybrid Model Comparison Cards */}
      <div className="metrics-grid" style={{ marginBottom: '1.5rem' }}>
        {modelList.map((m, i) => {
          const isEnsemble = m.key === 'hybrid_ensemble';
          return (
            <div
              key={m.key}
              className="metric-card animate-fade-in"
              style={{
                animationDelay: `${i * 0.08}s`,
                border: isEnsemble ? '1px solid var(--primary)' : undefined,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ fontWeight: 700, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Cpu size={16} style={{ color: isEnsemble ? 'var(--primary)' : 'var(--accent)' }} />
                  {m.label}
                </span>
                <span className={`badge ${isEnsemble ? 'badge-low' : 'badge-medium'}`}>
                  {isEnsemble ? 'Fused' : `Weight ${m.weight}%`}
                </span>
              </div>
              <div className="metric-value" style={{ fontSize: '1.6rem' }}>{m.r2}% <span style={{ fontSize: '0.8rem', fontWeight: 400, color: 'var(--text-secondary)' }}>R²</span></div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                <span>MAE: <strong style={{ color: 'var(--text-primary)' }}>{m.mae}</strong></span>
                <span>RMSE: <strong style={{ color: 'var(--text-primary)' }}>{m.rmse}</strong></span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Global SHAP Importance */}
      {globalShap.length > 0 && (
        <div className="chart-container" style={{ marginBottom: '1.5rem' }}>
          <div className="chart-title">
            <Sparkles size={18} style={{ color: 'var(--primary)' }} />
            Global SHAP Feature Attribution (Mean |SHAP Value|)
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={globalShap} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis type="number" stroke="var(--text-secondary)" fontSize={12} />
              <YAxis dataKey="feature" type="category" stroke="var(--text-secondary)" fontSize={12} width={130} />
              <Tooltip
                contentStyle={{ background: 'rgba(30,41,59,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#f1f5f9' }}
                formatter={(val, name) => [name === 'mean_abs_shap' ? `${val} units` : `${val}%`, name === 'mean_abs_shap' ? 'Mean |SHAP|' : 'Share']}
              />
              <Bar dataKey="mean_abs_shap" name="Mean |SHAP|" radius={[0, 6, 6, 0]}>
                {globalShap.map((entry, idx) => (
                  <Cell key={idx} fill={entry.direction === 'positive' ? '#6366f1' : '#a855f7'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Local Product-level SHAP Explanation */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
          <div>
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <Layers size={18} style={{ color: 'var(--accent)' }} />
              Local SHAP Explanation (Per-Product Prediction)
            </h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Base Demand: <strong>{localExp.base_value}</strong> units/day → Predicted Daily Demand: <strong style={{ color: 'var(--primary-light)' }}>{localExp.predicted_daily_demand}</strong> units/day
            </p>
          </div>
          <select
            className="select-field"
            value={selectedProduct}
            onChange={(e) => {
              setSelectedProduct(e.target.value);
              loadData(e.target.value);
            }}
          >
            {(data?.products || []).map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        {localContribs.length > 0 && (
          <div style={{ marginBottom: '1.5rem' }}>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={localContribs} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis type="number" stroke="var(--text-secondary)" fontSize={12} />
                <YAxis dataKey="feature" type="category" stroke="var(--text-secondary)" fontSize={12} width={130} />
                <ReferenceLine x={0} stroke="rgba(255,255,255,0.3)" />
                <Tooltip
                  contentStyle={{ background: 'rgba(30,41,59,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#f1f5f9' }}
                  formatter={(val) => [`${val >= 0 ? '+' : ''}${val} units/day`, 'SHAP Contribution']}
                />
                <Bar dataKey="shap_value" name="SHAP Impact" radius={[4, 4, 4, 4]}>
                  {localContribs.map((entry, idx) => (
                    <Cell key={idx} fill={entry.shap_value >= 0 ? '#22c55e' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Feature</th>
                <th>Feature Value</th>
                <th>SHAP Impact (units/day)</th>
                <th>Direction</th>
              </tr>
            </thead>
            <tbody>
              {localContribs.map((c, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 600 }}>{c.feature}</td>
                  <td>{c.value}</td>
                  <td style={{ color: c.shap_value >= 0 ? 'var(--success)' : 'var(--danger)', fontWeight: 600 }}>
                    {c.shap_value >= 0 ? `+${c.shap_value}` : c.shap_value}
                  </td>
                  <td style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {c.shap_value >= 0
                      ? <><ArrowUpRight size={14} style={{ color: 'var(--success)' }} /> Increases demand</>
                      : <><ArrowDownRight size={14} style={{ color: 'var(--danger)' }} /> Decreases demand</>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
