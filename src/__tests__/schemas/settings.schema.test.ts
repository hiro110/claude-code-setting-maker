import { describe, it, expect } from 'vitest'
import {
  permissionModeSchema,
  allowedToolSchema,
  uiSettingsSchema,
  apiSettingsSchema,
  claudeSettingsSchema,
} from '@/schemas/settings.schema'

describe('settings.schema', () => {
  describe('permissionModeSchema', () => {
    it('should accept valid permission modes', () => {
      const modes = [
        'ask',
        'acceptEdits',
        'bypassPermissions',
        'delegate',
        'dontAsk',
      ]

      modes.forEach((mode) => {
        expect(permissionModeSchema.parse(mode)).toBe(mode)
      })
    })

    it('should reject invalid modes', () => {
      expect(() => permissionModeSchema.parse('invalid')).toThrow()
      expect(() => permissionModeSchema.parse('plan')).toThrow()
    })
  })

  describe('allowedToolSchema', () => {
    it('should validate tool without permission', () => {
      const tool = { tool: 'Read' }

      const result = allowedToolSchema.parse(tool)

      expect(result.tool).toBe('Read')
      expect(result.permission).toBeUndefined()
    })

    it('should validate tool with permission', () => {
      const tool = {
        tool: 'Bash',
        permission: 'npm install',
      }

      const result = allowedToolSchema.parse(tool)

      expect(result.tool).toBe('Bash')
      expect(result.permission).toBe('npm install')
    })

    it('should reject empty tool name', () => {
      const tool = { tool: '' }

      expect(() => allowedToolSchema.parse(tool)).toThrow()
    })
  })

  describe('uiSettingsSchema', () => {
    it('should validate empty UI settings', () => {
      const settings = {}

      const result = uiSettingsSchema.parse(settings)

      expect(result).toEqual({})
    })

    it('should validate with all fields', () => {
      const settings = {
        theme: 'dark',
        fontSize: 14,
        terminal: {
          shell: '/bin/zsh',
          fontFamily: 'Monaco',
        },
      }

      const result = uiSettingsSchema.parse(settings)

      expect(result.theme).toBe('dark')
      expect(result.fontSize).toBe(14)
      expect(result.terminal?.shell).toBe('/bin/zsh')
    })

    it('should accept valid themes', () => {
      const themes = ['light', 'dark', 'auto']

      themes.forEach((theme) => {
        const settings = { theme }
        expect(() => uiSettingsSchema.parse(settings)).not.toThrow()
      })
    })

    it('should reject invalid theme', () => {
      const settings = { theme: 'blue' }

      expect(() => uiSettingsSchema.parse(settings)).toThrow()
    })

    it('should enforce font size limits', () => {
      expect(() => uiSettingsSchema.parse({ fontSize: 7 })).toThrow()
      expect(() => uiSettingsSchema.parse({ fontSize: 33 })).toThrow()
      expect(() => uiSettingsSchema.parse({ fontSize: 12 })).not.toThrow()
    })
  })

  describe('apiSettingsSchema', () => {
    it('should validate empty API settings', () => {
      const settings = {}

      const result = apiSettingsSchema.parse(settings)

      expect(result).toEqual({})
    })

    it('should validate with all fields', () => {
      const settings = {
        apiKey: 'sk-ant-test',
        baseURL: 'https://api.anthropic.com',
        timeout: 30000,
      }

      const result = apiSettingsSchema.parse(settings)

      expect(result.apiKey).toBe('sk-ant-test')
      expect(result.baseURL).toBe('https://api.anthropic.com')
      expect(result.timeout).toBe(30000)
    })

    it('should reject invalid baseURL', () => {
      const settings = { baseURL: 'not-a-url' }

      expect(() => apiSettingsSchema.parse(settings)).toThrow()
    })

    it('should enforce timeout limits', () => {
      expect(() => apiSettingsSchema.parse({ timeout: 500 })).toThrow()
      expect(() =>
        apiSettingsSchema.parse({ timeout: 70000 })
      ).toThrow()
      expect(() =>
        apiSettingsSchema.parse({ timeout: 30000 })
      ).not.toThrow()
    })
  })

  describe('claudeSettingsSchema', () => {
    it('should validate minimal settings', () => {
      const settings = {}

      const result = claudeSettingsSchema.parse(settings)

      expect(result).toEqual({})
    })

    it('should validate with all standard fields', () => {
      const settings = {
        permissionMode: 'acceptEdits',
        allowedTools: [{ tool: 'Read' }, { tool: 'Bash', permission: 'npm' }],
        hooks: {
          preToolUse: [
            {
              name: 'test-hook',
              type: 'preToolUse',
              command: 'echo test',
            },
          ],
        },
        ui: {
          theme: 'dark',
          fontSize: 14,
        },
        api: {
          timeout: 30000,
        },
      }

      const result = claudeSettingsSchema.parse(settings)

      expect(result.permissionMode).toBe('acceptEdits')
      expect(result.allowedTools).toHaveLength(2)
      expect(result.hooks?.preToolUse).toHaveLength(1)
      expect(result.ui?.theme).toBe('dark')
      expect(result.api?.timeout).toBe(30000)
    })

    it('should allow extra fields with passthrough', () => {
      const settings = {
        permissionMode: 'ask',
        customField: 'custom value',
        nested: {
          field: 'value',
        },
      }

      const result = claudeSettingsSchema.parse(settings)

      expect(result.permissionMode).toBe('ask')
      expect(result).toHaveProperty('customField')
      expect(result).toHaveProperty('nested')
    })

    it('should validate complex real-world settings', () => {
      const settings = {
        permissionMode: 'acceptEdits',
        allowedTools: [
          { tool: 'Read' },
          { tool: 'Grep' },
          { tool: 'Bash', permission: 'npm install' },
        ],
        hooks: {
          preToolUse: [
            {
              name: 'tmux-reminder',
              type: 'preToolUse',
              command: 'echo "Consider tmux"',
              tool: 'Bash',
            },
          ],
          postToolUse: [
            {
              name: 'prettier',
              type: 'postToolUse',
              command: 'prettier --write $FILE_PATH',
              tool: 'Edit',
              condition: 'file_path endsWith .ts',
            },
          ],
        },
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
      }

      const result = claudeSettingsSchema.parse(settings)

      expect(result.allowedTools).toHaveLength(3)
      expect(result.hooks?.preToolUse).toHaveLength(1)
      expect(result.hooks?.postToolUse).toHaveLength(1)
    })
  })
})
