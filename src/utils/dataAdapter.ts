import { restaurantConfig } from '../config/restaurantConfig'

export interface DataResult<T> {
  data: T
  source: 'mock' | 'supabase'
  fetchedAt: string
}

/**
 * Abstraction layer prepared for future Supabase integration.
 * In Milestone 1, resolves structured mock payloads synchronously or with
 * optional simulated latency for testing loading states.
 */
export async function resolveMockResource<T>(
  payload: T,
  delayMs: number = restaurantConfig.timing.mockNetworkDelayMs,
): Promise<DataResult<T>> {
  if (delayMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, delayMs))
  }
  return {
    data: payload,
    source: restaurantConfig.dataSource.provider,
    fetchedAt: new Date().toISOString(),
  }
}
