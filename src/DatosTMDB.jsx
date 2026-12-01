import datosTMDB from './datos-tmdb.json'

export default function DatosTMDB({ pelicula }) {
  const datos = datosTMDB[pelicula.id]
  if (!datos || datos.tmdbId !== pelicula.tmdbId) return null

  return (
    <section>
      <h2>Sinopsis</h2>
      <p>{datos.sinopsis || 'Sin sinopsis disponible en castellano.'}</p>

      <small>Fuente: TMDB</small>
    </section>
  )
}
