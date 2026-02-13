import { describe, it, expect } from 'vitest'
import {
  agentToolSchema,
  agentPermissionModeSchema,
  agentConfigSchema,
  agentMarkdownSchema,
} from '@/schemas/agent.schema'

describe('agent.schema', () => {
  describe('agentToolSchema', () => {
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
        expect(agentToolSchema.parse(tool)).toBe(tool)
      })
    })

    it('should reject invalid tool names', () => {
      expect(() => agentToolSchema.parse('InvalidTool')).toThrow()
      expect(() => agentToolSchema.parse('read')).toThrow()
    })
  })

  describe('agentPermissionModeSchema', () => {
    it('should accept valid permission modes', () => {
      const modes = [
        'acceptEdits',
        'bypassPermissions',
        'default',
        'delegate',
        'dontAsk',
        'plan',
      ]

      modes.forEach((mode) => {
        expect(agentPermissionModeSchema.parse(mode)).toBe(mode)
      })
    })

    it('should reject invalid modes', () => {
      expect(() => agentPermissionModeSchema.parse('invalid')).toThrow()
    })
  })

  describe('agentConfigSchema', () => {
    it('should validate valid agent config', () => {
      const config = {
        name: 'code-reviewer',
        description: 'Reviews code for quality and security issues',
        tools: ['Read', 'Grep', 'Glob'],
      }

      const result = agentConfigSchema.parse(config)

      expect(result.name).toBe('code-reviewer')
      expect(result.tools).toHaveLength(3)
    })

    it('should validate with all optional fields', () => {
      const config = {
        name: 'full-agent',
        description: 'Agent with all features',
        tools: ['Read', 'Write', 'Edit'],
        defaultPermissionMode: 'acceptEdits',
        examples: ['Example usage'],
        tags: ['review', 'security'],
      }

      const result = agentConfigSchema.parse(config)

      expect(result.defaultPermissionMode).toBe('acceptEdits')
      expect(result.examples).toHaveLength(1)
      expect(result.tags).toHaveLength(2)
    })

    it('should enforce lowercase alphanumeric name', () => {
      const validNames = ['agent', 'my-agent', 'agent123']

      validNames.forEach((name) => {
        const config = {
          name,
          description: 'Valid description',
          tools: ['Read'],
        }
        expect(() => agentConfigSchema.parse(config)).not.toThrow()
      })
    })

    it('should reject invalid agent names', () => {
      const invalidNames = ['MyAgent', 'my_agent', 'my agent', 'agent!']

      invalidNames.forEach((name) => {
        const config = {
          name,
          description: 'Valid description',
          tools: ['Read'],
        }
        expect(() => agentConfigSchema.parse(config)).toThrow()
      })
    })

    it('should require at least one tool', () => {
      const config = {
        name: 'agent',
        description: 'Valid description',
        tools: [],
      }

      expect(() => agentConfigSchema.parse(config)).toThrow()
    })

    it('should limit tools to 10', () => {
      const config = {
        name: 'agent',
        description: 'Valid description',
        tools: [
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
          'Read', // 11th tool
        ],
      }

      expect(() => agentConfigSchema.parse(config)).toThrow()
    })

    it('should reject short description', () => {
      const config = {
        name: 'agent',
        description: 'Too short',
        tools: ['Read'],
      }

      expect(() => agentConfigSchema.parse(config)).toThrow()
    })

    it('should reject long description', () => {
      const config = {
        name: 'agent',
        description: 'a'.repeat(501),
        tools: ['Read'],
      }

      expect(() => agentConfigSchema.parse(config)).toThrow()
    })
  })

  describe('agentMarkdownSchema', () => {
    it('should validate agent markdown', () => {
      const markdown = {
        frontmatter: {
          name: 'test-agent',
          description: 'A test agent for demonstration',
          tools: ['Read', 'Write'],
        },
        content: 'You are a specialized agent that...',
      }

      const result = agentMarkdownSchema.parse(markdown)

      expect(result.frontmatter.name).toBe('test-agent')
      expect(result.content).toBe('You are a specialized agent that...')
    })

    it('should reject short content', () => {
      const markdown = {
        frontmatter: {
          name: 'agent',
          description: 'Valid description',
          tools: ['Read'],
        },
        content: 'Too short',
      }

      expect(() => agentMarkdownSchema.parse(markdown)).toThrow()
    })

    it('should reject long content', () => {
      const markdown = {
        frontmatter: {
          name: 'agent',
          description: 'Valid description',
          tools: ['Read'],
        },
        content: 'a'.repeat(5001),
      }

      expect(() => agentMarkdownSchema.parse(markdown)).toThrow()
    })
  })
})
