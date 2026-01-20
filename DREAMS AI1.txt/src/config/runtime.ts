// Runtime configuration - Simplified for OpenAI-only architecture
// No longer needed for backend URL, but kept for compatibility

export function getApiBaseUrl(): string {
  // All API calls are now relative paths to Netlify Functions
  return ''
}

export function isApiConfigured(): boolean {
  // Always configured since we use relative paths
  return true
}

export function getApiStatus() {
  return {
    url: '/.netlify/functions/gpt',
    isLocalhost: false,
    configured: true,
    needsConfiguration: false,
  }
}
