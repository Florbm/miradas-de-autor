import peliculas from './peliculas.json'
import datosTMDB from './datos-tmdb.json'
import perfiles from './personas-tmdb.json'
import ImagenTMDB from './ImagenTMDB'
import seleccion from './seleccion-editorial.json'

const { fotogramas, biografias, retratos = {}, fotogramasPorPersona = {} } = seleccion

const funciones = [
  ['', 'Todas'],
  ['dirección', 'Dirección'],
  ['fotografía', 'Dirección de fotografía'],
  ['producción', 'Producción'],
]

const personasPorId = new Map()

for (const pelicula of peliculas) {
  const datos = datosTMDB[pelicula.id]
  if (datos?.tmdbId !== pelicula.tmdbId) continue

  for (const { personaId, nombre, funcion, cargo } of datos?.creditos ?? []) {
    if (!personasPorId.has(personaId)) {
      personasPorId.set(personaId, {
        id: personaId, nombre: perfiles[personaId]?.nombre || nombre,
        obras: new Map(), funciones: new Set(), cargos: new Set(),
      })
    }
    const persona = personasPorId.get(personaId)
    persona.funciones.add(funcion)
    persona.cargos.add(cargo)
    if (!persona.obras.has(pelicula.id)) {
      persona.obras.set(pelicula.id, { pelicula, cargos: new Set() })
    }
    persona.obras.get(pelicula.id).cargos.add(cargo)
  }
}

const rutaRetrato = (id) => retratos[id]?.ruta ?? perfiles[id]?.retrato
const encuadreRetrato = (id) => {
  const encuadre = retratos[id]?.encuadre
  return encuadre && {
    '--posicion-retrato': encuadre.posicion,
    '--escala-retrato': encuadre.escala,
    '--origen-retrato': encuadre.origen,
  }
}
const personas = [...personasPorId.values()].sort((a, b) =>
  Number(Boolean(rutaRetrato(b.id))) - Number(Boolean(rutaRetrato(a.id))) ||
  a.nombre.localeCompare(b.nombre, 'es'),
)
const normalizar = (texto) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

export default function Creadores({
  funcion, cambiarFuncion, busqueda, cambiarBusqueda, personaId, cambiarPersona, abrirPelicula,
}) {
  const personaAbierta = personasPorId.get(personaId)

  if (personaAbierta) {
    const perfil = perfiles[personaId]
    const obras = [...personaAbierta.obras.values()].sort((a, b) => a.pelicula.estreno - b.pelicula.estreno)
    const fotogramaEditorial = fotogramasPorPersona[personaId]
    const obraRepresentativa = personaAbierta.obras.get(fotogramaEditorial?.peliculaId) ||
      (personaAbierta.id === 1632 &&
      obras.find(({ pelicula }) => pelicula.id === 'paris-texas')) ||
      obras.find(({ pelicula }) => fotogramas[pelicula.id])
    const fotograma = fotogramaEditorial ?? fotogramas[obraRepresentativa?.pelicula.id]
    const biografiaEditorial = biografias[personaId]
    const biografia = biografiaEditorial?.texto || perfil?.biografia
    const fuente = biografiaEditorial?.fuente || perfil?.fuente
    const retrato = retratos[personaId]

    return (
      <article className="ficha-pelicula ficha-creador" key={personaId}>
        <button type="button" onClick={() => cambiarPersona(null)}>← Volver a Creadores</button>
        <header className="encabezado-creador">
          <figure className="retrato-ficha">
            <div className="retrato" style={encuadreRetrato(personaId)}>
              <ImagenTMDB rutas={[rutaRetrato(personaId)]} size="h632" loading="eager" />
            </div>
            {retrato && <figcaption>
              <a href={retrato.fuente}>Foto de {retrato.credito}</a> ·{' '}
              <a href={retrato.enlaceLicencia}>{retrato.licencia}</a> · Encuadre y blanco y negro
            </figcaption>}
          </figure>
          <div>
            <h1>{personaAbierta.nombre}</h1>
            <p>{[...personaAbierta.cargos].join(' · ')}</p>
          </div>
        </header>
        <h2>Biografía</h2>
        <p className="biografia-creador">{biografia || 'Biografía pendiente de verificación.'}</p>
        {biografia && fuente && <a className="fuente-creador" href={fuente}>Fuente biográfica</a>}
        {biografiaEditorial?.fuenteAdicional && <> · <a className="fuente-creador" href={biografiaEditorial.fuenteAdicional}>Otra fuente</a></>}
        <h2>Filmografía en Miradas de Autor</h2>
        <ul className="lista-peliculas">
          {obras.map(({ pelicula, cargos }) => (
            <li key={pelicula.id}>
              <h2>
                <button type="button" className="abrir-ficha" onClick={() => abrirPelicula(pelicula)}>
                  {pelicula.titulo} · {pelicula.estreno}
                </button>
              </h2>
              <span>{[...cargos].join(' · ')}</span>
            </li>
          ))}
        </ul>
        {fotograma && obraRepresentativa ? (
          <figure className="fotograma-creador">
            <ImagenTMDB rutas={[fotograma.ruta]} size="w1280" alt={fotograma.alt ?? `Fotograma de ${obraRepresentativa.pelicula.titulo}`} />
            <figcaption>
              {obraRepresentativa.pelicula.titulo} · {obraRepresentativa.pelicula.estreno} · {fotograma.credito ?? `${[...obraRepresentativa.cargos].join(' y ')}: ${personaAbierta.nombre}`}
              {fotograma.fuente && <> · <a className="fuente-creador" href={fotograma.fuente}>Fuente del fotograma</a></>}
            </figcaption>
          </figure>
        ) : <p>Fotograma pendiente de selección editorial.</p>}
      </article>
    )
  }

  const resultados = personas.filter((persona) =>
    rutaRetrato(persona.id) &&
    (!funcion || persona.funciones.has(funcion)) &&
    normalizar(persona.nombre).includes(normalizar(busqueda)),
  )

  return (
    <section>
      <h1>Creadores</h1>
      <div className="controles controles-exploracion">
        <label>
          Explorar por función
          <select value={funcion} onChange={(evento) => cambiarFuncion(evento.target.value)}>
            {funciones.map(([valor, etiqueta]) => <option key={valor} value={valor}>{etiqueta}</option>)}
          </select>
        </label>
        <label>
          Buscar por nombre
          <input type="search" value={busqueda} onChange={(evento) => cambiarBusqueda(evento.target.value)} />
        </label>
      </div>

      {resultados.length > 0 && <ul className="grilla-creadores">
        {resultados.map((persona) => (
          <li key={persona.id}>
            <button type="button" className="retrato tarjeta-creador" style={encuadreRetrato(persona.id)} onClick={() => cambiarPersona(persona.id)}>
              <ImagenTMDB rutas={[rutaRetrato(persona.id)]} size="w342" />
              <span>{persona.nombre}</span>
            </button>
          </li>
        ))}
      </ul>}
      {resultados.length === 0 && <p>No se encontraron retratos con estos criterios.</p>}
    </section>
  )
}
