import { useState } from 'react'
import peliculas from './peliculas.json'
import FichaPelicula from './FichaPelicula'
import ImagenTMDB from './ImagenTMDB'
import datosTMDB from './datos-tmdb.json'
import { fotogramas } from './seleccion-editorial.json'
import { sensibilidades } from './sensibilidades.mjs'
const normalizar = (texto) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

export default function Peliculas({ filtroInicial = '', peliculaId, abrirPelicula, cerrarPelicula, abrirCreador }) {
    const [busqueda, setBusqueda] = useState('')
    const [sensibilidad, setSensibilidad] = useState(filtroInicial)
    const peliculaAbierta = peliculas.find((pelicula) => pelicula.id === peliculaId)
    const resultados = peliculas.filter((pelicula) => {
        const coincideTitulo = normalizar(pelicula.titulo).includes(normalizar(busqueda))
        const coincideSensibilidad = sensibilidad === '' ||
            pelicula.sensibilidades.includes(sensibilidad)

        return coincideTitulo && coincideSensibilidad
    })
    if (peliculaAbierta) {
        return (
            <FichaPelicula
                pelicula={peliculaAbierta}
                volver={cerrarPelicula}
                textoVolver="Volver a películas"
                abrirCreador={abrirCreador}
            />
        )
    }
    return (
        <section className="catalogo">
            <h1>Películas</h1>
            <p>Explorá el cine de autor por sensibilidades.</p>

            <div className="controles controles-exploracion">
                <label>
                    Explorar por sensibilidad
                    <select
                        value={sensibilidad}
                        onChange={(evento) => setSensibilidad(evento.target.value)}
                    >
                        <option value="">Todas</option>
                        {sensibilidades.map((nombre) => (
                            <option key={nombre} value={nombre}>{nombre}</option>
                        ))}
                    </select>
                </label>

                <label>
                    Buscar por título
                    <input
                        type="search"
                        value={busqueda}
                        onChange={(evento) => setBusqueda(evento.target.value)}
                    />
                </label>
            </div>

            <ul className="grilla-peliculas">
                {resultados.map((pelicula) => {
                    const datos = datosTMDB[pelicula.id]
                    const fotograma = fotogramas[pelicula.id]
                    const rutas = [fotograma?.ruta, datos?.afiche].filter(Boolean)
                    return (
                        <li key={pelicula.id}>
                            <a href={`?pelicula=${encodeURIComponent(pelicula.id)}`} className="tarjeta-pelicula" onClick={(evento) => {
                                if (evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return
                                evento.preventDefault()
                                abrirPelicula(pelicula.id)
                                window.scrollTo(0, 0)
                            }}>
                                <ImagenTMDB rutas={rutas} size="w500" />
                                <span>{pelicula.titulo}</span>
                            </a>
                        </li>
                    )
                })}
            </ul>

            {resultados.length === 0 && <p>No hay películas que coincidan.</p>}
        </section>
    )
}
