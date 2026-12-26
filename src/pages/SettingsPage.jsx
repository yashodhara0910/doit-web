import React, { useEffect, useState } from 'react';
import { Mail, ShieldCheck, AlertCircle, Send } from 'lucide-react';
import { api } from '../api/client';

export default function SettingsPage() {
  const [settings, setSettings] = useState(null);
  const [ownerName, setOwnerName] = useState('Yash');
  const [recipient, setRecipient] = useState('yashugowda617@gmail.com');
  const [enabled, setEnabled] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [testMsg, setTestMsg] = useState('');
  const [sending, setSending] = useState(false);

  const load = () => {
    api('/api/settings').then((s) => {
      setSettings(s);
      setOwnerName(s.ownerName || 'Yash');
      setRecipient(s.gmailRecipient || 'yashugowda617@gmail.com');
      setEnabled(Boolean(s.gmailEnabled));
    });
  };

  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    try {
      const updated = await api('/api/settings', {
        method: 'PUT',
        body: JSON.stringify({ ownerName, gmailRecipient: recipient, gmailEnabled: enabled }),
      });
      setSettings(updated);
      setStatusMsg('Settings saved successfully.');
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  const sendTest = async () => {
    setSending(true);
    setTestMsg('');
    try {
      const res = await api('/api/settings/test-email', {
        method: 'POST',
        body: JSON.stringify({ recipient }),
      });
      setTestMsg(res.message);
    } catch (err) {
      setTestMsg(err.message);
    } finally {
      setSending(false);
    }
  };

  if (!settings) return <div className="page-subtitle">Loading settings...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Personal preferences and daily 10:00 PM IST Gmail notification setup.</p>
        </div>
      </div>

      <div className="two-col">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Mail size={17} /> Daily 10:00 PM IST Gmail Reminder
            </h2>
            <span className={`badge ${settings.oauthConfigured ? 'badge-done' : 'badge-medium'}`}>
              {settings.oauthConfigured ? 'OAuth Ready' : 'Needs OAuth Setup'}
            </span>
          </div>

          <form className="form-stack" onSubmit={save}>
            <div className="field">
              <label>Display Name</label>
              <input className="input" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} />
            </div>

            <div className="field">
              <label>Recipient Gmail Address</label>
              <input className="input" type="email" value={recipient} onChange={(e) => setRecipient(e.target.value)} />
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.9rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
                style={{ width: 16, height: 16 }}
              />
              Enable automatic daily email at <strong>10:00 PM IST (Asia/Kolkata)</strong>
            </label>

            {statusMsg && <div className={`notice ${statusMsg.includes('saved') ? 'success' : 'error'}`}>{statusMsg}</div>}

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button className="btn btn-primary" type="submit">Save Settings</button>
              <button className="btn btn-secondary" type="button" onClick={sendTest} disabled={sending}>
                <Send size={15} /> {sending ? 'Sending...' : 'Send Test Email'}
              </button>
            </div>
            {testMsg && <div className={`notice ${testMsg.includes('successfully') ? 'success' : 'info'}`}>{testMsg}</div>}
          </form>

          <div style={{ marginTop: 20 }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
              Email Preview — Subject: {settings.emailSubject}
            </div>
            <div className="notice" style={{ whiteSpace: 'pre-line', fontSize: '0.82rem' }}>{settings.emailBody}</div>
          </div>
        </div>

        <div className="form-stack">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {settings.oauthConfigured ? <ShieldCheck size={17} color="#059669" /> : <AlertCircle size={17} color="#d97706" />}
                Authorization Setup
              </h2>
            </div>
            <p className="page-subtitle" style={{ marginBottom: 12 }}>
              Secrets are never hardcoded. Choose either method to receive your automatic 10 PM IST reminder:
            </p>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              <strong>Option A (Recommended — works even when laptop is off):</strong>
              <p style={{ marginTop: 4 }}>
                Use the included standalone Google Apps Script in <code>gmail-reminder/Code.gs</code> and follow <code>gmail-reminder/SETUP.md</code>.
              </p>
              <strong style={{ display: 'block', marginTop: 12 }}>Option B (Spring Boot Gmail API OAuth 2.0):</strong>
              <div className="code-block" style={{ marginTop: 6 }}>
{`GMAIL_REMINDER_ENABLED=true
GMAIL_SENDER=yashugowda617@gmail.com
GMAIL_RECIPIENT=yashugowda617@gmail.com
GMAIL_CLIENT_ID=<your-oauth-client-id>
GMAIL_CLIENT_SECRET=<your-oauth-client-secret>
GMAIL_REFRESH_TOKEN=<your-oauth-refresh-token>`}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Recent Reminder Logs</h2>
            </div>
            {(!settings.emailLogs || settings.emailLogs.length === 0) ? (
              <div className="empty">No reminder emails logged yet.</div>
            ) : (
              <div className="task-list">
                {settings.emailLogs.map((l) => (
                  <div key={l.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                    <span>{l.reminderDate} — {l.recipient}</span>
                    <span className={`badge ${l.status === 'SENT' ? 'badge-done' : 'badge-medium'}`}>{l.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
