import formasDeMirar from './formas-de-mirar.json'

export default function UnaFormaDeMirar({ peliculaId }) {
  const texto = formasDeMirar[peliculaId]
  if (!texto) return null

  const [antes, despues] = texto.pista.split('Frankenstein')

  return (
    <section className="forma-de-mirar corchete-editorial" aria-labelledby="forma-de-mirar-titulo">
      <h2 id="forma-de-mirar-titulo">Una forma de mirar</h2>
      <p className="forma-de-mirar-pista">
        {antes}{despues !== undefined && <><cite>Frankenstein</cite>{despues}</>}
      </p>
      <p className="forma-de-mirar-pregunta">{texto.pregunta}</p>
    </section>
  )
}
