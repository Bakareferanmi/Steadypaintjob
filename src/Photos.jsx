import { useEffect, useState } from 'react'
import { photoUrl } from './Gallery.jsx'

// shrinks phone photos before upload so they load fast and fit in the database
async function shrink(file) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  for (const quality of [0.82, 0.65, 0.45]) {
    const image = canvas.toDataURL('image/jpeg', quality).split(',')[1]
    if (image.length <= 1500000) return image
  }
  throw new Error('too large')
}

export default function Photos({ token, call }) {
  const [list, setList] = useState(null)
  const [files, setFiles] = useState([])
  const [caption, setCaption] = useState('')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)

  async function load() {
    try {
      const res = await fetch('/api/gallery', { cache: 'no-store' })
      if (!res.ok) throw new Error()
      setList(await res.json())
    } catch {
      setStatus('Could not load the photos. Refresh the page.')
    }
  }

  useEffect(() => { load() }, [])

  async function upload(e) {
    e.preventDefault()
    const form = e.currentTarget
    setBusy(true)
    let done = 0
    try {
      for (const file of files) {
        setStatus(`Uploading ${done + 1} of ${files.length}…`)
        const image = await shrink(file).catch(() => { throw new Error(`Could not read ${file.name}. Use a JPG or PNG photo.`) })
        await call(token, 'POST', { image, caption })
        done += 1
      }
      setStatus(`${done} ${done === 1 ? 'photo' : 'photos'} added to the gallery.`)
      form.reset()
      setFiles([])
      setCaption('')
    } catch (err) {
      // keep only the photos still to send, so trying again makes no doubles
      setFiles(files.slice(done))
      setStatus(`${done} uploaded. ${err.message}`)
    } finally {
      await load()
      setBusy(false)
    }
  }

  async function remove(photo) {
    if (!window.confirm('Delete this photo for good?')) return
    setBusy(true)
    try {
      await call(token, 'DELETE', { photo: Number(photo.id) })
      setStatus('Photo deleted.')
      await load()
    } catch (err) {
      setStatus(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <form onSubmit={upload}>
        <label>Choose photos<input type="file" accept="image/*" multiple required disabled={busy} onChange={(e) => setFiles([...e.target.files])} /></label>
        <label>Caption (optional)<input value={caption} maxLength={80} disabled={busy} placeholder="e.g. Hallway repaint, Hackney" onChange={(e) => setCaption(e.target.value)} /></label>
        <button className="btn" disabled={busy || files.length === 0}>{busy ? 'Please wait…' : 'Upload'}</button>
      </form>
      <p role="status">{status}</p>
      {list?.length === 0 && <p>No photos yet. The gallery appears on the website after your first upload.</p>}
      <div className="photos">
        {list?.map((p) => (
          <figure key={p.id}>
            <img src={photoUrl(p)} alt={p.caption || 'Gallery photo'} loading="lazy" />
            {p.caption && <figcaption>{p.caption}</figcaption>}
            <div className="actions"><button disabled={busy} onClick={() => remove(p)}>Delete</button></div>
          </figure>
        ))}
      </div>
    </>
  )
}
