export function extrairData<T>(payload: T | { data: T; success?: boolean }): T {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as { data: T }).data
  }
  return payload as T
}
