import { useState, useEffect } from 'react';
import { fetchAnalytics } from '../api';
import { BarChart3, TrendingUp, PieChart as PieIcon, Hash, DollarSign } from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const COLORS = ['#6366f1', '#a855f7', '#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6'];

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics().then(d => { setData(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-spinner"><div className="spinner" /><span style={{ color: 'var(--text-secondary)' }}>Loading analytics...</span></div>;

  if (data?.error) return (
    <div className="empty-state">
      <div className="empty-icon">📈</div>
      <h3>No Analytics Data</h3>
      <p>{data.error}</p>
      <a href="/generator" className="btn btn-primary">Generate Demo</a>
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Analytics Dashboard</h2>
          <p className="subtitle">Comprehensive business intelligence and insights</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: '12px', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <DollarSign size={16} style={{ color: 'var(--success)' }} />
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Total Revenue:</span>
            <span style={{ fontWeight: 700 }}>₹{data.total_revenue?.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Sales Trend + Inventory Status */}
      <div className="charts-grid">
        <div className="chart-container">
          <div className="chart-title"><TrendingUp size={18} style={{ color: 'var(--primary)' }} /> Monthly Sales Trend</div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={data.sales_trend || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" stroke="var(--text-secondary)" fontSize={11} />
              <YAxis stroke="var(--text-secondary)" fontSize={12} />
              <Tooltip contentStyle={{ background: 'rgba(30,41,59,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#f1f5f9' }} />
              <Line type="monotone" dataKey="sales" stroke="#6366f1" strokeWidth={3} dot={{ fill: '#6366f1', r: 4 }} name="Sales" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container">
          <div className="chart-title"><PieIcon size={18} style={{ color: 'var(--accent)' }} /> Inventory Risk Distribution</div>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={data.inventory_status || []}
                cx="50%" cy="50%"
                innerRadius={60} outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {(data.inventory_status || []).map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: 'rgba(30,41,59,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#f1f5f9' }} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Product Performance */}
      <div className="chart-container" style={{ marginBottom: '1.5rem' }}>
        <div className="chart-title"><BarChart3 size={18} style={{ color: 'var(--primary)' }} /> Product Performance Ranking</div>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={(data.product_ranking || []).slice(0, 12)} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis type="number" stroke="var(--text-secondary)" fontSize={12} />
            <YAxis dataKey="product" type="category" stroke="var(--text-secondary)" fontSize={11} width={120} />
            <Tooltip contentStyle={{ background: 'rgba(30,41,59,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#f1f5f9' }} />
            <Bar dataKey="total_sales" name="Total Sales" radius={[0, 6, 6, 0]}>
              {(data.product_ranking || []).slice(0, 12).map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Demand Heatmap (simplified as table) */}
      <div className="glass-card">
        <div className="chart-title"><Hash size={18} style={{ color: 'var(--primary)' }} /> Monthly Demand by Product</div>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Total Sales</th>
                <th>Avg Price</th>
                <th>Avg Discount</th>
                <th>Rank</th>
              </tr>
            </thead>
            <tbody>
              {(data.product_ranking || []).map((p, i) => (
                <tr key={i} className="animate-fade-in" style={{ animationDelay: `${i * 0.04}s` }}>
                  <td style={{ fontWeight: 600 }}>{p.product}</td>
                  <td style={{ color: 'var(--primary-light)', fontWeight: 600 }}>{p.total_sales?.toLocaleString()}</td>
                  <td>₹{p.avg_price?.toLocaleString()}</td>
                  <td>{p.avg_discount}%</td>
                  <td>
                    <span style={{
                      background: i < 3 ? 'rgba(99,102,241,0.2)' : 'var(--bg-glass)',
                      color: i < 3 ? 'var(--primary-light)' : 'var(--text-secondary)',
                      padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600
                    }}>
                      #{i + 1}
                    </span>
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
