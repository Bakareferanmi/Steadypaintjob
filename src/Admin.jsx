import { useEffect, useState } from 'react'

export default function Admin() {
  const [password, setPassword] = useState('')
  const [token, setToken] = useState('')
  const [list, setList] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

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
          <label>Password<input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
          <button className="btn" disabled={busy}>{busy ? 'Checking…' : 'Log in'}</button>
          <p role="alert">{error}</p>
        </form>
      </main>
    )
  }

  const waiting = list.filter((r) => !r.approved).length

  return (
    <main className="admin">
      <h1>Reviews</h1>
      <p>{waiting} waiting for approval</p>
      <div className="actions">
        <button disabled={busy} onClick={() => run(token)}>Refresh</button>
        <button onClick={logout}>Log out</button>
      </div>
      <p role="alert">{error}</p>
      {list.length === 0 && <p>No reviews yet.</p>}
      {list.map((r) => (
        <article key={r.id}>
          <strong>{r.name}, {r.rating} out of 5</strong>
          <small>{new Date(r.created_at).toLocaleDateString('en-GB')} · {r.approved ? 'Live on website' : 'Waiting'}</small>
          <p>{r.message}</p>
          <div className="actions">
            <button className="primary" disabled={busy} onClick={() => run(token, 'PATCH', { id: Number(r.id), approved: !r.approved })}>{r.approved ? 'Hide' : 'Approve'}</button>
            <button disabled={busy} onClick={() => window.confirm('Delete this review for good?') && run(token, 'DELETE', { id: Number(r.id) })}>Delete</button>
          </div>
        </article>
      ))}
    </main>
  )
}
