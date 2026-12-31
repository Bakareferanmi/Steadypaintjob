import { useEffect, useRef, useState } from 'react'

const photoUrl = (p) => `/api/gallery?id=${p.id}`
export const thumbUrl = (p) => `${photoUrl(p)}&size=thumb`

export default function Gallery({ heading, photos }) {
  const [shown, setShown] = useState(9)
  const [active, setActive] = useState(null)
  const dialog = useRef(null)

  useEffect(() => {
    if (active) dialog.current.showModal()
  }, [active])

  if (photos.length === 0) return null

  return (
    <section id="gallery" className="gallery">
      <h2>{heading}</h2>
      <div className="photos">
        {photos.slice(0, shown).map((p) => (
          <figure key={p.id}>
            <button aria-label={`Enlarge ${p.caption || 'photo'}`} onClick={() => setActive(p)}>
              <img src={thumbUrl(p)} alt={p.caption || 'Our painting and decorating work'} loading="lazy" />
            </button>
            {p.caption && <figcaption>{p.caption}</figcaption>}
          </figure>
        ))}
      </div>
      {photos.length > shown && <button className="more" onClick={() => setShown(shown + 9)}>Show more photos</button>}
      {active && (
        <dialog ref={dialog} className="lightbox" onClose={() => setActive(null)} onClick={() => dialog.current.close()}>
          <img src={photoUrl(active)} alt={active.caption || 'Our painting and decorating work'} />
          <p>{active.caption}</p>
          <button>Close</button>
        </dialog>
      )}
    </section>
  )
}
