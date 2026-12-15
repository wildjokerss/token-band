declare module 'claude-code' {
  interface PluginState {
    'token-band': { tokens: number; last: number | null }
  }
}
