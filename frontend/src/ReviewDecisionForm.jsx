import React, { useRef, useState } from 'react';

export const DECISION_LABELS = { interview: '进入面试', hold: '暂缓', reject: '不推进' };

export default function ReviewDecisionForm({ task, call, onSaved }) {
  const [decision, setDecision] = useState(task.review_decision ?? '');
  const [note, setNote] = useState(task.review_note ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const inFlight = useRef(false);
  const changed = decision !== task.review_decision || note.trim() !== (task.review_note ?? '');

  async function save(event) {
    event.preventDefault();
    if (!decision || !changed || inFlight.current) return;
    inFlight.current = true;
    setSaving(true);
    setError('');
    try {
      const updated = await call(`/resume-reviews/${task.id}/decision`, {
        method: 'PUT',
        body: { review_decision: decision, review_note: note.trim() || null },
      });
      setDecision(updated.review_decision);
      setNote(updated.review_note ?? '');
      onSaved(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      inFlight.current = false;
      setSaving(false);
    }
  }

  return <form className="jd-card review-report" onSubmit={save} aria-labelledby="decision-heading">
    <div className="jd-detail-heading">
      <h2 id="decision-heading">HR 复核</h2>
      <span className="jd-badge" role="status">{task.review_decision
        ? '已保存 · ' + DECISION_LABELS[task.review_decision] : '待复核'}</span>
    </div>
    {task.reviewed_at && <p className="jd-meta">复核时间 {new Date(task.reviewed_at).toLocaleString('zh-CN')}
      <br />复核人账号 ID {task.reviewed_by}</p>}
    <fieldset className="form-grid" disabled={saving}>
      <label>复核决定<select required value={decision} onChange={e => setDecision(e.target.value)}>
        <option value="" disabled>请选择</option>
        {Object.entries(DECISION_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select></label>
      <label className="full">复核备注（选填）<textarea rows={3} value={note} onChange={e => setNote(e.target.value)} /></label>
    </fieldset>
    {error && <div className="alert error" role="alert">{error}</div>}
    <div className="jd-actions"><button className="button primary" disabled={saving || !decision || !changed}>
      {saving ? '保存中…' : '保存复核决定'}
    </button></div>
  </form>;
}
