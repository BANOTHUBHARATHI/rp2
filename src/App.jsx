import { useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Upload, BrainCircuit, Package, PartyPopper,
  BarChart3, Lightbulb, Database, Sparkles, Moon, Sun, Menu, X
} from 'lucide-react';
import Dashboard from './pages/Dashboard';
import UploadData from './pages/UploadData';
import Forecasting from './pages/Forecasting';
import ExplainableAI from './pages/ExplainableAI';
import InventoryOptimization from './pages/InventoryOptimization';
import FestivalPredictor from './pages/FestivalPredictor';
import Analytics from './pages/Analytics';
import Recommendations from './pages/Recommendations';
import DataGenerator from './pages/DataGenerator';

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/upload', icon: Upload, label: 'Upload Data' },
  { path: '/forecast', icon: BrainCircuit, label: 'AI Forecasting' },
  { path: '/explain', icon: Sparkles, label: 'Explainable AI' },
  { path: '/inventory', icon: Package, label: 'Inventory' },
  { path: '/festival', icon: PartyPopper, label: 'Festival Predictor' },
  { path: '/analytics', icon: BarChart3, label: 'Analytics' },
  { path: '/recommendations', icon: Lightbulb, label: 'AI Insights' },
  { path: '/generator', icon: Database, label: 'Data Generator' },
];

function Sidebar({ darkMode, setDarkMode, mobileOpen, setMobileOpen }) {
  return (
    <>
      {mobileOpen && <div className="sidebar-overlay open" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div className="logo-icon">S</div>
          <div>
            <h1>SmartStock AI</h1>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Inventory Intelligence</span>
          </div>
        </div>
        <nav className="sidebar-nav">
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              <item.icon size={18} className="nav-icon" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--border-glass)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              {darkMode ? <Moon size={14} /> : <Sun size={14} />}
              {darkMode ? 'Dark Mode' : 'Light Mode'}
            </span>
            <div
              className={`toggle-switch ${darkMode ? 'active' : ''}`}
              onClick={() => setDarkMode(!darkMode)}
            />
          </div>
        </div>
      </aside>
    </>
  );
}

function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <BrowserRouter>
      <div className="app-layout" data-theme={darkMode ? 'dark' : 'light'}>
        <button className="mobile-menu-btn" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <Sidebar darkMode={darkMode} setDarkMode={setDarkMode} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/upload" element={<UploadData />} />
            <Route path="/forecast" element={<Forecasting />} />
            <Route path="/explain" element={<ExplainableAI />} />
            <Route path="/inventory" element={<InventoryOptimization />} />
            <Route path="/festival" element={<FestivalPredictor />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/recommendations" element={<Recommendations />} />
            <Route path="/generator" element={<DataGenerator />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
