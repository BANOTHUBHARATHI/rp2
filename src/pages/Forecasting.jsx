import { useState, useEffect } from 'react';
import { fetchForecast } from '../api';
import { BrainCircuit, TrendingUp, Target, Calendar, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

export default function Forecasting() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAllModels, setShowAllModels] = useState(false);

  useEffect(() => {
    fetchForecast().then(d => { setData(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-spinner"><div className="spinner" /><span style={{ color: 'var(--text-secondary)' }}>Running AI forecast model...</span></div>;

  if (data?.error) return (
    <div className="empty-state">
      <div className="empty-icon">🤖</div>
      <h3>No Forecast Data</h3>
      <p>{data.error}</p>
      <div style={{ display: 'flex', gap: '12px' }}>
        <a href="/upload" className="btn btn-primary">Upload Data</a>
        <a href="/generator" className="btn btn-secondary">Generate Demo</a>
      </div>
    </div>
  );

  const trendIcon = (t) => t === 'up' ? <ArrowUpRight size={14} style={{ color: 'var(--success)' }} /> : t === 'down' ? <ArrowDownRight size={14} style={{ color: 'var(--danger)' }} /> : <Minus size={14} style={{ color: 'var(--text-secondary)' }} />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>AI Demand Forecasting</h2>
          <p className="subtitle">Hybrid Ensemble (XGBoost + LSTM + Random Forest) demand predictions</p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            className={`btn btn-sm ${showAllModels ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setShowAllModels(!showAllModels)}
          >
            {showAllModels ? 'Hide Base Models' : 'Compare Base Models'}
          </button>
          <div className="badge badge-low" style={{ padding: '8px 16px' }}>
            <Target size={14} style={{ marginRight: '6px' }} />
            Hybrid R²: {data.accuracy}% | MAE: {data.mae}
          </div>
        </div>
      </div>

      {/* Hybrid Model Comparison Strip */}
      {data.model_metrics && (
        <div className="metrics-grid" style={{ marginBottom: '1.5rem' }}>
          {['random_forest', 'xgboost', 'lstm', 'hybrid_ensemble'].map((k, i) => {
            const m = data.model_metrics[k];
            if (!m) return null;
            return (
              <div key={k} className="metric-card animate-fade-in" style={{ animationDelay: `${i * 0.06}s` }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>{m.label}</div>
                <div className="metric-value" style={{ fontSize: '1.4rem' }}>{m.r2}%</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  MAE: {m.mae} · RMSE: {m.rmse} {k !== 'hybrid_ensemble' ? `· Wt: ${m.weight}%` : '· Fused'}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Forecast Time Series Chart */}
      {data.series?.length > 0 && (
        <div className="chart-container" style={{ marginBottom: '1.5rem' }}>
          <div className="chart-title"><TrendingUp size={18} style={{ color: 'var(--primary)' }} /> Demand Forecast — Actual vs Predicted</div>
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={data.series}>
              <defs>
                <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" stroke="var(--text-secondary)" fontSize={11} tickFormatter={v => v.slice(5)} />
              <YAxis stroke="var(--text-secondary)" fontSize={12} />
              <Tooltip contentStyle={{ background: 'rgba(30,41,59,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#f1f5f9' }} />
              <Legend />
              <Area type="monotone" dataKey="actual" stroke="#6366f1" strokeWidth={2} fill="url(#colorActual)" name="Actual Sales" connectNulls={false} />
              <Area type="monotone" dataKey="predicted" stroke="#a855f7" strokeWidth={2.5} fill="url(#colorPredicted)" name="Hybrid Ensemble" strokeDasharray="5 5" connectNulls={false} />
              {showAllModels && <Line type="monotone" dataKey="xgb_pred" stroke="#22c55e" strokeWidth={1.5} dot={false} name="XGBoost" connectNulls={false} />}
              {showAllModels && <Line type="monotone" dataKey="rf_pred" stroke="#3b82f6" strokeWidth={1.5} dot={false} name="Random Forest" connectNulls={false} />}
              {showAllModels && <Line type="monotone" dataKey="lstm_pred" stroke="#f59e0b" strokeWidth={1.5} dot={false} name="LSTM" connectNulls={false} />}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Feature Importance */}
      {data.feature_importance && Object.keys(data.feature_importance).length > 0 && (
        <div className="chart-container" style={{ marginBottom: '1.5rem' }}>
          <div className="chart-title"><BrainCircuit size={18} style={{ color: 'var(--accent)' }} /> Feature Importance</div>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={Object.entries(data.feature_importance).map(([name, value]) => ({ name, value }))} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis type="number" stroke="var(--text-secondary)" fontSize={12} />
              <YAxis dataKey="name" type="category" stroke="var(--text-secondary)" fontSize={12} width={100} />
              <Tooltip contentStyle={{ background: 'rgba(30,41,59,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#f1f5f9' }} />
              <Bar dataKey="value" fill="url(#barGrad)" radius={[0, 6, 6, 0]} name="Importance (%)" />
              <defs>
                <linearGradient id="barGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Product Forecasts Table */}
      <div className="glass-card">
        <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Calendar size={18} style={{ color: 'var(--primary)' }} />
          Product Demand Forecasts
        </h4>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Daily Avg</th>
                <th>Next Week</th>
                <th>Next Month</th>
                <th>Next Quarter</th>
                <th>Trend</th>
              </tr>
            </thead>
            <tbody>
              {data.forecasts?.map((f, i) => (
                <tr key={i} className="animate-fade-in" style={{ animationDelay: `${i * 0.05}s` }}>
                  <td style={{ fontWeight: 600 }}>{f.product}</td>
                  <td>{f.daily_avg}</td>
                  <td>{f.next_week?.toLocaleString()}</td>
                  <td style={{ color: 'var(--primary-light)', fontWeight: 600 }}>{f.next_month?.toLocaleString()}</td>
                  <td>{f.next_quarter?.toLocaleString()}</td>
                  <td style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {trendIcon(f.trend)}
                    <span style={{ textTransform: 'capitalize', fontSize: '0.85rem' }}>{f.trend}</span>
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
