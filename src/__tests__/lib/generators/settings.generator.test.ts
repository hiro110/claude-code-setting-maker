import { describe, it, expect } from 'vitest'
import { generateSettingsJSON } from '@/lib/generators/settings.generator'
import { safeParse } from '@/lib/json-utils'
import type { SettingsFormData } from '@/types/form-data.types'

describe('settings.generator', () => {
  it('should generate valid settings JSON from form data', () => {
    const formData: SettingsFormData = {
      permissionMode: 'ask',
      allowedTools: [{ tool: 'Read' }],
      ui: {
        theme: 'dark',
        fontSize: 14,
      },
    }

    const result = generateSettingsJSON(formData)

    expect(result.success).toBe(true)
    if (result.success) {
      const parsed = JSON.parse(result.data!)
      expect(parsed).toHaveProperty('permissionMode', 'ask')
      expect(parsed).toHaveProperty('allowedTools')
      expect(parsed).toHaveProperty('ui')
    }
  })

  it('should handle minimal settings', () => {
    const formData: SettingsFormData = {
      permissionMode: 'ask',
    }

    const result = generateSettingsJSON(formData)

    expect(result.success).toBe(true)
    if (result.success) {
      const parsed = JSON.parse(result.data!)
      expect(parsed).toEqual({ permissionMode: 'ask' })
    }
  })

  it('should include custom fields', () => {
    const formData: SettingsFormData = {
      permissionMode: 'ask',
      customField: 'custom value',
      nested: { field: 'value' },
    }

    const result = generateSettingsJSON(formData)

    expect(result.success).toBe(true)
    if (result.success) {
      const parsed = JSON.parse(result.data!)
      expect(parsed).toHaveProperty('customField', 'custom value')
      expect(parsed).toHaveProperty('nested')
    }
  })

  describe('round-trip test', () => {
    it('should maintain data integrity through parse -> generate cycle', () => {
      const original = {
        permissionMode: 'acceptEdits' as const,
        allowedTools: [
          { tool: 'Read' },
          { tool: 'Bash', permission: 'npm install' },
        ],
        hooks: {
          preToolUse: [
            {
              name: 'test',
              type: 'preToolUse' as const,
              command: 'echo test',
            },
          ],
        },
        ui: {
          theme: 'dark' as const,
          fontSize: 14,
          terminal: {
            shell: '/bin/zsh',
          },
        },
        api: {
          timeout: 30000,
        },
        customField: 'custom',
      }

      // Convert to form data
      const formData: SettingsFormData = original

      // Generate JSON
      const result = generateSettingsJSON(formData)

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
