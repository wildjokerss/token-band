import { expect, test } from 'claude-code/testing'
import { fmt } from './register'

test('formats token counts', async () => {
  expect(fmt(312)).toBe('312')
  expect(fmt(3412)).toBe('3.4k')
})
