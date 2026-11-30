export function ResourceState({ loading, error, retry }: { loading: boolean; error: string; retry: () => void }) {
  return loading ? <p className="resource-loading" role="status">Cargando…</p> : error ? <div className="panel form-stack resource-error"><p role="alert" className="error">{error}</p><button type="button" className="secondary" onClick={retry}>Reintentar</button></div> : null;
}
