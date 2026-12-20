import type {
  BenchmarkForecastCurrentPreparationRequest,
  BenchmarkForecastCurrentPreparationResult,
  BenchmarkForecastCurrentResult,
  BenchmarkForecastVerificationResult,
  ForecastCurrentUiState,
  InteractiveForecastCapabilityResult,
  InteractiveForecastCapabilitySeriesSnapshot,
  ProgressiveForecastPreparationSnapshot,
  ProgressiveForecastVariantSnapshot,
} from './forecast-contract'
import type { DurableForecastPreparationCommandResult } from './interactive-current-preparation'
import { isRenderableCurrentResult } from './forecast-contract'
import {
  buildForecastCorrelationHeaders,
  createForecastCorrelationId,
} from './forecast-correlation'

type FetchLike = (input: string, init?: RequestInit) => Promise<Response>

export type ForecastUiVisibleAckInput = BenchmarkForecastCurrentPreparationRequest & {
  correlationId: string
  layer: 'CURRENT' | 'VERIFICATION'
  pageInstanceId: string
  clientVisibleAt: string
  responseToVisibleMs: number | null
}

type ExplicitPreparationDependencies = {
  prepareCurrent: (input: BenchmarkForecastCurrentPreparationRequest) => Promise<BenchmarkForecastCurrentPreparationResult>
  readPrepared: (input: BenchmarkForecastCurrentPreparationRequest) => Promise<BenchmarkForecastCurrentResult>
}

type WarmCurrentForecastDependencies = {
  readCapability: (input: BenchmarkForecastCurrentPreparationRequest) => Promise<InteractiveForecastCapabilityResult>
  prepareCurrent: (input: BenchmarkForecastCurrentPreparationRequest) => Promise<BenchmarkForecastCurrentPreparationResult>
  readPrepared: (input: BenchmarkForecastCurrentPreparationRequest) => Promise<BenchmarkForecastCurrentResult>
}

export function shouldReadCurrentForecast(options: {
  showForecast: boolean
  isForecastPortfolioVariant: boolean
  seriesId: string | null
}) {
  return options.showForecast && options.isForecastPortfolioVariant && Boolean(options.seriesId)
}

export function resolveForecastCurrentUiState(result: BenchmarkForecastCurrentResult): ForecastCurrentUiState {
  if (result.status === 'AVAILABLE') {
    if (!isRenderableCurrentResult(result)) {
      return 'NOT_PREPARED'
    }

    if (result.targetBasis === 'POINT_IN_TIME' && result.freshness?.status === 'STALE') {
      return 'NOT_PREPARED'
    }

    return 'AVAILABLE'
  }

  const reason = result.reason.toUpperCase()
  if (reason.includes('UNSUPPORTED')) {
    return 'UNSUPPORTED'
  }

  return 'NOT_PREPARED'
}

export function resolveSelectedProgressiveVariant(
  snapshot: ProgressiveForecastPreparationSnapshot | null,
  input: BenchmarkForecastCurrentPreparationRequest,
) {
  return snapshot?.variants.find((variant) => (
    variant.seriesId === input.seriesId
    && variant.modelId === input.modelId
    && variant.targetBasis === input.targetBasis
  )) ?? null
}

export function resolveForecastCurrentDisplayState(
  currentState: ForecastCurrentUiState,
  variant: ProgressiveForecastVariantSnapshot | null,
): ForecastCurrentUiState {
  return currentState
}

export function resolveForecastCurrentObservedProgressState(
  currentState: ForecastCurrentUiState,
  variant: ProgressiveForecastVariantSnapshot | null,
): Extract<ForecastCurrentUiState, 'PREPARING' | 'QUEUED'> | null {
  if (currentState !== 'NOT_PREPARED' || !variant) {
    return null
  }

  if (variant.currentState === 'PREPARING') return 'PREPARING'
  if (variant.currentState === 'QUEUED') return 'QUEUED'
  return null
}

export function shouldShowExplicitCurrentPreparation(
  state: ForecastCurrentUiState,
  result: BenchmarkForecastCurrentResult | null,
) {
  return state === 'NOT_PREPARED' && result?.status === 'NOT_AVAILABLE'
}

export function shouldPrepareCurrentForecastFromCapability(capability: InteractiveForecastCapabilityResult) {
  return capability.currentReadiness === 'NOT_PREPARED'
    && (capability.status === 'PREPARATION_REQUIRED' || capability.status === 'NOT_PREPARED')
}

export async function readCurrentForecastCapabilityThroughDashboard(
  fetchLike: FetchLike,
  input: BenchmarkForecastCurrentPreparationRequest,
  signal?: AbortSignal,
) {
  const params = new URLSearchParams({
    seriesId: input.seriesId,
    modelId: input.modelId,
    targetBasis: input.targetBasis,
  })
  const response = await fetchLike(`/api/benchmark-forecast/current/capability?${params.toString()}`, {
    cache: 'no-store',
    signal,
  })
  const payload = await response.json() as InteractiveForecastCapabilityResult | { error?: string }

  if (!response.ok) {
    throw new Error('error' in payload ? payload.error ?? 'Forecast capability unavailable' : 'Forecast capability unavailable')
  }

  return payload as InteractiveForecastCapabilityResult
}

export async function readCurrentForecastCapabilitiesThroughDashboard(
  fetchLike: FetchLike,
  seriesId: string,
  signal?: AbortSignal,
) {
  const params = new URLSearchParams({ seriesId })
  const response = await fetchLike(`/api/benchmark-forecast/current/capabilities?${params.toString()}`, {
    cache: 'no-store',
    signal,
  })
  const payload = await response.json() as InteractiveForecastCapabilitySeriesSnapshot | { error?: string }

  if (!response.ok) {
    throw new Error('error' in payload ? payload.error ?? 'Forecast capabilities unavailable' : 'Forecast capabilities unavailable')
  }

  return payload as InteractiveForecastCapabilitySeriesSnapshot
}

export async function readPreparedCurrentForecastThroughDashboard(
  fetchLike: FetchLike,
  input: BenchmarkForecastCurrentPreparationRequest,
  signal?: AbortSignal,
) {
  const params = new URLSearchParams({
    seriesId: input.seriesId,
    model: input.modelId,
    targetBasis: input.targetBasis,
  })
  if (input.sourceFrequency && input.targetCadence) {
    params.set('sourceFrequency', input.sourceFrequency)
    params.set('targetCadence', input.targetCadence)
  }
  const response = await fetchLike(`/api/benchmark-forecast/current?${params.toString()}`, {
    cache: 'no-store',
    signal,
  })
  const payload = await response.json() as BenchmarkForecastCurrentResult | { error?: string }

  if (!response.ok) {
    throw new Error('error' in payload ? payload.error ?? 'Forecast unavailable' : 'Forecast unavailable')
  }

  return payload as BenchmarkForecastCurrentResult
}

export async function requestExplicitCurrentForecastPreparationThroughDashboard(
  fetchLike: FetchLike,
  input: BenchmarkForecastCurrentPreparationRequest,
  signal?: AbortSignal,
  correlationId?: string,
) {
  const resolvedCorrelationId = createForecastCorrelationId(correlationId)
  const response = await fetchLike('/api/benchmark-forecast/current/prepare', {
    method: 'POST',
    cache: 'no-store',
    signal,
    headers: {
      'Content-Type': 'application/json',
      ...buildForecastCorrelationHeaders(resolvedCorrelationId),
    },
    body: JSON.stringify(input),
  })
  const payload = await response.json() as BenchmarkForecastCurrentPreparationResult | { error?: string }

  if (!response.ok) {
    throw new Error('error' in payload ? payload.error ?? 'Forecast preparation failed.' : 'Forecast preparation failed.')
  }

  return payload as BenchmarkForecastCurrentPreparationResult
}

export async function requestExplicitVerificationPreparationThroughDashboard(
  fetchLike: FetchLike,
  input: BenchmarkForecastCurrentPreparationRequest,
  signal?: AbortSignal,
  correlationId?: string,
) {
  const resolvedCorrelationId = createForecastCorrelationId(correlationId)
  const response = await fetchLike('/api/benchmark-forecast/verification/prepare', {
    method: 'POST',
    cache: 'no-store',
    signal,
    headers: {
      'Content-Type': 'application/json',
      ...buildForecastCorrelationHeaders(resolvedCorrelationId),
    },
    body: JSON.stringify(input),
  })
  const payload = await response.json() as DurableForecastPreparationCommandResult | { error?: string }
  if (!response.ok) {
    throw new Error('error' in payload ? payload.error ?? 'Historical Verification queue request failed.' : 'Historical Verification queue request failed.')
  }
  return payload as DurableForecastPreparationCommandResult
}

export async function readProgressiveForecastPreparationThroughDashboard(
  fetchLike: FetchLike,
  input: BenchmarkForecastCurrentPreparationRequest,
  signal?: AbortSignal,
  correlationId?: string,
) {
  const resolvedCorrelationId = createForecastCorrelationId(correlationId)
  const response = await fetchLike('/api/benchmark-forecast/progressive', {
    method: 'POST',
    cache: 'no-store',
    signal,
    headers: {
      'Content-Type': 'application/json',
      ...buildForecastCorrelationHeaders(resolvedCorrelationId),
    },
    body: JSON.stringify(input),
  })
  const payload = await response.json() as ProgressiveForecastPreparationSnapshot | { error?: string }

  if (!response.ok) {
    throw new Error('error' in payload ? payload.error ?? 'Forecast progressive preparation unavailable' : 'Forecast progressive preparation unavailable')
  }

  return payload as ProgressiveForecastPreparationSnapshot
}

export type PreparedVerificationScope = 'FAST' | 'FULL'

export async function readPreparedVerificationThroughDashboard(
  fetchLike: FetchLike,
  input: BenchmarkForecastCurrentPreparationRequest & { verificationScope?: PreparedVerificationScope },
  signal?: AbortSignal,
  correlationId?: string,
) {
  const params = new URLSearchParams({
    seriesId: input.seriesId,
    model: input.modelId,
    targetBasis: input.targetBasis,
  })
  if (input.sourceFrequency && input.targetCadence) {
    params.set('sourceFrequency', input.sourceFrequency)
    params.set('targetCadence', input.targetCadence)
  }
  if (input.verificationScope) {
    params.set('verificationScope', input.verificationScope)
  }
  const headers = correlationId
    ? buildForecastCorrelationHeaders(createForecastCorrelationId(correlationId))
    : undefined
  const response = await fetchLike(`/api/benchmark-forecast/verification?${params.toString()}`, {
    cache: 'no-store',
    signal,
    headers,
  })
  const payload = await response.json() as BenchmarkForecastVerificationResult | { error?: string }
  if (!response.ok) {
    throw new Error('error' in payload ? payload.error ?? 'Historical Verification unavailable' : 'Historical Verification unavailable')
  }
  return payload as BenchmarkForecastVerificationResult
}

const PROGRESSIVE_POLL_RETRY_DELAYS_MS = [1_000, 2_500, 5_000] as const

export function resolveProgressivePollingRetryDelayMs(consecutiveFailureCount: number) {
  return PROGRESSIVE_POLL_RETRY_DELAYS_MS[consecutiveFailureCount] ?? null
}

export function waitForProgressivePollingRetry(delayMs: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('The operation was aborted.', 'AbortError'))
      return
    }

    const timeout = setTimeout(() => {
      signal?.removeEventListener('abort', handleAbort)
      resolve()
    }, delayMs)
    const handleAbort = () => {
      clearTimeout(timeout)
      reject(new DOMException('The operation was aborted.', 'AbortError'))
    }
    signal?.addEventListener('abort', handleAbort, { once: true })
  })
}

export async function acknowledgeForecastVisibleThroughDashboard(
  fetchLike: FetchLike,
  input: ForecastUiVisibleAckInput,
) {
  const response = await fetchLike('/api/benchmark-forecast/telemetry', {
    method: 'POST',
    cache: 'no-store',
    keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...input,
      targetSemantics: input.targetBasis === 'POINT_IN_TIME'
        ? 'ROLLING_DAILY_POINT_IN_TIME'
        : input.targetBasis,
    }),
  })
  if (!response.ok) throw new Error('Forecast UI visibility acknowledgement failed.')
  return response.json() as Promise<{ recorded?: boolean }>
}

export async function warmCurrentForecastThroughDashboard(
  fetchLike: FetchLike,
  input: BenchmarkForecastCurrentPreparationRequest,
  signal?: AbortSignal,
  dependencies?: Partial<WarmCurrentForecastDependencies>,
) {
  const resolvedDependencies: WarmCurrentForecastDependencies = {
    readCapability: dependencies?.readCapability ?? ((request) => readCurrentForecastCapabilityThroughDashboard(fetchLike, request, signal)),
    prepareCurrent: dependencies?.prepareCurrent ?? ((request) => requestExplicitCurrentForecastPreparationThroughDashboard(fetchLike, request, signal)),
    readPrepared: dependencies?.readPrepared ?? ((request) => readPreparedCurrentForecastThroughDashboard(fetchLike, request, signal)),
  }

  const capability = await resolvedDependencies.readCapability(input)
  const preparedReadInput = capability.sourceFrequency && capability.targetCadence
    ? {
        ...input,
        sourceFrequency: capability.sourceFrequency,
        targetCadence: capability.targetCadence,
      }
    : input

  if (capability.currentReadiness === 'READY' || capability.status === 'READY') {
    const currentResult = await resolvedDependencies.readPrepared(preparedReadInput)
    return {
      capability,
      preparation: null,
      currentResult,
      currentState: resolveForecastCurrentUiState(currentResult),
      prepareAttempted: false,
    } as const
  }

  if (!shouldPrepareCurrentForecastFromCapability(capability)) {
    return {
      capability,
      preparation: null,
      currentResult: null,
      currentState: capability.status === 'FAILED' ? 'FAILED' : 'UNSUPPORTED',
      prepareAttempted: false,
    } as const
  }

  const preparation = await resolvedDependencies.prepareCurrent(input)
  if (preparation.state !== 'READY') {
    return {
      capability,
      preparation,
      currentResult: null,
      currentState: preparation.state === 'FAILED'
        ? 'FAILED'
        : preparation.state === 'PREPARING'
          ? 'PREPARING'
          : preparation.state === 'QUEUED'
            ? 'QUEUED'
            : 'UNSUPPORTED',
      prepareAttempted: preparation.prepareAttempted,
    } as const
  }

  const currentResult = await resolvedDependencies.readPrepared(preparedReadInput)
  const currentState = resolveForecastCurrentUiState(currentResult)

  return {
    capability,
    preparation,
    currentResult,
    currentState: currentState === 'AVAILABLE' ? currentState : 'FAILED',
    prepareAttempted: preparation.prepareAttempted,
  } as const
}

export async function explicitlyPrepareForecastCurrent(
  input: BenchmarkForecastCurrentPreparationRequest,
  dependencies: ExplicitPreparationDependencies,
) {
  const preparation = await dependencies.prepareCurrent(input)

  if (preparation.state !== 'READY') {
    return {
      preparation,
      currentResult: null,
      currentState: preparation.state === 'UNSUPPORTED'
        ? 'UNSUPPORTED'
        : preparation.state === 'PREPARING'
          ? 'PREPARING'
          : preparation.state === 'QUEUED'
            ? 'QUEUED'
            : 'FAILED',
      rereadAttempted: false,
      errorMessage: preparation.reason,
    } as const
  }

  const currentResult = await dependencies.readPrepared(input)
  const currentState = resolveForecastCurrentUiState(currentResult)
  if (currentState !== 'AVAILABLE') {
    return {
      preparation,
      currentResult,
      currentState: 'FAILED',
      rereadAttempted: true,
      errorMessage: 'Prepared Current Forecast read did not become AVAILABLE after preparation.',
    } as const
  }

  return {
    preparation,
    currentResult,
    currentState,
    rereadAttempted: true,
    errorMessage: null,
  } as const
}
