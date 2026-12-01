import { useState } from 'react'
import Inicio from './Inicio'
import Creadores from './creadores'
import Peliculas from './Peliculas'
import FichaPelicula from './FichaPelicula'
import AcercaDe from './AcercaDe'
import Contacto from './Contacto'
import Formulario from './Formulario'
import './App.css'

const secciones = ['Inicio', 'Creadores', 'Películas', 'Acerca de', 'Contacto']
const paginas = { 'Acerca de': 'acerca-de', Contacto: 'contacto', Formulario: 'formulario' }

export default function App() {
  const [seccion, setSeccion] = useState(() => {
    const parametros = new URLSearchParams(window.location.search)
    if (parametros.has('pelicula')) return 'Películas'
    return Object.keys(paginas).find((nombre) => paginas[nombre] === parametros.get('pagina')) ?? 'Inicio'
  })
  const [filtroInicial, setFiltroInicial] = useState('')
  const [funcion, setFuncion] = useState('')
  const [busquedaCreadores, setBusquedaCreadores] = useState('')
  const [personaId, setPersonaId] = useState(null)
  const [peliculaId, setPeliculaId] = useState(() =>
    new URLSearchParams(window.location.search).get('pelicula'),
  )
  const [peliculaDesdeCreadores, setPeliculaDesdeCreadores] = useState(null)

  function cerrarPelicula() {
    const url = new URL(window.location.href)
    if (url.searchParams.has('pelicula')) {
      url.searchParams.delete('pelicula')
      window.history.replaceState(window.history.state, '', url)
    }
    setPeliculaId(null)
  }

  function navegar(destino, filtro = '') {
    cerrarPelicula()
    const url = new URL(window.location.href)
    if (paginas[destino]) url.searchParams.set('pagina', paginas[destino])
    else url.searchParams.delete('pagina')
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, '', url)
    setPersonaId(null)
    setPeliculaDesdeCreadores(null)
    setFiltroInicial(filtro)
    setSeccion(destino)
    window.scrollTo(0, 0)
  }

  function abrirCreador(id) {
    navegar('Creadores')
    setPersonaId(id)
  }

  return (
    <>
      <header className="cabecera">
        <button
          type="button"
          className="monograma"
          aria-label="Miradas de Autor, ir a Inicio"
          onClick={() => navegar('Inicio')}
        >
          M/A
        </button>
        <nav aria-label="Navegación principal">
        {secciones.map((nombre) => (
          <button
            key={nombre}
            type="button"
            aria-current={seccion === nombre || (seccion === 'Formulario' && nombre === 'Contacto') ? 'page' : undefined}
            onClick={() => navegar(nombre)}
          >
            {nombre}
          </button>
        ))}
        </nav>
      </header>

      <main className={seccion === 'Inicio' ? 'inicio' : `interior ${seccion === 'Creadores' ? 'interior-creadores' : ''}`}>
        {seccion === 'Inicio' && (
          <Inicio
            abrirPeliculas={(filtro) => navegar('Películas', filtro)}
            abrirCreadores={() => navegar('Creadores')}
          />
        )}

        {seccion === 'Creadores' && (
          peliculaDesdeCreadores ? (
            <FichaPelicula
              pelicula={peliculaDesdeCreadores}
              volver={() => navegar('Creadores')}
              textoVolver="Volver a Creadores"
              abrirCreador={abrirCreador}
            />
          ) : (
            <Creadores
              funcion={funcion}
              cambiarFuncion={setFuncion}
              busqueda={busquedaCreadores}
              cambiarBusqueda={setBusquedaCreadores}
              personaId={personaId}
              cambiarPersona={(id) => {
                setPersonaId(id)
                window.scrollTo(0, 0)
              }}
              abrirPelicula={(pelicula) => {
                setPeliculaDesdeCreadores(pelicula)
                window.scrollTo(0, 0)
              }}
            />
          )
        )}

        {seccion === 'Películas' && (
          <Peliculas
            key={filtroInicial}
            filtroInicial={filtroInicial}
            peliculaId={peliculaId}
            abrirPelicula={setPeliculaId}
            cerrarPelicula={cerrarPelicula}
            abrirCreador={abrirCreador}
          />
        )}
        {seccion === 'Acerca de' && <AcercaDe />}
        {seccion === 'Contacto' && <Contacto />}
        {seccion === 'Formulario' && <Formulario />}
      </main>

      <footer className="pie">© 2026 Miradas de Autor</footer>
    </>
  )
}
