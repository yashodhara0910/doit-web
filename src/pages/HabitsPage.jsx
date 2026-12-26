import React, { useEffect, useState } from 'react';
import { Flame, Check, Plus } from 'lucide-react';
import { api, CATEGORIES } from '../api/client';

export default function HabitsPage() {
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [payload, setPayload] = useState(null);
  const [newName, setNewName] = useState('');
  const [newCat, setNewCat] = useState('Personal');
  const [error, setError] = useState('');

  const load = () => {
    api(`/api/habits?month=${month}`).then(setPayload).catch((e) => setError(e.message));
  };

  useEffect(() => { load(); }, [month]);

  const toggle = async (habitId, dateStr) => {
    await api(`/api/habits/${habitId}/toggle?date=${dateStr}`, { method: 'POST' });
    load();
  };

  const addHabit = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      await api('/api/habits', {
        method: 'POST',
        body: JSON.stringify({ name: newName.trim(), category: newCat }),
      });
      setNewName('');
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  if (error) return <div className="notice error">{error}</div>;
  if (!payload) return <div className="page-subtitle">Loading habits...</div>;

  const days = Array.from({ length: payload.daysInMonth }, (_, i) => i + 1);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Habits</h1>
          <p className="page-subtitle">Click any day to mark a habit complete and build your streak.</p>
        </div>
        <input className="input" type="month" style={{ width: 170 }} value={month} onChange={(e) => setMonth(e.target.value)} />
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <form onSubmit={addHabit} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input
            className="input"
            style={{ flex: 1, minWidth: 200 }}
            placeholder="Add another habit (optional)..."
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <select className="select" style={{ width: 150 }} value={newCat} onChange={(e) => setNewCat(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <button className="btn btn-primary" type="submit">
            <Plus size={15} /> Add Habit
          </button>
        </form>
      </div>

      <div className="grid-2">
        {payload.habits.map((h) => {
          const doneSet = new Set(h.completedDates);
          return (
            <div key={h.id} className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">{h.name}</div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 4, alignItems: 'center' }}>
                    <span className="badge">{h.category}</span>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                      <Flame size={13} color="#d97706" /> {h.currentStreak} day streak (best {h.bestStreak})
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className={`btn btn-sm ${h.completedToday ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => toggle(h.id, payload.today)}
                >
                  {h.completedToday ? <><Check size={14} /> Done Today</> : 'Mark Today'}
                </button>
              </div>

              <div className="cal-grid">
                {days.map((d) => {
                  const dateStr = `${payload.month}-${String(d).padStart(2, '0')}`;
                  const isDone = doneSet.has(dateStr);
                  const isToday = dateStr === payload.today;
                  return (
                    <button
                      key={dateStr}
                      type="button"
                      className={`cal-day ${isDone ? 'done' : ''} ${isToday ? 'today' : ''}`}
                      title={`${h.name} — ${dateStr}`}
                      onClick={() => toggle(h.id, dateStr)}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
              <div className="kpi-note" style={{ marginTop: 10 }}>
                {h.monthCount} / {payload.daysInMonth} days completed in {payload.month}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
