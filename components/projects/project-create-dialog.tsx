'use client'

import { useState } from 'react'

export function ProjectCreateDialog({ onClose }: { onClose: () => void }) {
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true); setError('')
    const form = new FormData(event.currentTarget)
    const response = await fetch('/api/projects', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.fromEntries(form)) })
    const payload = await response.json()
    if (!response.ok) { setError(payload.error ?? '保存失败，请重试。'); setSaving(false); return }
    window.location.assign(`/projects/${payload.id}`)
  }
  return <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="新建项目"><form className="modal" onSubmit={submit}><h2 style={{ marginTop: 0 }}>新建项目</h2><div className="form-grid"><label className="field"><span>项目名称</span><input name="name" aria-label="项目名称" required /></label><label className="field"><span>项目类别</span><input name="category" aria-label="项目类别" required /></label><label className="field"><span>承担主体</span><input name="entity" aria-label="承担主体" required /></label><label className="field"><span>项目负责人</span><input name="owner" aria-label="项目负责人" required /></label><label className="field"><span>起始日期</span><input type="date" name="startDate" aria-label="起始日期" required /></label><label className="field"><span>结束日期</span><input type="date" name="endDate" aria-label="结束日期" required /></label><label className="field"><span>项目总经费（万元）</span><input type="number" min="0" name="totalBudget" aria-label="项目总经费（万元）" required /></label><label className="field"><span>财政经费（万元）</span><input type="number" min="0" name="fiscalBudget" aria-label="财政经费（万元）" required /></label><label className="field full"><span>参与单位</span><input name="partners" aria-label="参与单位" /></label><label className="field full"><span>重要进展</span><textarea name="progressNote" aria-label="重要进展" rows={3} /></label></div>{error && <p className="error">{error}</p>}<div className="actions"><button type="button" className="button secondary" onClick={onClose}>取消</button><button className="button" disabled={saving}>{saving ? '保存中…' : '保存项目'}</button></div></form></div>
}
