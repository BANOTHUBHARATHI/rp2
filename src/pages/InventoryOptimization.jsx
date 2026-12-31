import { useState, useEffect } from 'react';
import { fetchOptimization } from '../api';
import { Package, AlertTriangle, TrendingUp, ShieldCheck, Search } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

export default function InventoryOptimization() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [leadTime, setLeadTime] = useState(7);
  const [serviceLevel, setServiceLevel] = useState(0.95);

  useEffect(() => {
    setLoading(true);
    fetchOptimization(leadTime, serviceLevel)
      .then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [leadTime, serviceLevel]);

  if (loading) return <div className="loading-spinner"><div className="spinner" /><span style={{ color: 'var(--text-secondary)' }}>Analyzing inventory...</span></div>;

  if (data?.error) return (
    <div className="empty-state">
      <div className="empty-icon">📦</div>
      <h3>No Inventory Data</h3>
      <p>{data.error}</p>
      <a href="/generator" className="btn btn-primary">Generate Demo</a>
    </div>
  );

  const inventory = data?.inventory || [];
  const filtered = inventory.filter(i => i.product.toLowerCase().includes(search.toLowerCase()));

  const riskBadge = (risk) => {
    const cls = risk === 'Critical' ? 'badge-critical' : risk === 'High' ? 'badge-high' : risk === 'Medium' ? 'badge-medium' : risk === 'Overstock' ? 'badge-overstock' : 'badge-low';
    return <span className={`badge ${cls}`}>{risk}</span>;
  };

  const chartData = filtered.map(i => ({
    name: i.product.length > 12 ? i.product.slice(0, 12) + '...' : i.product,
    'Current Stock': i.current_stock,
    'Predicted Demand': i.predicted_demand,
    'Recommended': i.recommended_stock
  }));

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Smart Inventory Optimization</h2>
          <p className="subtitle">AI-powered Safety Stock, Reorder Point (ROP) & EOQ recommendations</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            Lead Time:
            <select className="select-field" value={leadTime} onChange={e => setLeadTime(Number(e.target.value))}>
              {[3, 5, 7, 10, 14, 21].map(d => <option key={d} value={d}>{d} days</option>)}
            </select>
          </label>
          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            Service Level:
            <select className="select-field" value={serviceLevel} onChange={e => setServiceLevel(Number(e.target.value))}>
              <option value={0.90}>90%</option>
              <option value={0.95}>95%</option>
              <option value={0.98}>98%</option>
              <option value={0.99}>99%</option>
            </select>
          </label>
          <div className="search-wrapper">
            <Search size={16} />
            <input className="search-input" placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="metrics-grid">
        {[
          { icon: Package, label: 'Total Products', value: inventory.length, color: 'blue' },
          { icon: AlertTriangle, label: 'At Risk', value: inventory.filter(i => ['Critical', 'High'].includes(i.risk_level)).length, color: 'red' },
          { icon: TrendingUp, label: 'Total Reorder Qty', value: inventory.reduce((s, i) => s + i.reorder_quantity, 0).toLocaleString(), color: 'amber' },
          { icon: ShieldCheck, label: 'Cost Optimized', value: `₹${inventory.reduce((s, i) => s + i.cost_saved, 0).toLocaleString()}`, color: 'green' },
        ].map((m, i) => (
          <div key={i} className="metric-card animate-fade-in" style={{ animationDelay: `${i * 0.08}s` }}>
            <div className={`metric-icon ${m.color}`}><m.icon size={22} /></div>
            <div className="metric-value">{m.value}</div>
            <div className="metric-label">{m.label}</div>
          </div>
        ))}
      </div>

      <div className="chart-container" style={{ marginBottom: '1.5rem' }}>
        <div className="chart-title"><Package size={18} style={{ color: 'var(--primary)' }} /> Stock vs Demand Comparison</div>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={11} />
            <YAxis stroke="var(--text-secondary)" fontSize={12} />
            <Tooltip contentStyle={{ background: 'rgba(30,41,59,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#f1f5f9' }} />
            <Legend />
            <Bar dataKey="Current Stock" fill="#6366f1" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Predicted Demand" fill="#a855f7" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Recommended" fill="#22c55e" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="glass-card">
        <h4 style={{ marginBottom: '1rem' }}>Inventory Details</h4>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Current Stock</th>
                <th>Predicted Demand</th>
                <th>Recommended</th>
                <th>Reorder Qty</th>
                <th>Safety Stock</th>
                <th>Reorder Point</th>
                <th>EOQ</th>
                <th>Days Left</th>
                <th>Risk Level</th>
                <th>Cost Saved</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item, i) => (
                <tr key={i} className="animate-fade-in" style={{ animationDelay: `${i * 0.04}s` }}>
                  <td style={{ fontWeight: 600 }}>{item.product}</td>
                  <td>{item.current_stock.toLocaleString()}</td>
                  <td>{item.predicted_demand.toLocaleString()}</td>
                  <td style={{ color: 'var(--success)', fontWeight: 600 }}>{item.recommended_stock.toLocaleString()}</td>
                  <td>{item.reorder_quantity > 0 ? <span style={{ color: 'var(--warning)' }}>{item.reorder_quantity.toLocaleString()}</span> : '—'}</td>
                  <td>{item.safety_stock.toLocaleString()}</td>
                  <td>{item.reorder_point?.toLocaleString() ?? '—'}</td>
                  <td style={{ color: 'var(--primary-light)' }}>{item.eoq?.toLocaleString() ?? '—'}</td>
                  <td>{item.days_of_stock ?? '—'}d</td>
                  <td>{riskBadge(item.risk_level)}</td>
                  <td style={{ color: 'var(--success)' }}>₹{item.cost_saved.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
