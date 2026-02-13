import { describe, it, expect } from 'vitest'
import { generateHooksJSON } from '@/lib/generators/hook.generator'
import { safeParse } from '@/lib/json-utils'
import type { HooksFormData } from '@/types/form-data.types'

describe('hook.generator', () => {
  it('should generate valid hooks JSON from form data', () => {
    const formData: HooksFormData = {
      preToolUse: [
        {
          name: 'test-hook',
          type: 'preToolUse',
          command: 'echo test',
          tool: 'Bash',
          enabled: true,
        },
      ],
    }

    const result = generateHooksJSON(formData)

    expect(result.success).toBe(true)
    if (result.success) {
      const parsed = JSON.parse(result.data!)
      expect(parsed).toHaveProperty('preToolUse')
      expect(parsed.preToolUse).toHaveLength(1)
    }
  })

  it('should handle all hook types', () => {
    const formData: HooksFormData = {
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
    }

    const result = generateHooksJSON(formData)

    expect(result.success).toBe(true)
    if (result.success) {
      const parsed = JSON.parse(result.data!)
      expect(parsed).toHaveProperty('preToolUse')
      expect(parsed).toHaveProperty('postToolUse')
      expect(parsed).toHaveProperty('stop')
    }
  })

  it('should omit empty hook arrays', () => {
    const formData: HooksFormData = {
      preToolUse: [
        {
          name: 'test',
          type: 'preToolUse',
          command: 'echo test',
        },
      ],
      postToolUse: [],
      stop: [],
    }

    const result = generateHooksJSON(formData)

    expect(result.success).toBe(true)
    if (result.success) {
      const parsed = JSON.parse(result.data!)
      expect(parsed).toHaveProperty('preToolUse')
      expect(parsed).not.toHaveProperty('postToolUse')
      expect(parsed).not.toHaveProperty('stop')
    }
  })

  describe('round-trip test', () => {
    it('should maintain data integrity through parse -> generate cycle', () => {
      const original = {
        preToolUse: [
          {
            name: 'roundtrip-hook',
            type: 'preToolUse' as const,
            command: 'echo test',
            tool: 'Bash' as const,
            description: 'Test hook',
            enabled: true,
          },
        ],
        postToolUse: [
          {
            name: 'format',
            type: 'postToolUse' as const,
            command: 'prettier --write',
            tool: 'Edit' as const,
          },
        ],
      }

      // Convert to form data
      const formData: HooksFormData = original

      // Generate JSON
      const result = generateHooksJSON(formData)

      expect(result.success).toBe(true)
      if (result.success) {
        // Parse generated JSON
        const parseResult = safeParse(result.data!)
        expect(parseResult.success).toBe(true)

        if (parseResult.success) {
          // Verify equality
          expect(parseResult.data).toEqual(original)
        }
      }
    })
  })
})
