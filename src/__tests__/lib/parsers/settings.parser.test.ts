import { describe, it, expect } from 'vitest'
import { parseSettings } from '@/lib/parsers/settings.parser'

describe('settings.parser', () => {
  it('should parse valid settings JSON', () => {
    const content = JSON.stringify({
      permissionMode: 'ask',
      allowedTools: [{ tool: 'Read' }],
      ui: {
        theme: 'dark',
        fontSize: 14,
      },
    })

    const result = parseSettings(content)

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data).toHaveProperty('permissionMode', 'ask')
    }
  })

  it('should reject invalid JSON', () => {
    const content = '{invalid json}'

    const result = parseSettings(content)

    expect(result.success).toBe(false)
    expect(result.error).toContain('JSON parse failed')
  })

  it('should reject invalid permission mode', () => {
    const content = JSON.stringify({
      permissionMode: 'invalidMode',
    })

    const result = parseSettings(content)

    expect(result.success).toBe(false)
    expect(result.error).toContain('validation failed')
  })

  it('should accept minimal settings', () => {
    const content = '{}'

    const result = parseSettings(content)

    expect(result.success).toBe(true)
  })

  it('should allow extra fields with passthrough', () => {
    const content = JSON.stringify({
      permissionMode: 'ask',
      customField: 'custom value',
    })

    const result = parseSettings(content)

    expect(result.success).toBe(true)
  })

  it('should validate nested structures', () => {
    const content = JSON.stringify({
      ui: {
        theme: 'dark',
        fontSize: 14,
        terminal: {
          shell: '/bin/zsh',
        },
      },
      api: {
        timeout: 30000,
      },
    })

    const result = parseSettings(content)

    expect(result.success).toBe(true)
  })
})
