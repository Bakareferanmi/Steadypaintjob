import { useEffect, useState } from 'react'
import Editor from './Editor.jsx'
import Photos from './Photos.jsx'

export default function Admin() {
  const [password, setPassword] = useState('')
  const [token, setToken] = useState('')
  const [list, setList] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [show, setShow] = useState(false)
  const [tab, setTab] = useState('reviews')
  const [dirty, setDirty] = useState(false)

  useEffect(() => {
    if (!dirty) return
    const warn = (e) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  async function call(key, method = 'GET', body) {
    const res = await fetch('/api/admin', {
      method,
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body)
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data.error || 'Could not reach the server.')
    return data
  }

  async function run(key, method, body) {
    setBusy(true)
    setError('')
    try {
      if (method) await call(key, method, body)
      setList(await call(key))
      setToken(key)
      sessionStorage.setItem('admin', key)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    const saved = sessionStorage.getItem('admin')
    if (saved) run(saved)
  }, [])

  function logout() {
    if (dirty && !window.confirm('Leave without saving your changes?')) return
    setDirty(false)
    sessionStorage.removeItem('admin')
    setToken('')
    setList(null)
    setPassword('')
  }

  if (!list) {
    return (
      <main className="admin">
        <h1>Review admin</h1>
        <form onSubmit={(e) => { e.preventDefault(); run(encodeURIComponent(password)) }}>
          <label htmlFor="password">Password</label>
          <div className="password">
            <input id="password" type={show ? 'text' : 'password'} required autoComplete="current-password" autoCapitalize="none" spellCheck={false} value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show} onClick={() => setShow(!show)}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z" />
                <circle cx="12" cy="12" r="3" />
                {show && <path d="M4 4l16 16" />}
              </svg>
            </button>
          </div>
          <button className="btn" disabled={busy}>{busy ? 'Checking…' : 'Log in'}</button>
          <p role="alert">{error}</p>
        </form>
      </main>
    )
  }

  const waiting = list.filter((r) => !r.approved).length

  return (
    <main className="admin">
      <h1>Site admin</h1>
      <div className="actions">
        <button aria-pressed={tab === 'reviews'} onClick={() => setTab('reviews')}>Reviews ({waiting})</button>
        <button aria-pressed={tab === 'gallery'} onClick={() => setTab('gallery')}>Gallery</button>
        <button aria-pressed={tab === 'site'} onClick={() => setTab('site')}>Edit site</button>
        <button onClick={logout}>Log out</button>
      </div>

      {/* stays mounted so unsaved edits survive switching tabs */}
      <div hidden={tab !== 'site'}><Editor token={token} call={call} onDirty={setDirty} /></div>

      {tab === 'gallery' && <Photos token={token} call={call} />}

      {tab === 'reviews' && (
        <>
          <p>{waiting} waiting for approval</p>
          <div className="actions"><button disabled={busy} onClick={() => run(token)}>Refresh</button></div>
          <p role="alert">{error}</p>
          {list.length === 0 && <p>No reviews yet.</p>}
      {list.map((r) => (
        <article key={r.id}>
          <strong>{r.name}</strong>
          <small>{new Date(r.created_at).toLocaleDateString('en-GB')} · {r.approved ? 'Live on website' : 'Waiting'}</small>
          <p>{r.message}</p>
          <div className="actions">
            <button className="primary" disabled={busy} onClick={() => run(token, 'PATCH', { id: Number(r.id), approved: !r.approved })}>{r.approved ? 'Hide' : 'Approve'}</button>
            <button disabled={busy} onClick={() => window.confirm('Delete this review for good?') && run(token, 'DELETE', { id: Number(r.id) })}>Delete</button>
          </div>
        </article>
      ))}
        </>
      )}
    </main>
  )
}
