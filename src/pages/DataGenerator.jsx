import { useState } from 'react';
import { generateDemo } from '../api';
import { Database, CheckCircle, Loader2, Sparkles, FileText, ArrowRight } from 'lucide-react';

export default function DataGenerator() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleGenerate = async () => {
    setLoading(true);
    setResult(null);
    try {
      const res = await generateDemo();
      setResult(res);
    } catch (e) {
      setResult({ error: 'Failed to generate. Make sure the backend is running.' });
    }
    setLoading(false);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Sample Data Generator</h2>
          <p className="subtitle">Generate realistic demo data for instant demonstration</p>
        </div>
      </div>

      <div className="glass-card" style={{ textAlign: 'center', padding: '3rem 2rem', marginBottom: '1.5rem' }}>
        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>✨</div>
        <h3 style={{ fontSize: '1.5rem', marginBottom: '0.75rem' }}>Generate Demo Dataset</h3>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '500px', margin: '0 auto 2rem', lineHeight: 1.6 }}>
          Instantly create 1,000 realistic sales records with multiple products, seasonal trends, discounts, and inventory values. Perfect for exploring all SmartStock AI features.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '1rem', marginBottom: '2rem' }}>
          {[
            { icon: '📊', label: '1,000 Records' },
            { icon: '🛍️', label: '12 Products' },
            { icon: '📅', label: 'Seasonal Trends' },
            { icon: '💰', label: 'Smart Pricing' },
            { icon: '📦', label: 'Stock Levels' },
            { icon: '🎯', label: 'ML-Ready Data' },
          ].map((f, i) => (
            <div key={i} style={{
              background: 'var(--bg-glass)', border: '1px solid var(--border-glass)',
              borderRadius: '12px', padding: '0.75rem 1.25rem',
              display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem'
            }}>
              <span>{f.icon}</span> {f.label}
            </div>
          ))}
        </div>

        <button
          className="btn btn-primary"
          onClick={handleGenerate}
          disabled={loading}
          style={{ fontSize: '1rem', padding: '0.85rem 2rem' }}
        >
          {loading ? (
            <><div className="spinner" style={{ width: '18px', height: '18px', borderWidth: '2px' }} /> Generating...</>
          ) : (
            <><Sparkles size={18} /> Generate Demo Dataset</>
          )}
        </button>
      </div>

      {result?.error && (
        <div className="glass-card animate-fade-in" style={{ borderLeft: '4px solid var(--danger)' }}>
          <p style={{ color: 'var(--danger)' }}>{result.error}</p>
        </div>
      )}

      {result && !result.error && (
        <div className="animate-fade-in">
          <div className="glass-card" style={{ borderLeft: '4px solid var(--success)', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)', marginBottom: '1rem' }}>
              <CheckCircle size={20} />
              <strong style={{ fontSize: '1.1rem' }}>{result.message}</strong>
            </div>

            <div className="metrics-grid" style={{ marginBottom: '1rem' }}>
              {[
                { label: 'Records', value: result.rows },
                { label: 'Products', value: result.products },
                { label: 'Date Range', value: result.date_range },
                { label: 'Model Accuracy', value: `${result.training?.accuracy}%` },
                { label: 'Training Samples', value: result.training?.training_samples },
                { label: 'Test MAE', value: result.training?.mae },
              ].map((m, i) => (
                <div key={i} style={{ background: 'var(--bg-glass)', borderRadius: '12px', padding: '1rem', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{m.value}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{m.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Navigate */}
          <div className="glass-card">
            <h4 style={{ marginBottom: '1rem' }}>🚀 Explore Your Data</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
              {[
                { path: '/', label: 'Dashboard', icon: '📊' },
                { path: '/forecast', label: 'AI Forecasting', icon: '🤖' },
                { path: '/inventory', label: 'Inventory', icon: '📦' },
                { path: '/festival', label: 'Festival Predictor', icon: '🎉' },
                { path: '/analytics', label: 'Analytics', icon: '📈' },
                { path: '/recommendations', label: 'AI Insights', icon: '💡' },
              ].map((nav, i) => (
                <a key={i} href={nav.path} style={{
                  background: 'var(--bg-glass)', border: '1px solid var(--border-glass)',
                  borderRadius: '12px', padding: '1rem', textDecoration: 'none',
                  color: 'var(--text-primary)', display: 'flex', alignItems: 'center',
                  justifyContent: 'space-between', transition: 'all 0.2s ease'
                }}
                className="nav-item"
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {nav.icon} {nav.label}
                  </span>
                  <ArrowRight size={14} style={{ color: 'var(--text-secondary)' }} />
                </a>
              ))}
            </div>
          </div>

          {/* Preview */}
          {result.preview && (
            <div className="glass-card" style={{ marginTop: '1.5rem' }}>
              <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileText size={18} style={{ color: 'var(--primary)' }} />
                Data Preview
              </h4>
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>{result.columns?.map(c => <th key={c}>{c}</th>)}</tr>
                  </thead>
                  <tbody>
                    {result.preview.map((row, i) => (
                      <tr key={i}>{result.columns?.map(c => <td key={c}>{row[c]}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
