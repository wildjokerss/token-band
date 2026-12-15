import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

const tokens = atom({ plugin: 'token-band', key: 'tokens' } as const, 0)
const last = atom({ plugin: 'token-band', key: 'last' } as const, null)

export const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${n}`)

export const register: Register = on => {
  // Finished requests of this turn, counted exactly from the API's usage.
  let done = 0

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      done = 0
      await update($, tokens, () => 0)
    }
    return next(e)
  })

  on('turn.step', async function* ($, e, next) {
    if (e.agentId !== undefined) return yield* next(e)
    // shortcut: streamed text is estimated at 4 chars a token, as the terminal does; corrected to the real count at each request's end
    let chars = 0
    let shown = done
    for await (const chunk of next(e)) {
      if (chunk.kind === 'text' || chunk.kind === 'thinking') chars += chunk.text.length
      else if (chunk.kind === 'input') chars += chunk.json.length
      else if (chunk.kind === 'stop') {
        done += chunk.usage?.output_tokens ?? Math.round(chars / 4)
        chars = 0
      }
      const now = done + Math.round(chars / 4)
      if (now - shown >= 20 || chunk.kind === 'stop') {
        shown = now
        await update($, tokens, () => now)
      }
      yield chunk
    }
  })

  on('turn.complete', async ($, e, next) => {
    const usage = e.usage
    if (e.agentId === undefined) {
      if (usage) await update($, last, () => usage.output_tokens)
      await update($, tokens, () => 0)
    }
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    // tokens > 0 only while a turn runs
    const live = await read($, tokens)
    const n = await read($, last)
    if (e.props.hasSurvey || (live === 0 && n === null)) return next(e)
    const { Text } = $.ui.resolve(e)
    return <Text dimColor>{live > 0 ? `↓ ${fmt(live)} tokens` : `Last prompt used ↓ ${fmt(n ?? 0)} tokens`}</Text>
  })
}
