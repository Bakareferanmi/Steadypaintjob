import { useEffect, useRef, useState } from 'react'

const photoUrl = (p) => `/api/gallery?id=${p.id}`
export const thumbUrl = (p) => `${photoUrl(p)}&size=thumb`

const PER_PAGE = 9
const altText = (p) => p.caption || 'Our painting and decorating work'

export default function Gallery({ heading, photos }) {
  const [page, setPage] = useState(0)
  const [start, setStart] = useState(null)
  const [current, setCurrent] = useState(0)
  const dialog = useRef(null)
  const track = useRef(null)
  const section = useRef(null)

  useEffect(() => {
    if (start === null) return
    dialog.current.showModal()
    // open on the photo that was tapped
    track.current.scrollLeft = start * track.current.clientWidth
  }, [start])

  if (photos.length === 0) return null

  const pages = Math.ceil(photos.length / PER_PAGE)
  const first = page * PER_PAGE

  function turn(to) {
    setPage(to)
    section.current.scrollIntoView()
  }

  function open(i) {
    setCurrent(i)
    setStart(i)
  }

  const slide = (by) => track.current.scrollBy({ left: by * track.current.clientWidth, behavior: 'smooth' })

  return (
    <section id="gallery" className="gallery" ref={section}>
      <h2>{heading}</h2>
      <div className="photos">
        {photos.slice(first, first + PER_PAGE).map((p, i) => (
          <figure key={p.id}>
            <button aria-label={`Enlarge ${p.caption || 'photo'}`} onClick={() => open(first + i)}>
              <img src={thumbUrl(p)} alt={altText(p)} loading="lazy" />
            </button>
            {p.caption && <figcaption>{p.caption}</figcaption>}
          </figure>
        ))}
      </div>
      {pages > 1 && (
        <nav className="pager" aria-label="Gallery pages">
          <button disabled={page === 0} onClick={() => turn(page - 1)}>Previous</button>
          <span>Page {page + 1} of {pages}</span>
          <button disabled={page === pages - 1} onClick={() => turn(page + 1)}>Next</button>
        </nav>
      )}
      {start !== null && (
        <dialog
          ref={dialog}
          className="lightbox"
          onClose={() => setStart(null)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') { e.preventDefault(); slide(1) }
            if (e.key === 'ArrowLeft') { e.preventDefault(); slide(-1) }
          }}
        >
          <div className="viewer-bar">
            <span>{current + 1} of {photos.length}</span>
            <button onClick={() => dialog.current.close()}>Close</button>
          </div>
          <div className="track" ref={track} onScroll={(e) => setCurrent(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
            {photos.map((p, i) => (
              <figure key={p.id}>
                {/* only the photos next to the one on screen are downloaded */}
                {Math.abs(i - current) <= 1 && <img src={photoUrl(p)} alt={altText(p)} />}
              </figure>
            ))}
          </div>
          <div className="viewer-bar">
            <button aria-label="Previous photo" aria-disabled={current === 0} onClick={() => slide(-1)}>‹</button>
            <span>{photos[current]?.caption}</span>
            <button aria-label="Next photo" aria-disabled={current === photos.length - 1} onClick={() => slide(1)}>›</button>
          </div>
        </dialog>
      )}
    </section>
  )
}
