import { useState, useEffect, useRef } from 'react';
import { fetchDashboard } from '../api';
import {
  Package, TrendingUp, ShieldAlert, DollarSign, Target, Activity,
  ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

function AnimatedCounter({ end, duration = 1500, prefix = '', suffix = '' }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    let start = 0;
    const step = end / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setCount(end); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [end, duration]);
  return <span>{prefix}{count.toLocaleString()}{suffix}</span>;
}

const quickTrend = [
  { name: 'W1', value: 3200 }, { name: 'W2', value: 3800 },
  { name: 'W3', value: 3100 }, { name: 'W4', value: 4200 },
  { name: 'W5', value: 3600 }, { name: 'W6', value: 4800 },
  { name: 'W7', value: 5200 },
];

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard().then(d => { setData(d); setLoading(false); });
  }, []);

  if (loading) return (
    <div className="loading-spinner">
      <div className="spinner" />
      <span style={{ color: 'var(--text-secondary)' }}>Loading dashboard...</span>
    </div>
  );

  if (!data?.has_data) return (
    <div className="empty-state">
      <div className="empty-icon">📊</div>
      <h3>Welcome to SmartStock AI</h3>
      <p>Get started by uploading a dataset or generating demo data to see your intelligent dashboard come to life.</p>
      <div style={{ display: 'flex', gap: '12px' }}>
        <a href="/upload" className="btn btn-primary">Upload Data</a>
        <a href="/generator" className="btn btn-secondary">Generate Demo</a>
      </div>
    </div>
  );

  const metrics = [
    { icon: Target, label: 'Forecast Accuracy', value: data.forecast_accuracy, suffix: '%', color: 'purple', trend: '+2.3%', up: true },
    { icon: Package, label: 'Current Inventory', value: data.current_inventory, suffix: ' Units', color: 'blue', trend: '', up: true },
    { icon: TrendingUp, label: 'Predicted Demand', value: data.predicted_demand, suffix: ' Units', color: 'indigo', trend: '+12%', up: true },
    { icon: DollarSign, label: 'Cost Saved', value: data.cost_saved, prefix: '₹', suffix: '', color: 'green', trend: '+₹5K', up: true },
    { icon: ShieldAlert, label: 'Stockout Risk', value: null, text: data.stockout_risk, color: data.stockout_risk === 'Low' ? 'green' : data.stockout_risk === 'Medium' ? 'amber' : 'red' },
    { icon: Activity, label: 'Recommended Action', value: null, text: data.recommended_action, color: 'indigo' },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Dashboard</h2>
          <p className="subtitle">Real-time inventory intelligence overview</p>
        </div>
      </div>

      <div className="metrics-grid">
        {metrics.map((m, i) => (
          <div key={i} className="metric-card animate-fade-in" style={{ animationDelay: `${i * 0.08}s` }}>
            <div className={`metric-icon ${m.color}`}>
              <m.icon size={22} />
            </div>
            {m.value !== null ? (
              <div className="metric-value">
                <AnimatedCounter end={m.value} prefix={m.prefix || ''} suffix={m.suffix || ''} />
              </div>
            ) : (
              <div className="metric-value" style={{ fontSize: '1.25rem' }}>{m.text}</div>
            )}
            <div className="metric-label">{m.label}</div>
            {m.trend && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '6px', fontSize: '0.8rem', color: m.up ? 'var(--success)' : 'var(--danger)' }}>
                {m.up ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {m.trend}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="charts-grid">
        <div className="chart-container">
          <div className="chart-title"><TrendingUp size={18} style={{ color: 'var(--primary)' }} /> Weekly Sales Trend</div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={quickTrend}>
              <defs>
                <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={12} />
              <YAxis stroke="var(--text-secondary)" fontSize={12} />
              <Tooltip contentStyle={{ background: 'rgba(30,41,59,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#f1f5f9' }} />
              <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={2} fill="url(#colorSales)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container">
          <div className="chart-title"><Package size={18} style={{ color: 'var(--accent)' }} /> Inventory Summary</div>
          <div style={{ padding: '1rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {[
                { label: 'Total Products', val: data.total_products, color: '#6366f1' },
                { label: 'Current Stock', val: data.current_inventory?.toLocaleString(), color: '#a855f7' },
                { label: 'Predicted Demand', val: data.predicted_demand?.toLocaleString(), color: '#3b82f6' },
                { label: 'Forecast Accuracy', val: `${data.forecast_accuracy}%`, color: '#22c55e' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1rem', background: 'var(--bg-glass)', borderRadius: '10px', borderLeft: `3px solid ${item.color}` }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{item.label}</span>
                  <span style={{ fontWeight: 700, fontSize: '1rem' }}>{item.val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
