import { describe, it, expect } from 'vitest'
import {
  extensionTypeSchema,
  modelSelectionSchema,
  generateRequestSchema,
  generateSuccessResponseSchema,
  generateErrorResponseSchema,
  generateResponseSchema,
} from '@/schemas/generate-request.schema'

describe('generate-request.schema', () => {
  describe('extensionTypeSchema', () => {
    it('should accept valid extension types', () => {
      expect(extensionTypeSchema.parse('skill')).toBe('skill')
      expect(extensionTypeSchema.parse('agent')).toBe('agent')
      expect(extensionTypeSchema.parse('hook')).toBe('hook')
      expect(extensionTypeSchema.parse('settings')).toBe('settings')
    })

    it('should reject invalid extension types', () => {
      expect(() => extensionTypeSchema.parse('invalid')).toThrow()
      expect(() => extensionTypeSchema.parse('')).toThrow()
    })
  })

  describe('modelSelectionSchema', () => {
    it('should accept valid Claude models', () => {
      expect(modelSelectionSchema.parse('claude-opus-4-6')).toBe(
        'claude-opus-4-6'
      )
      expect(
        modelSelectionSchema.parse('claude-sonnet-4-5-20250514')
      ).toBe('claude-sonnet-4-5-20250514')
      expect(modelSelectionSchema.parse('claude-haiku-4-5-20250514')).toBe(
        'claude-haiku-4-5-20250514'
      )
    })

    it('should reject invalid models', () => {
      expect(() => modelSelectionSchema.parse('gpt-4')).toThrow()
      expect(() => modelSelectionSchema.parse('claude-1')).toThrow()
    })
  })

  describe('generateRequestSchema', () => {
    it('should validate valid request', () => {
      const validRequest = {
        type: 'skill',
        model: 'claude-sonnet-4-5-20250514',
        description: 'Create a skill for code review',
      }

      const result = generateRequestSchema.parse(validRequest)

      expect(result).toEqual(validRequest)
    })

    it('should trim description', () => {
      const request = {
        type: 'skill',
        model: 'claude-sonnet-4-5-20250514',
        description: '  Extra whitespace  ',
      }

      const result = generateRequestSchema.parse(request)

      expect(result.description).toBe('Extra whitespace')
    })

    it('should reject description shorter than 10 chars', () => {
      const request = {
        type: 'skill',
        model: 'claude-sonnet-4-5-20250514',
        description: 'Too short',
      }

      expect(() => generateRequestSchema.parse(request)).toThrow()
    })

    it('should reject description longer than 2000 chars', () => {
      const request = {
        type: 'skill',
        model: 'claude-sonnet-4-5-20250514',
        description: 'a'.repeat(2001),
      }

      expect(() => generateRequestSchema.parse(request)).toThrow()
    })

    it('should reject missing fields', () => {
      expect(() =>
        generateRequestSchema.parse({ type: 'skill' })
      ).toThrow()
      expect(() =>
        generateRequestSchema.parse({ model: 'claude-opus-4-6' })
      ).toThrow()
    })
  })

  describe('generateSuccessResponseSchema', () => {
    it('should validate success response', () => {
      const successResponse = {
        success: true,
        data: {
          content: '# Skill content',
          filename: 'my-skill.md',
          language: 'markdown',
        },
      }

      const result = generateSuccessResponseSchema.parse(successResponse)

      expect(result.success).toBe(true)
      expect(result.data.language).toBe('markdown')
    })

    it('should reject success: false', () => {
      const response = {
        success: false,
        data: {
          content: 'content',
          filename: 'file.md',
          language: 'markdown',
        },
      }

      expect(() => generateSuccessResponseSchema.parse(response)).toThrow()
    })

    it('should accept json language', () => {
      const response = {
        success: true,
        data: {
          content: '{}',
          filename: 'settings.json',
          language: 'json',
        },
      }

      const result = generateSuccessResponseSchema.parse(response)

      expect(result.data.language).toBe('json')
    })
  })

  describe('generateErrorResponseSchema', () => {
    it('should validate error response', () => {
      const errorResponse = {
        success: false,
        error: 'Something went wrong',
      }

      const result = generateErrorResponseSchema.parse(errorResponse)

      expect(result.success).toBe(false)
      expect(result.error).toBe('Something went wrong')
    })

    it('should reject success: true', () => {
      const response = {
        success: true,
        error: 'Error message',
      }

      expect(() => generateErrorResponseSchema.parse(response)).toThrow()
    })
  })

  describe('generateResponseSchema', () => {
    it('should accept success response', () => {
      const response = {
        success: true,
        data: {
          content: 'content',
          filename: 'file.md',
          language: 'markdown',
        },
      }

      const result = generateResponseSchema.parse(response)

      expect(result.success).toBe(true)
    })

    it('should accept error response', () => {
      const response = {
        success: false,
        error: 'Error message',
      }

      const result = generateResponseSchema.parse(response)

      expect(result.success).toBe(false)
    })

    it('should use discriminated union', () => {
      const successResponse = {
        success: true as const,
        data: {
          content: 'content',
          filename: 'file.md',
          language: 'markdown' as const,
        },
      }

      const errorResponse = {
        success: false as const,
        error: 'Error message',
      }

      expect(generateResponseSchema.safeParse(successResponse).success).toBe(
        true
      )
      expect(generateResponseSchema.safeParse(errorResponse).success).toBe(
        true
      )
    })
  })
})
