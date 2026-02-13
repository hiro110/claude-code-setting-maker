import { describe, it, expect } from 'vitest'
import {
  hookTypeSchema,
  toolNameSchema,
  hookConfigSchema,
  hooksSettingsSchema,
} from '@/schemas/hook.schema'

describe('hook.schema', () => {
  describe('hookTypeSchema', () => {
    it('should accept valid hook types', () => {
      expect(hookTypeSchema.parse('preToolUse')).toBe('preToolUse')
      expect(hookTypeSchema.parse('postToolUse')).toBe('postToolUse')
      expect(hookTypeSchema.parse('stop')).toBe('stop')
    })

    it('should reject invalid hook types', () => {
      expect(() => hookTypeSchema.parse('invalid')).toThrow()
      expect(() => hookTypeSchema.parse('beforeToolUse')).toThrow()
    })
  })

  describe('toolNameSchema', () => {
    it('should accept valid tool names', () => {
      const tools = [
        'Read',
        'Write',
        'Edit',
        'Bash',
        'Grep',
        'Glob',
        'WebFetch',
        'WebSearch',
        'Task',
        'AskUserQuestion',
      ]

      tools.forEach((tool) => {
        expect(toolNameSchema.parse(tool)).toBe(tool)
      })
    })

    it('should reject invalid tool names', () => {
      expect(() => toolNameSchema.parse('invalidTool')).toThrow()
    })
  })

  describe('hookConfigSchema', () => {
    it('should validate preToolUse hook', () => {
      const hook = {
        name: 'tmux-reminder',
        type: 'preToolUse',
        command: 'echo "Consider using tmux"',
        tool: 'Bash',
      }

      const result = hookConfigSchema.parse(hook)

      expect(result.name).toBe('tmux-reminder')
      expect(result.type).toBe('preToolUse')
      expect(result.tool).toBe('Bash')
    })

    it('should validate postToolUse hook', () => {
      const hook = {
        name: 'prettier-format',
        type: 'postToolUse',
        command: 'prettier --write $FILE_PATH',
        tool: 'Edit',
        description: 'Auto-format files after editing',
      }

      const result = hookConfigSchema.parse(hook)

      expect(result.name).toBe('prettier-format')
      expect(result.description).toBe('Auto-format files after editing')
    })

    it('should validate stop hook', () => {
      const hook = {
        name: 'console-log-check',
        type: 'stop',
        command: 'git diff --cached | grep console.log',
        description: 'Check for console.log before committing',
      }

      const result = hookConfigSchema.parse(hook)

      expect(result.type).toBe('stop')
      expect(result.tool).toBeUndefined()
    })

    it('should default enabled to true', () => {
      const hook = {
        name: 'test-hook',
        type: 'preToolUse',
        command: 'echo test',
      }

      const result = hookConfigSchema.parse(hook)

      expect(result.enabled).toBe(true)
    })

    it('should accept enabled: false', () => {
      const hook = {
        name: 'disabled-hook',
        type: 'preToolUse',
        command: 'echo test',
        enabled: false,
      }

      const result = hookConfigSchema.parse(hook)

      expect(result.enabled).toBe(false)
    })

    it('should validate with condition', () => {
      const hook = {
        name: 'typescript-check',
        type: 'postToolUse',
        command: 'tsc --noEmit',
        tool: 'Edit',
        condition: 'file_path endsWith .ts',
      }

      const result = hookConfigSchema.parse(hook)

      expect(result.condition).toBe('file_path endsWith .ts')
    })

    it('should reject empty name', () => {
      const hook = {
        name: '',
        type: 'preToolUse',
        command: 'echo test',
      }

      expect(() => hookConfigSchema.parse(hook)).toThrow()
    })

    it('should reject empty command', () => {
      const hook = {
        name: 'test',
        type: 'preToolUse',
        command: '',
      }

      expect(() => hookConfigSchema.parse(hook)).toThrow()
    })

    it('should reject long command', () => {
      const hook = {
        name: 'test',
        type: 'preToolUse',
        command: 'a'.repeat(501),
      }

      expect(() => hookConfigSchema.parse(hook)).toThrow()
    })

    it('should reject long condition', () => {
      const hook = {
        name: 'test',
        type: 'preToolUse',
        command: 'echo test',
        condition: 'a'.repeat(201),
      }

      expect(() => hookConfigSchema.parse(hook)).toThrow()
    })
  })

  describe('hooksSettingsSchema', () => {
    it('should validate empty hooks settings', () => {
      const settings = {}

      const result = hooksSettingsSchema.parse(settings)

      expect(result).toEqual({})
    })

    it('should validate with all hook types', () => {
      const settings = {
        preToolUse: [
          {
            name: 'pre-hook',
            type: 'preToolUse',
            command: 'echo pre',
            tool: 'Bash',
          },
        ],
        postToolUse: [
          {
            name: 'post-hook',
            type: 'postToolUse',
            command: 'echo post',
            tool: 'Edit',
          },
        ],
        stop: [
          {
            name: 'stop-hook',
            type: 'stop',
            command: 'echo stop',
          },
        ],
      }

      const result = hooksSettingsSchema.parse(settings)

      expect(result.preToolUse).toHaveLength(1)
      expect(result.postToolUse).toHaveLength(1)
      expect(result.stop).toHaveLength(1)
    })

    it('should validate multiple hooks of same type', () => {
      const settings = {
        postToolUse: [
          {
            name: 'prettier',
            type: 'postToolUse',
            command: 'prettier --write',
            tool: 'Edit',
          },
          {
            name: 'eslint',
            type: 'postToolUse',
            command: 'eslint --fix',
            tool: 'Edit',
          },
        ],
      }

      const result = hooksSettingsSchema.parse(settings)

      expect(result.postToolUse).toHaveLength(2)
    })
  })
})
