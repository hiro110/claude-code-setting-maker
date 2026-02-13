import { describe, it, expect } from 'vitest'
import {
  skillParameterSchema,
  skillConfigSchema,
  skillMarkdownSchema,
} from '@/schemas/skill.schema'

describe('skill.schema', () => {
  describe('skillParameterSchema', () => {
    it('should validate parameter with required fields', () => {
      const param = {
        name: 'filename',
        description: 'The file to process',
      }

      const result = skillParameterSchema.parse(param)

      expect(result.name).toBe('filename')
      expect(result.description).toBe('The file to process')
    })

    it('should validate parameter with optional fields', () => {
      const param = {
        name: 'verbose',
        description: 'Enable verbose output',
        required: false,
        default: 'false',
      }

      const result = skillParameterSchema.parse(param)

      expect(result.required).toBe(false)
      expect(result.default).toBe('false')
    })

    it('should reject empty name', () => {
      const param = {
        name: '',
        description: 'Description',
      }

      expect(() => skillParameterSchema.parse(param)).toThrow()
    })

    it('should reject empty description', () => {
      const param = {
        name: 'param',
        description: '',
      }

      expect(() => skillParameterSchema.parse(param)).toThrow()
    })
  })

  describe('skillConfigSchema', () => {
    it('should validate valid skill config', () => {
      const config = {
        name: 'code-review',
        description: 'Perform comprehensive code review',
      }

      const result = skillConfigSchema.parse(config)

      expect(result.name).toBe('code-review')
      expect(result.description).toBe('Perform comprehensive code review')
    })

    it('should validate config with all optional fields', () => {
      const config = {
        name: 'my-skill',
        description: 'A test skill for demonstration',
        parameters: [
          { name: 'file', description: 'File to process' },
        ],
        examples: ['Example 1', 'Example 2'],
        tags: ['testing', 'demo'],
      }

      const result = skillConfigSchema.parse(config)

      expect(result.parameters).toHaveLength(1)
      expect(result.examples).toHaveLength(2)
      expect(result.tags).toHaveLength(2)
    })

    it('should enforce lowercase alphanumeric name', () => {
      const validNames = ['skill', 'my-skill', 'skill123', 'code-review']

      validNames.forEach((name) => {
        const config = {
          name,
          description: 'Valid description',
        }
        expect(() => skillConfigSchema.parse(config)).not.toThrow()
      })
    })

    it('should reject invalid skill names', () => {
      const invalidNames = [
        'MySkill', // uppercase
        'my_skill', // underscore
        'my skill', // space
        'skill!', // special char
      ]

      invalidNames.forEach((name) => {
        const config = {
          name,
          description: 'Valid description',
        }
        expect(() => skillConfigSchema.parse(config)).toThrow()
      })
    })

    it('should reject short description', () => {
      const config = {
        name: 'skill',
        description: 'Too short',
      }

      expect(() => skillConfigSchema.parse(config)).toThrow()
    })

    it('should reject long description', () => {
      const config = {
        name: 'skill',
        description: 'a'.repeat(501),
      }

      expect(() => skillConfigSchema.parse(config)).toThrow()
    })

    it('should reject long name', () => {
      const config = {
        name: 'a'.repeat(51),
        description: 'Valid description here',
      }

      expect(() => skillConfigSchema.parse(config)).toThrow()
    })
  })

  describe('skillMarkdownSchema', () => {
    it('should validate skill markdown', () => {
      const markdown = {
        frontmatter: {
          name: 'test-skill',
          description: 'A test skill for demonstration',
        },
        content: 'You are a helpful assistant that...',
      }

      const result = skillMarkdownSchema.parse(markdown)

      expect(result.frontmatter.name).toBe('test-skill')
      expect(result.content).toBe('You are a helpful assistant that...')
    })

    it('should reject short content', () => {
      const markdown = {
        frontmatter: {
          name: 'skill',
          description: 'Valid description',
        },
        content: 'Too short',
      }

      expect(() => skillMarkdownSchema.parse(markdown)).toThrow()
    })

    it('should reject long content', () => {
      const markdown = {
        frontmatter: {
          name: 'skill',
          description: 'Valid description',
        },
        content: 'a'.repeat(5001),
      }

      expect(() => skillMarkdownSchema.parse(markdown)).toThrow()
    })

    it('should validate with all optional fields', () => {
      const markdown = {
        frontmatter: {
          name: 'advanced-skill',
          description: 'An advanced skill with all features',
          parameters: [
            { name: 'param1', description: 'First parameter' },
          ],
          examples: ['Example usage'],
          tags: ['advanced', 'test'],
        },
        content: 'Complete prompt template content here...',
      }

      const result = skillMarkdownSchema.parse(markdown)

      expect(result.frontmatter.parameters).toHaveLength(1)
      expect(result.frontmatter.tags).toContain('advanced')
    })
  })
})
