'use client'

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'

const focusableSelector = 'a[href], button:not([disabled]), input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

function getFocusableElements(container: HTMLElement | null) {
  return container ? Array.from(container.querySelectorAll<HTMLElement>(focusableSelector)).filter((element) => !element.hasAttribute('hidden')) : []
}

export function ProjectCreateDialog({ onClose }: { onClose: () => void }) {
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const dialogRef = useRef<HTMLFormElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const focusInitialControl = window.setTimeout(() => getFocusableElements(dialogRef.current)[0]?.focus(), 0)
    return () => {
      window.clearTimeout(focusInitialControl)
      if (previousFocusRef.current?.isConnected) previousFocusRef.current.focus()
    }
  }, [])

  function handleKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
      return
    }
    if (event.key !== 'Tab') return

    const controls = getFocusableElements(dialogRef.current)
    if (controls.length === 0) {
      event.preventDefault()
      return
    }
    const first = controls[0]
    const last = controls[controls.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError('')

    try {
      const form = new FormData(event.currentTarget)
      const response = await fetch('/api/projects', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.fromEntries(form)) })
      const payload = await response.json().catch(() => null) as { id?: unknown; error?: unknown } | null
      if (!response.ok || typeof payload?.id !== 'number') {
        setError(typeof payload?.error === 'string' ? payload.error : '保存失败，请重试。')
        return
      }
      window.location.assign(`/projects/${payload.id}`)
    } catch {
      setError('保存失败，请重试。')
    } finally {
      setSaving(false)
    }
  }

  return <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="新建项目"><form className="modal" ref={dialogRef} onSubmit={submit} onKeyDown={handleKeyDown} aria-describedby={error ? 'project-create-error' : undefined}><h2 style={{ marginTop: 0 }}>新建项目</h2><div className="form-grid"><label className="field"><span>项目名称</span><input name="name" aria-label="项目名称" required /></label><label className="field"><span>项目类别</span><input name="category" aria-label="项目类别" required /></label><label className="field"><span>承担主体</span><input name="entity" aria-label="承担主体" required /></label><label className="field"><span>项目负责人</span><input name="owner" aria-label="项目负责人" required /></label><label className="field"><span>起始日期</span><input type="date" name="startDate" aria-label="起始日期" required /></label><label className="field"><span>结束日期</span><input type="date" name="endDate" aria-label="结束日期" required /></label><label className="field"><span>项目总经费（万元）</span><input type="number" min="0" name="totalBudget" aria-label="项目总经费（万元）" required /></label><label className="field"><span>财政经费（万元）</span><input type="number" min="0" name="fiscalBudget" aria-label="财政经费（万元）" required /></label><label className="field full"><span>参与单位</span><input name="partners" aria-label="参与单位" /></label><label className="field full"><span>重要进展</span><textarea name="progressNote" aria-label="重要进展" rows={3} /></label></div>{error && <p id="project-create-error" className="form-feedback" role="alert">{error}</p>}<div className="actions"><button type="button" className="button secondary" onClick={onClose}>取消</button><button className="button" disabled={saving} aria-busy={saving}>{saving ? '保存中…' : '保存项目'}</button></div></form></div>
}
