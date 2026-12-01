import { useRef, useState } from 'react'

function indicarError(evento, mensaje) {
  const campo = evento.currentTarget
  if (campo.validity.valueMissing || !campo.value.trim()) campo.setCustomValidity(mensaje)
  else if (campo.validity.typeMismatch) campo.setCustomValidity('Ingresá una dirección de email válida.')
}

function limpiarError(evento) {
  evento.currentTarget.setCustomValidity('')
}

export default function Formulario() {
  const enviando = useRef(false)
  const [estado, setEstado] = useState('')

  async function enviar(evento) {
    evento.preventDefault()
    if (enviando.current) return

    const formulario = evento.currentTarget
    const campos = new FormData(formulario)
    for (const [nombre, mensaje] of [['nombre', 'Ingresá tu nombre.'], ['mensaje', 'Escribí un mensaje.']]) {
      if (!campos.get(nombre).trim()) {
        const campo = formulario.elements.namedItem(nombre)
        campo.setCustomValidity(mensaje)
        campo.reportValidity()
        return
      }
    }

    enviando.current = true
    setEstado('enviando')
    try {
      const respuesta = await fetch(import.meta.env.BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(campos),
      })
      if (!respuesta.ok) throw new Error('El servicio rechazó el envío.')
      formulario.reset()
      setEstado('enviado')
    } catch {
      setEstado('error')
    } finally {
      enviando.current = false
    }
  }

  return (
    <section className="pagina-informativa formulario-contacto">
      <a className="volver-contacto" href="?pagina=contacto">← Volver a Contacto</a>
      <h1>Escribí a Miradas de Autor</h1>
      <form name="contacto" method="POST" onSubmit={enviar}>
        <input type="hidden" name="form-name" value="contacto" />
        <fieldset disabled={estado === 'enviando'}>
          <label>Nombre
            <input name="nombre" autoComplete="name" required onInput={limpiarError} onInvalid={(evento) => indicarError(evento, 'Ingresá tu nombre.')} />
          </label>
          <label>Tu email
            <input type="email" name="email" autoComplete="email" required onInput={limpiarError} onInvalid={(evento) => indicarError(evento, 'Ingresá tu email.')} />
          </label>
          <label>Mensaje
            <textarea name="mensaje" rows={5} required onInput={limpiarError} onInvalid={(evento) => indicarError(evento, 'Escribí un mensaje.')} />
          </label>
          <button type="submit">Enviar mensaje →</button>
        </fieldset>
        <div role="status">
          {estado === 'enviando' && 'Enviando mensaje…'}
          {estado === 'enviado' && 'Mensaje enviado'}
          {estado === 'error' && 'No se pudo enviar el mensaje. Podés volver a intentarlo.'}
        </div>
      </form>
    </section>
  )
}
