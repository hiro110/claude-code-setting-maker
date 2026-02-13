import { describe, it, expect } from 'vitest'
import { formatZodError, validateWithSchema } from '@/lib/validation-utils'
import { z, ZodError } from 'zod'

describe('validation-utils', () => {
  describe('formatZodError', () => {
    it('should format single error', () => {
      const schema = z.object({ name: z.string().min(5) })

      try {
        schema.parse({ name: 'ab' })
      } catch (error) {
        if (error instanceof ZodError) {
          const formatted = formatZodError(error)

          expect(formatted).toContain('name')
          expect(formatted).toContain('5')
        }
      }
    })

    it('should format multiple errors', () => {
      const schema = z.object({
        name: z.string().min(5),
        age: z.number().min(18),
      })

      try {
        schema.parse({ name: 'ab', age: 10 })
      } catch (error) {
        if (error instanceof ZodError) {
          const formatted = formatZodError(error)

          expect(formatted).toContain('name')
          expect(formatted).toContain('age')
        }
      }
    })

    it('should format nested errors', () => {
      const schema = z.object({
        user: z.object({
          email: z.string().email(),
        }),
      })

      try {
        schema.parse({ user: { email: 'invalid' } })
      } catch (error) {
        if (error instanceof ZodError) {
          const formatted = formatZodError(error)

          expect(formatted).toContain('user')
          expect(formatted).toContain('email')
        }
      }
    })

    it('should format array errors', () => {
      const schema = z.object({
        items: z.array(z.number()),
      })

      try {
        schema.parse({ items: [1, 'invalid', 3] })
      } catch (error) {
        if (error instanceof ZodError) {
          const formatted = formatZodError(error)

          expect(formatted).toContain('items')
        }
      }
    })

    it('should handle custom error messages', () => {
      const schema = z.object({
        name: z.string().min(5, 'カスタムエラーメッセージ'),
      })

      try {
        schema.parse({ name: 'ab' })
      } catch (error) {
        if (error instanceof ZodError) {
          const formatted = formatZodError(error)

          expect(formatted).toContain('カスタムエラーメッセージ')
        }
      }
    })
  })

  describe('validateWithSchema', () => {
    const testSchema = z.object({
      name: z.string().min(3),
      age: z.number().min(0),
    })

    it('should return success for valid data', () => {
      const data = { name: 'Alice', age: 30 }

      const result = validateWithSchema(data, testSchema)

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toEqual(data)
      }
    })

    it('should return formatted error for invalid data', () => {
      const data = { name: 'ab', age: -1 }

      const result = validateWithSchema(data, testSchema)

      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error).toBeTruthy()
        expect(typeof result.error).toBe('string')
      }
    })

    it('should transform data', () => {
      const schema = z.object({
        name: z.string().trim().toLowerCase(),
      })
      const data = { name: '  ALICE  ' }

      const result = validateWithSchema(data, schema)

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.name).toBe('alice')
      }
    })

    it('should handle missing fields', () => {
      const data = { name: 'Alice' }

      const result = validateWithSchema(data, testSchema)

      expect(result.success).toBe(false)
    })

    it('should handle extra fields with strict schema', () => {
      const strictSchema = z
        .object({
          name: z.string(),
        })
        .strict()
      const data = { name: 'Alice', extra: 'field' }

      const result = validateWithSchema(data, strictSchema)

      expect(result.success).toBe(false)
    })
  })
})
