import { readFile, writeFile, rename } from 'node:fs/promises'
import { sensibilidades } from '../src/sensibilidades.mjs'

const catalogo = new URL('../src/peliculas.json', import.meta.url)
const destino = new URL('../src/datos-tmdb.json', import.meta.url)
const temporal = new URL('../src/datos-tmdb.json.tmp', import.meta.url)
const personasDestino = new URL('../src/personas-tmdb.json', import.meta.url)
const cargos = {
  Director: ['dirección', 'Dirección cinematográfica'],
  'Director of Photography': ['fotografía', 'Dirección de fotografía'],
  Producer: ['producción', 'Producción'],
  'Co-Producer': ['producción', 'Coproducción'],
  'Executive Producer': ['producción', 'Producción ejecutiva'],
}
const normalizar = (texto) => texto.normalize('NFD').replace(/\p{M}/gu, '')
  .toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

async function consultar(id, idioma, extras = '', tipo = 'movie') {
  const respuesta = await fetch(
    `https://api.themoviedb.org/3/${tipo}/${id}?language=${idioma}${extras}`,
    {
      headers: { Authorization: `Bearer ${process.env.TMDB_READ_TOKEN}` },
      signal: AbortSignal.timeout(15000),
    },
  )
  if (!respuesta.ok) throw new Error(`TMDB ${id}: HTTP ${respuesta.status}`)
  return respuesta.json()
}

async function sincronizar() {
  if (!process.env.TMDB_READ_TOKEN) throw new Error('Falta TMDB_READ_TOKEN en .env.local')
  const peliculas = JSON.parse(await readFile(catalogo, 'utf8'))
  for (const pelicula of peliculas) {
    const etiquetas = pelicula.sensibilidades
    if (!etiquetas.length || new Set(etiquetas).size !== etiquetas.length ||
      etiquetas.some((etiqueta) => !sensibilidades.includes(etiqueta)) ||
      (pelicula.portada && !etiquetas.includes(pelicula.portada.sensibilidad))) {
      throw new Error(`${pelicula.titulo}: revisá las sensibilidades del catálogo`)
    }
  }
  const datos = {}
  const idsPersonas = new Set()

  for (const { id, tmdbId, titulo, direccion, estreno, verificacionTMDB } of peliculas) {
    if (!Number.isSafeInteger(tmdbId) || tmdbId <= 0) throw new Error(`${titulo}: falta un ID de TMDB válido`)
    const ficha = await consultar(tmdbId, 'es-ES',
      '&append_to_response=credits,alternative_titles,images&include_image_language=null')
    const titulos = [ficha.title, ficha.title.replace(/\s*\([^()]+\)$/, ''), ficha.original_title,
      ...ficha.alternative_titles.titles.map(({ title }) => title)]
    const coincideTitulo = titulos.some((nombre) =>
      [titulo, verificacionTMDB?.titulo].filter(Boolean).some((esperado) => normalizar(nombre) === normalizar(esperado)),
    )
    const directores = ficha.credits.crew.filter(({ job }) => job === 'Director')
    const coincideDireccion = (verificacionTMDB?.directores ?? [direccion]).every((esperado) =>
      directores.some(({ name, original_name }) => [name, original_name].filter(Boolean).some((nombre) =>
        [esperado, verificacionTMDB?.direccion].filter(Boolean)
          .some((alias) => normalizar(nombre) === normalizar(alias)),
      )),
    )

    if (!coincideTitulo || !coincideDireccion || ficha.release_date?.slice(0, 4) !== String(verificacionTMDB?.estreno ?? estreno)) {
      throw new Error(`${titulo}: revisar ${ficha.title} / ${ficha.original_title} (${ficha.release_date}), ${directores.map(({ name }) => name).join(', ')}`)
    }

    const local = await consultar(tmdbId, 'es-AR')
    const sinopsis = local.overview?.trim() || ficha.overview?.trim()
    const duracion = ficha.runtime
    const creditos = ficha.credits.crew
      .filter(({ id, job }) => Number.isSafeInteger(id) && Object.hasOwn(cargos, job))
      .map(({ id, name, job }) => {
        const [funcion, cargo] = cargos[job]
        idsPersonas.add(id)
        return { personaId: id, nombre: name, funcion, cargo }
      })

    const fotogramas = ficha.images.backdrops
      .filter(({ aspect_ratio }) => Math.abs(aspect_ratio - 16 / 9) < 0.06)
      .slice(0, 8).map(({ file_path }) => file_path)
    datos[id] = { tmdbId, sinopsis: sinopsis ?? '', duracion, creditos, fotogramas, afiche: ficha.poster_path }
    console.log(`${titulo} (${estreno}) · ${direccion} · TMDB ${tmdbId} · ${duracion} min`)
  }

  const personas = {}
  const ids = [...idsPersonas]
  for (let i = 0; i < ids.length; i += 6) {
    await Promise.all(ids.slice(i, i + 6).map(async (id) => {
      const perfil = await consultar(id, 'es-ES', '&append_to_response=movie_credits', 'person')
      const biografia = perfil.biography?.trim().split(/\n\s*\n/)[0] ?? ''
      const breve = biografia.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g)?.slice(0, 3).join('').trim() ?? biografia
      const obras = [...new Map(perfil.movie_credits.crew
        .filter(({ job, release_date }) => Object.hasOwn(cargos, job) && /^\d{4}/.test(release_date ?? ''))
        .sort((a, b) => b.vote_count - a.vote_count)
        .map((obra) => [obra.id, obra])).values()]
        .slice(0, 3).sort((a, b) => a.release_date.localeCompare(b.release_date))
      const trayectoria = obras.map(({ job, title, release_date }) =>
        `${cargos[job][1]} de «${title}» (${release_date.slice(0, 4)})`,
      )
      const resumen = trayectoria.length >= 2
        ? `Entre sus trabajos figuran ${new Intl.ListFormat('es').format(trayectoria)}.`
        : ''
      personas[id] = {
        nombre: perfil.name, retrato: perfil.profile_path, biografia: breve || resumen,
        fuente: `https://www.themoviedb.org/person/${id}?language=es-ES`,
      }
    }))
  }
  const personasTemporal = new URL('../src/personas-tmdb.json.tmp', import.meta.url)
  await writeFile(personasTemporal, JSON.stringify(personas, null, 2) + '\n')
  await writeFile(temporal, JSON.stringify(datos, null, 2) + '\n')
  await rename(personasTemporal, personasDestino)
  await rename(temporal, destino)
}

sincronizar().catch((error) => {
  console.error(error.cause?.code ?? error.message)
  process.exitCode = 1
})
