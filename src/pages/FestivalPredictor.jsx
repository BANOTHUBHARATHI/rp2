import { useState, useEffect } from 'react';
import { fetchFestival } from '../api';
import { PartyPopper, TrendingUp, Package, ArrowUpRight } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const festivals = ['Normal', 'Diwali', 'Christmas', 'New Year', 'Black Friday', 'Independence Day Sale'];

export default function FestivalPredictor() {
  const [festival, setFestival] = useState('Diwali');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadFestival = (f) => {
    setFestival(f);
    setLoading(true);
    fetchFestival(f).then(d => { setData(d); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { loadFestival('Diwali'); }, []);

  if (data?.error) return (
    <div className="empty-state">
      <div className="empty-icon">🎉</div>
      <h3>No Data Available</h3>
      <p>{data.error}</p>
      <a href="/generator" className="btn btn-primary">Generate Demo</a>
    </div>
  );

  const predictions = data?.predictions || [];
  const chartData = predictions.map(p => ({
    name: p.product.length > 12 ? p.product.slice(0, 12) + '...' : p.product,
    'Normal Demand': p.normal_demand,
    'Festival Demand': p.festival_demand,
    'Recommended Stock': p.recommended_stock
  }));

  const totalNormal = predictions.reduce((s, p) => s + p.normal_demand, 0);
  const totalFestival = predictions.reduce((s, p) => s + p.festival_demand, 0);
  const totalAdditional = predictions.reduce((s, p) => s + p.additional_units, 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Festival Demand Predictor</h2>
          <p className="subtitle">Simulate demand surge during festivals and sales events</p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <select className="select-field" value={festival} onChange={e => loadFestival(e.target.value)}>
            {festivals.map(f => <option key={f} value={f}>{f}</option>)}
          </select>
        </div>
      </div>

      <div className="metrics-grid">
        {[
          { icon: TrendingUp, label: 'Normal Demand', value: totalNormal.toLocaleString(), color: 'blue' },
          { icon: PartyPopper, label: 'Festival Demand', value: totalFestival.toLocaleString(), color: 'purple' },
          { icon: Package, label: 'Recommended Stock', value: Math.round(totalFestival * 1.15).toLocaleString(), color: 'green' },
          { icon: ArrowUpRight, label: 'Demand Increase', value: `+${predictions[0]?.increase_pct || 0}%`, color: 'amber' },
        ].map((m, i) => (
          <div key={i} className="metric-card animate-fade-in" style={{ animationDelay: `${i * 0.08}s` }}>
            <div className={`metric-icon ${m.color}`}><m.icon size={22} /></div>
            <div className="metric-value">{m.value}</div>
            <div className="metric-label">{m.label}</div>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="loading-spinner"><div className="spinner" /><span style={{ color: 'var(--text-secondary)' }}>Simulating {festival} demand...</span></div>
      ) : (
        <>
          <div className="chart-container" style={{ marginBottom: '1.5rem' }}>
            <div className="chart-title"><PartyPopper size={18} style={{ color: 'var(--accent)' }} /> {festival} — Demand Comparison</div>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={11} />
                <YAxis stroke="var(--text-secondary)" fontSize={12} />
                <Tooltip contentStyle={{ background: 'rgba(30,41,59,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#f1f5f9' }} />
                <Legend />
                <Bar dataKey="Normal Demand" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Festival Demand" fill="#a855f7" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Recommended Stock" fill="#22c55e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="glass-card">
            <h4 style={{ marginBottom: '1rem' }}>Product-wise Festival Forecast</h4>
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Normal Demand</th>
                    <th>Festival Demand</th>
                    <th>Increase</th>
                    <th>Additional Units</th>
                    <th>Recommended Stock</th>
                  </tr>
                </thead>
                <tbody>
                  {predictions.map((p, i) => (
                    <tr key={i} className="animate-fade-in" style={{ animationDelay: `${i * 0.04}s` }}>
                      <td style={{ fontWeight: 600 }}>{p.product}</td>
                      <td>{p.normal_demand.toLocaleString()}</td>
                      <td style={{ color: 'var(--accent-light)', fontWeight: 600 }}>{p.festival_demand.toLocaleString()}</td>
                      <td>
                        <span style={{ color: 'var(--warning)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <ArrowUpRight size={14} /> +{p.increase_pct}%
                        </span>
                      </td>
                      <td style={{ color: 'var(--warning)' }}>+{p.additional_units.toLocaleString()}</td>
                      <td style={{ color: 'var(--success)', fontWeight: 600 }}>{p.recommended_stock.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
