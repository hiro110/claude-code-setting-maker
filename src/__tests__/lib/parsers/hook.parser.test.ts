import { describe, it, expect } from 'vitest'
import { parseHook } from '@/lib/parsers/hook.parser'

describe('hook.parser', () => {
  it('should parse valid hook JSON', () => {
    const content = JSON.stringify({
      preToolUse: [
        {
          name: 'test-hook',
          type: 'preToolUse',
          command: 'echo test',
          tool: 'Bash',
          enabled: true,
        },
      ],
    })

    const result = parseHook(content)

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data).toHaveProperty('preToolUse')
    }
  })

  it('should reject invalid JSON', () => {
    const content = '{invalid json}'

    const result = parseHook(content)

    expect(result.success).toBe(false)
    expect(result.error).toContain('JSON parse failed')
  })

  it('should reject hook with invalid type', () => {
    const content = JSON.stringify({
      preToolUse: [
        {
          name: 'test-hook',
          type: 'invalidType',
          command: 'echo test',
        },
      ],
    })

    const result = parseHook(content)

    expect(result.success).toBe(false)
    expect(result.error).toContain('validation failed')
  })

  it('should accept empty hooks object', () => {
    const content = '{}'

    const result = parseHook(content)

    expect(result.success).toBe(true)
  })

  it('should validate all hook types', () => {
    const content = JSON.stringify({
      preToolUse: [
        {
          name: 'pre',
          type: 'preToolUse',
          command: 'echo pre',
          tool: 'Bash',
        },
      ],
      postToolUse: [
        {
          name: 'post',
          type: 'postToolUse',
          command: 'echo post',
          tool: 'Edit',
        },
      ],
      stop: [
        {
          name: 'stop',
          type: 'stop',
          command: 'echo stop',
        },
      ],
    })

    const result = parseHook(content)

    expect(result.success).toBe(true)
  })
})
