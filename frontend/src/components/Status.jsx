/** Loading skeletons and a calm error message for API sections. */
export function Skeleton({ count = 3, height = 180 }) {
  return (
    <div className="grid grid-3">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="skeleton" style={{ height }} />
      ))}
    </div>
  )
}

export function ApiError() {
  return (
    <p className="api-error">
      We couldn't load this section. Check that the Django server is running on port 8000, then refresh.
    </p>
  )
}
