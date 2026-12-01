import { useState } from 'react'

export default function ImagenTMDB({ rutas, size = 'w780', alt = '', loading = 'lazy' }) {
  const [indice, setIndice] = useState(0)
  const ruta = rutas[indice]
  if (!ruta) return null

  return (
    <img
      src={ruta.startsWith('/images/') ? ruta : `https://image.tmdb.org/t/p/${size}${ruta}`}
      alt={alt}
      loading={loading}
      onError={() => setIndice(indice + 1)}
    />
  )
}
