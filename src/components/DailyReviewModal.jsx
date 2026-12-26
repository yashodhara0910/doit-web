import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { api } from '../api/client';

export default function DailyReviewModal({ open, onClose, date, onSaved }) {
  const [reviewDate, setReviewDate] = useState(date || new Date().toISOString().slice(0, 10));
  const [form, setForm] = useState({
    accomplishments: '',
    dsaProblems: '',
    dsaCount: 0,
    devWork: '',
    exercised: false,
    productiveHours: '',
    incompleteItems: '',
    tomorrowPlan: '',
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!open) return;
    setMsg('');
    api(`/api/reviews?date=${reviewDate}`)
      .then((res) => {
        const r = res.review || {};
        setForm({
          accomplishments: r.accomplishments || '',
          dsaProblems: r.dsaProblems || '',
          dsaCount: r.dsaCount ?? 0,
          devWork: r.devWork || '',
          exercised: Boolean(r.exercised),
          productiveHours: r.productiveHours ?? '',
          incompleteItems: r.incompleteItems || '',
          tomorrowPlan: r.tomorrowPlan || '',
        });
      })
      .catch(() => {});
  }, [open, reviewDate]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      await api('/api/reviews', {
        method: 'PUT',
        body: JSON.stringify({
          reviewDate,
          accomplishments: form.accomplishments,
          dsaProblems: form.dsaProblems,
          dsaCount: form.dsaCount === '' ? 0 : Number(form.dsaCount),
          devWork: form.devWork,
          exercised: form.exercised,
          productiveHours: form.productiveHours === '' ? 0 : Number(form.productiveHours),
          incompleteItems: form.incompleteItems,
          tomorrowPlan: form.tomorrowPlan,
        }),
      });
      setMsg('Daily review saved.');
      if (onSaved) onSaved();
      setTimeout(() => onClose(), 500);
    } catch (err) {
      setMsg(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <h2>Daily Progress Update</h2>
            <p className="page-subtitle">All fields are optional — save now and edit anytime.</p>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="form-row" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
            <div className="field">
              <label>Date</label>
              <input className="input" type="date" value={reviewDate} onChange={(e) => setReviewDate(e.target.value)} />
            </div>
            <div className="field">
              <label>Productive Hours</label>
              <input
                className="input"
                type="number"
                min="0"
                max="24"
                step="0.5"
                placeholder="e.g. 5.5"
                value={form.productiveHours}
                onChange={(e) => setForm({ ...form, productiveHours: e.target.value })}
              />
            </div>
            <div className="field">
              <label>DSA Count</label>
              <input
                className="input"
                type="number"
                min="0"
                max="50"
                value={form.dsaCount}
                onChange={(e) => setForm({ ...form, dsaCount: e.target.value })}
              />
            </div>
          </div>

          <div className="field">
            <label>What did I accomplish today?</label>
            <textarea
              className="textarea"
              placeholder="Completed OS scheduling notes, solved 2 LeetCode mediums..."
              value={form.accomplishments}
              onChange={(e) => setForm({ ...form, accomplishments: e.target.value })}
            />
          </div>

          <div className="field">
            <label>Which DSA problems did I solve?</label>
            <textarea
              className="textarea"
              placeholder="Two Sum, Longest Substring Without Repeating Characters..."
              value={form.dsaProblems}
              onChange={(e) => setForm({ ...form, dsaProblems: e.target.value })}
            />
          </div>

          <div className="field">
            <label>What programming or development work did I complete?</label>
            <textarea
              className="textarea"
              placeholder="Spring Boot REST endpoint, RAG ingestion script..."
              value={form.devWork}
              onChange={(e) => setForm({ ...form, devWork: e.target.value })}
            />
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.9rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={form.exercised}
              onChange={(e) => setForm({ ...form, exercised: e.target.checked })}
              style={{ width: 16, height: 16 }}
            />
            Did I exercise today?
          </label>

          <div className="field">
            <label>What did I fail to complete?</label>
            <textarea
              className="textarea"
              placeholder="Skipped reading chapter 3..."
              value={form.incompleteItems}
              onChange={(e) => setForm({ ...form, incompleteItems: e.target.value })}
            />
          </div>

          <div className="field">
            <label>What should I improve tomorrow?</label>
            <textarea
              className="textarea"
              placeholder="Start DSA before checking phone, sleep by 11:15 PM..."
              value={form.tomorrowPlan}
              onChange={(e) => setForm({ ...form, tomorrowPlan: e.target.value })}
            />
          </div>

          {msg && <div className={`notice ${msg.includes('saved') ? 'success' : 'error'}`}>{msg}</div>}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
