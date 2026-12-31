import { useState, useCallback } from 'react';
import { uploadCSV } from '../api';
import { Upload, FileText, CheckCircle, AlertCircle, XCircle } from 'lucide-react';

export default function UploadData() {
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleFile = useCallback(async (file) => {
    if (!file || !file.name.endsWith('.csv')) {
      setError('Please upload a CSV file');
      return;
    }
    setUploading(true);
    setError(null);
    setResult(null);
    try {
      const res = await uploadCSV(file);
      if (res.error) { setError(res.error); }
      else { setResult(res); }
    } catch (e) {
      setError('Upload failed. Make sure the backend is running.');
    }
    setUploading(false);
  }, []);

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Upload Dataset</h2>
          <p className="subtitle">Upload your sales CSV to start AI-powered analysis</p>
        </div>
      </div>

      <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
        <div
          className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => document.getElementById('file-input').click()}
        >
          <input
            id="file-input"
            type="file"
            accept=".csv"
            style={{ display: 'none' }}
            onChange={(e) => handleFile(e.target.files[0])}
          />
          {uploading ? (
            <div className="loading-spinner" style={{ padding: '1rem' }}>
              <div className="spinner" />
              <span>Processing your dataset...</span>
            </div>
          ) : (
            <>
              <div className="upload-icon">📁</div>
              <h3 style={{ marginBottom: '0.5rem' }}>Drag & Drop your CSV file here</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>or click to browse files</p>
              <div className="btn btn-primary" style={{ display: 'inline-flex' }}>
                <Upload size={16} /> Choose File
              </div>
            </>
          )}
        </div>
      </div>

      <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
        <h4 style={{ marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FileText size={18} style={{ color: 'var(--primary)' }} />
          Required CSV Columns
        </h4>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {['Date', 'Product_Name', 'Sales', 'Price', 'Discount', 'Current_Stock'].map(col => (
            <span key={col} className="badge badge-medium" style={{ background: 'rgba(99,102,241,0.15)', color: 'var(--primary-light)', padding: '6px 14px', fontSize: '0.8rem' }}>
              {col}
            </span>
          ))}
        </div>
      </div>

      {error && (
        <div className="glass-card animate-fade-in" style={{ borderLeft: '4px solid var(--danger)', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--danger)' }}>
            <XCircle size={18} /> <strong>{error}</strong>
          </div>
        </div>
      )}

      {result && (
        <div className="animate-fade-in">
          <div className="glass-card" style={{ borderLeft: '4px solid var(--success)', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)', marginBottom: '1rem' }}>
              <CheckCircle size={18} /> <strong>{result.message}</strong>
            </div>
            <div className="metrics-grid" style={{ marginBottom: 0 }}>
              {[
                { label: 'Total Rows', value: result.rows },
                { label: 'Products', value: result.products },
                { label: 'Columns', value: result.columns?.length },
                { label: 'Missing Values Cleaned', value: result.missing_values_cleaned || 0 },
                { label: 'Date Range', value: result.date_range },
                { label: 'Model Accuracy', value: `${result.training?.accuracy || 0}%` },
              ].map((item, i) => (
                <div key={i} style={{ background: 'var(--bg-glass)', borderRadius: '12px', padding: '1rem', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{item.value}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{item.label}</div>
                </div>
              ))}
            </div>
          </div>

          {result.preview && (
            <div className="glass-card">
              <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileText size={18} style={{ color: 'var(--primary)' }} />
                Data Preview (First 10 Rows)
              </h4>
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>{result.columns?.map(c => <th key={c}>{c}</th>)}</tr>
                  </thead>
                  <tbody>
                    {result.preview.map((row, i) => (
                      <tr key={i}>
                        {result.columns?.map(c => <td key={c}>{row[c]}</td>)}
                      </tr>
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
