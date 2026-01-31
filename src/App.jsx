import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { Calendar, Settings, User } from 'lucide-react';
import CalendarView from './pages/CalendarView';
import DayPlanner from './pages/DayPlanner';
import SettingsPage from './pages/SettingsPage';

function App() {
  return (
    <Router>
      <div className="app-container">
        <header className="glass-panel" style={{
          margin: '20px',
          padding: '1rem 2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          position: 'sticky',
          top: 20,
          zIndex: 100
        }}>
          <div className="logo" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: 32, height: 32, background: 'var(--gradient-main)', borderRadius: 8 }}></div>
            <span style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>MarketingMagic</span>
          </div>
          <nav style={{ display: 'flex', gap: '20px' }}>
            <Link to="/" className="nav-link"><Calendar size={20} /> Calendar</Link>
            <Link to="/settings" className="nav-link"><Settings size={20} /> Config</Link>
          </nav>
        </header>

        <main className="layout-container">
          <Routes>
            <Route path="/" element={<CalendarView />} />
            <Route path="/day/:date" element={<DayPlanner />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
