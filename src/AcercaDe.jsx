import { dipticoAcercaDe } from './seleccion-editorial.json'

export default function AcercaDe() {
  return (
    <section className="pagina-informativa acerca-de">
      <div className="acerca-de-texto">
        <h1>¿Qué acerca<br />una película<br />a otra?</h1>
        <div className="texto-informativo">
          <p>En <cite>Paterson</cite>, un chofer de colectivo escribe poemas en las pausas de su jornada. En <cite>Perfect Days</cite>, Hirayama levanta la cámara hacia las copas de los árboles. Uno encuentra un verso; el otro, una fotografía. Esa atención a lo cotidiano acerca dos películas que transcurren a miles de kilómetros.</p>
          <p><cite>Miradas de Autor</cite> reúne películas por sensibilidades. Podés empezar por una que te atraiga y descubrir qué comparten obras de distintas épocas y lugares. En cada ficha, tres fotogramas y una pregunta te invitan a detenerte en cómo está hecha la película. Desde los créditos podés seguir el recorrido hacia quienes la crearon.</p>
        </div>
      </div>
      <div className="diptico-acerca-de">
        {dipticoAcercaDe.map(({ id, titulo, estreno, ruta, alt, encuadre }) => (
          <figure key={id}>
            <img src={`${import.meta.env.BASE_URL}${ruta}`} alt={alt} style={{ objectPosition: encuadre }} />
            <figcaption>
              <a href={`?pelicula=${id}`}><cite>{titulo}</cite> ({estreno})</a>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
