export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./sentry.server.config')
    if(process.env.NEXT_PHASE!=='phase-production-build'
      &&process.env.PROFITIA_BENCHMARK_DISCOVERY_ENABLED!==undefined
      &&process.env.PROFITIA_BENCHMARK_DISCOVERY_ENABLED!=='false'){
      const {startFinderSourceContinuity}=await import('./lib/benchmark/discovery-continuity')
      await startFinderSourceContinuity()
    }
    if (process.env.NEXT_PHASE !== 'phase-production-build' && process.env.PROFITIA_MARKET_HISTORY_ENABLED === 'true') {
      const {startMarketHistoryContinuity} = await import('./lib/market-data/history-runtime')
      startMarketHistoryContinuity()
    }
    // The admitted product retention policy must resume after a server restart,
    // even if no one opens a conversation. This never calls the model.
    if(process.env.PROFITIA_ASSISTANT_ENABLED==='true'){
      const {getSg2SelectionRuntime}=await import('./lib/platform/private-runtime')
      const runtime=getSg2SelectionRuntime()
      if(runtime.provider!=='clerk'||!runtime.assistantReady)throw Error('Assistant Development configuration unavailable')
      await runtime.assistantReady()
    }
  }
  if (process.env.NEXT_RUNTIME === 'edge') await import('./sentry.edge.config')
}
