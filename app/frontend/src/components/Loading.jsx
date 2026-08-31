export default function Loading({ texto = 'Cargando información...' }) {
  return (
    <div className="state-box">
      <div className="spinner" />
      <p>{texto}</p>
    </div>
  )
}
