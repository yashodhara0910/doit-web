import React, { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { api } from '../api/client';

export default function ReportsPage() {
  const [range, setRange] = useState('weekly');
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  const load = () => {
    api(`/api/reports?range=${range}`)
      .then(setReport)
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    load();
  }, [range]);

  const toggleTask = async (id) => {
    await api(`/api/tasks/${id}/toggle`, { method: 'PATCH' });
    load();
  };

  if (error) return <div className="notice error">{error}</div>;
  if (!report) return <div className="page-subtitle">Calculating report...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Progress Reports</h1>
          <p className="page-subtitle">
            {report.startDate} to {report.endDate} — automatically calculated from your tasks, reviews & habits.
          </p>
        </div>
        <div className="tabs">
          <button
            type="button"
            className={`tab-btn ${range === 'weekly' ? 'active' : ''}`}
            onClick={() => setRange('weekly')}
          >
            Weekly
          </button>
          <button
            type="button"
            className={`tab-btn ${range === 'monthly' ? 'active' : ''}`}
            onClick={() => setRange('monthly')}
          >
            Monthly
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Tasks Completed</div>
          <div className="kpi-value" style={{ color: 'var(--success)' }}>{report.tasksCompleted}</div>
          <div className="kpi-note">{report.tasksMissed} missed / pending</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">DSA Problems Solved</div>
          <div className="kpi-value">{report.dsaProblemsSolved}</div>
          <div className="kpi-note">Logged in daily reviews</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Productive Hours</div>
          <div className="kpi-value">{report.productiveHours}h</div>
          <div className="kpi-note">{report.exerciseSessions} exercise sessions</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Habit Consistency</div>
          <div className="kpi-value">{report.habitConsistencyPercent}%</div>
          <div className="kpi-note">Avg goal progress: {report.avgGoalProgress}%</div>
        </div>
      </div>

      <div className="two-col">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Tasks Completed per Day</h2>
          </div>
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer>
              <BarChart data={report.dailySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="tasksCompleted" name="Completed" fill="#4f46e5" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Productive Hours per Day</h2>
          </div>
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer>
              <BarChart data={report.dailySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="hours" name="Hours" fill="#059669" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="two-col" style={{ marginTop: 18 }}>
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              All Tasks {range === 'weekly' ? 'This Week' : 'This Month'} ({report.tasksCompleted} / {(report.tasks || []).length} done)
            </h2>
            <span className="badge badge-accent">{report.taskCompletionPercent || 0}%</span>
          </div>
          {(!report.tasks || report.tasks.length === 0) ? (
            <div className="empty">No tasks scheduled in this {range === 'weekly' ? 'week' : 'month'} yet.</div>
          ) : (
            <div className="task-list">
              {report.tasks.map((t) => (
                <div key={t.id} className={`task-item ${t.completed ? 'completed' : ''}`}>
                  <button
                    type="button"
                    className={`check-btn ${t.completed ? 'checked' : ''}`}
                    onClick={() => toggleTask(t.id)}
                    aria-label="Toggle task"
                  >
                    {t.completed && <Check size={13} strokeWidth={3} />}
                  </button>
                  <div className="task-body">
                    <div className="task-title">{t.title}</div>
                    <div className="task-meta">
                      <span className="badge">{t.category}</span>
                      <span className={`badge badge-${t.priority.toLowerCase()}`}>{t.priority}</span>
                      <span>Date: {t.taskDate}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Habit Consistency ({range === 'weekly' ? 'This Week' : 'This Month'})</h2>
          </div>
          <div className="form-stack">
            {(report.habitSummary || []).map((h) => (
              <div key={h.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: 4 }}>
                  <span><strong>{h.name}</strong> <span className="badge">{h.category}</span></span>
                  <span>{h.completedDays}/{h.totalDays} days ({h.percent}%)</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill success" style={{ width: `${h.percent}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 18 }}>
        <div className="card-header">
          <h2 className="card-title">Long-Term Goal Snapshot</h2>
        </div>
        <div className="task-list">
          {(report.goals || []).map((g) => (
            <div key={g.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: 4 }}>
                <span><strong>{g.title}</strong> <span className="badge" style={{ marginLeft: 6 }}>{g.category}</span></span>
                <strong>{g.progressPercent}%</strong>
              </div>
              <div className="progress-track">
                <div className={`progress-fill ${g.progressPercent >= 100 ? 'success' : ''}`} style={{ width: `${g.progressPercent}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
