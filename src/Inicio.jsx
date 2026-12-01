import peliculas from './peliculas.json'

const destacadas = peliculas.filter((pelicula) => pelicula.portada)
  .sort((a, b) => Number(a.portada.sensibilidad === 'Experimental') -
    Number(b.portada.sensibilidad === 'Experimental'))

export default function Inicio({ abrirPeliculas, abrirCreadores }) {
  return (
    <>
      <header className="apertura">
        <h1>MIRADAS<br />DE AUTOR</h1>
        <p>El cine como forma de percibir el mundo.</p>
      </header>

      <section className="secuencia" aria-label="Explorar películas por sensibilidad">
        {destacadas.map(({ id, titulo, direccion, portada }) => (
          <button
            key={id}
            type="button"
            className={portada.encuadrePersona ? 'franja-cine franja-persona' : 'franja-cine'}
            style={portada.encuadrePersona ? undefined : {
              backgroundImage: `url("${portada.imagen}")`,
              backgroundPosition: portada.posicion
            }}
            onClick={() => abrirPeliculas(portada.sensibilidad)}
          >
            {portada.encuadrePersona && <img className="franja-persona-imagen" src={portada.imagen} alt="" />}
            <span className="franja-rotulo">
              <span className="franja-titulo">
                {portada.sensibilidad} <span aria-hidden="true">→</span>
              </span>
              <span className="franja-credito">{titulo} · {direccion}</span>
            </span>
          </button>
        ))}
      </section>

      <button type="button" className="barra-explorar barra-peliculas" onClick={() => abrirPeliculas()}>
        Explorar películas <span aria-hidden="true">→</span>
      </button>
      <button type="button" className="barra-explorar barra-creadores" onClick={abrirCreadores}>
        Explorar creadores <span aria-hidden="true">→</span>
      </button>
    </>
  )
}
