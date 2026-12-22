// Presentation only. No token, permission, scope or upstream route is changed.
export function isPreparedForecastPilotVisible(mode: string, picker: boolean, origin: string, privateEnabled: boolean): boolean {
  return mode === 'clerk' && !picker && (origin === 'https://dev-sg2.spendguru.app'
    || privateEnabled === true && origin === 'https://improved-zebra-r4jj9q55w56jcx9wx-3671.app.github.dev')
}
