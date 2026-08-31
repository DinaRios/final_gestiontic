export default function EmptyState({ texto = 'No hay información disponible para los filtros seleccionados.' }) {
  return (
    <div className="state-box">
      <p>{texto}</p>
    </div>
  )
}
