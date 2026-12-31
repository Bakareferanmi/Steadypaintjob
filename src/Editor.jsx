import { useEffect, useState } from 'react'
import { defaults, merge } from './content.js'

const titles = {
  business: 'Business details', top: 'Top of the page', wallColours: 'Wall colours',
  servicesHeading: 'Services heading', servicesIntro: 'Services introduction', services: 'Services', reviews: 'Reviews section', galleryHeading: 'Gallery heading',
  faqHeading: 'Questions heading', faqs: 'Questions and answers', quote: 'Quote section',
  privacy: 'Privacy policy', terms: 'Terms and conditions',
  whatsappNumber: 'WhatsApp number (with country code, no +)', wallLabel: 'Colour picker label',
  formHeading: 'Review form heading', updated: 'Last updated date'
}
const label = (k) => titles[k] ?? k[0].toUpperCase() + k.slice(1)
const blank = (v) => (typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'colour' ? '#C9C6BC' : k === 'texture' ? 'plain' : blank(x)])) : '')

function Field({ name, value, shape, onChange }) {
  if (Array.isArray(value)) {
    const move = (i, by) => {
      const next = [...value]
      ;[next[i], next[i + by]] = [next[i + by], next[i]]
      onChange(next)
    }
    return (
      <div className="group">
        {value.map((item, i) => (
          <fieldset key={i}>
            <legend>{i + 1}. {item.name ?? item.question ?? item.heading}</legend>
            <Field value={item} shape={shape[0]} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} />
            <div className="actions">
              <button type="button" disabled={i === 0} onClick={() => move(i, -1)}>Up</button>
              <button type="button" disabled={i === value.length - 1} onClick={() => move(i, 1)}>Down</button>
              <button type="button" onClick={() => window.confirm('Remove this item?') && onChange(value.filter((_, j) => j !== i))}>Remove</button>
            </div>
          </fieldset>
        ))}
        <div className="actions"><button type="button" onClick={() => onChange([...value, blank(shape[0])])}>Add new</button></div>
      </div>
    )
  }
  if (typeof value === 'object') {
    return (
      <div className="group">
        {Object.keys(shape).map((k) => (
          <Field key={k} name={k} value={value[k]} shape={shape[k]} onChange={(v) => onChange({ ...value, [k]: v })} />
        ))}
      </div>
    )
  }
  const change = (e) => onChange(e.target.value)
  let input
  if (name === 'colour') input = <input type="color" value={value} onChange={change} />
  else if (name === 'texture') input = <select value={value} onChange={change}><option value="plain">Plain colour</option><option value="pebbledash">Pebbledash</option><option value="planks">Floor planks</option></select>
  else if (['text', 'headline', 'intro', 'servicesIntro', 'answer', 'note', 'copyright'].includes(name)) input = <textarea rows={name === 'text' ? 6 : 3} value={value} onChange={change} />
  else input = <input value={value} onChange={change} />
  return <label>{label(name ?? 'value')}{input}</label>
}

export default function Editor({ token, call, onDirty }) {
  const [content, setContent] = useState(null)
  const [status, setStatus] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch('/api/content', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((saved) => setContent(merge(defaults, saved)))
      // never show the editor on a failed load, or saving would overwrite earlier edits
      .catch(() => setStatus('Could not load the site content. Refresh the page.'))
  }, [])

  function edit(key, value) {
    setContent({ ...content, [key]: value })
    setStatus('You have unsaved changes.')
    onDirty(true)
  }

  async function save() {
    setSaving(true)
    setStatus('Saving…')
    try {
      await call(token, 'PUT', { content })
      setStatus('Saved. Refresh the website to see it.')
      onDirty(false)
    } catch (e) {
      setStatus(e.message)
    } finally {
      setSaving(false)
    }
  }

  if (!content) return <p role="status">{status || 'Loading…'}</p>

  return (
    <div className="editor">
      {Object.keys(defaults).map((k) => (
        <details key={k}>
          <summary>{label(k)}</summary>
          <Field name={k} value={content[k]} shape={defaults[k]} onChange={(v) => edit(k, v)} />
        </details>
      ))}
      <div className="save">
        <p role="status">{status}</p>
        <button className="btn" disabled={saving} onClick={save}>Save changes</button>
      </div>
    </div>
  )
}
