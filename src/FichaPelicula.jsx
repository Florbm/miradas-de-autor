import DatosTMDB from './DatosTMDB'
import ImagenTMDB from './ImagenTMDB'
import UnaFormaDeMirar from './UnaFormaDeMirar'
import datosTMDB from './datos-tmdb.json'
import { tripticos } from './seleccion-editorial.json'

const funciones = [
    ['dirección', 'Dirección'],
    ['fotografía', 'Dirección de fotografía'],
]

export default function FichaPelicula({ pelicula, volver, textoVolver, abrirCreador }) {
    const datos = datosTMDB[pelicula.id]
    const planos = tripticos[pelicula.id] ?? []
    const metadatos = [
        pelicula.estreno,
        datos?.duracion > 0 && `${datos.duracion} min`,
        ...pelicula.sensibilidades,
    ].filter(Boolean).join(' · ')

    return (
        <article className="ficha-pelicula ficha-editorial" key={pelicula.id}>
            <button type="button" onClick={volver}>← {textoVolver}</button>

            <header className="encabezado-editorial">
                <h1>{pelicula.titulo}</h1>
                <p>{metadatos}</p>
            </header>

            {planos.length > 0 && (
                <ul className={`triptico triptico-${planos.length}`} aria-label={`Fotogramas de ${pelicula.titulo}`}>
                    {planos.map(({ ruta, encuadre, alt }) => (
                        <li key={ruta} style={{ '--encuadre': encuadre || 'center' }}>
                            <ImagenTMDB rutas={[ruta]} size="w1280" alt={alt || ''} />
                        </li>
                    ))}
                </ul>
            )}

            <div className="lectura-editorial">
                <div>
                    <DatosTMDB pelicula={pelicula} />
                    <UnaFormaDeMirar peliculaId={pelicula.id} />
                </div>
                <dl className="creditos-editoriales">
                    {funciones.map(([funcion, titulo]) => {
                        const personas = [...new Map((datos?.creditos ?? [])
                            .filter((credito) => credito.funcion === funcion)
                            .map((credito) => [credito.personaId, credito])).values()]

                        return (
                            <div key={funcion}>
                                <dt>{titulo}</dt>
                                <dd>
                                    {personas.length
                                        ? personas.map(({ personaId, nombre }, indice) => {
                                            const etiqueta = funcion === 'dirección' && personas.length === 1
                                                ? pelicula.direccion : nombre
                                            return (
                                                <span key={personaId}>
                                                    {indice > 0 && ' · '}
                                                    {abrirCreador
                                                        ? <button className="enlace-ficha" type="button" onClick={() => abrirCreador(personaId)}>{etiqueta}</button>
                                                        : etiqueta}
                                                </span>
                                            )
                                        })
                                        : funcion === 'dirección' ? pelicula.direccion : 'Crédito pendiente de verificación'}
                                </dd>
                            </div>
                        )
                    })}
                </dl>
            </div>

        </article>
    )
}
