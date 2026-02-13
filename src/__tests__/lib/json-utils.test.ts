import { describe, it, expect } from 'vitest'
import { safeParse, safeStringify } from '@/lib/json-utils'
import { z } from 'zod'

describe('json-utils', () => {
  describe('safeParse', () => {
    const testSchema = z.object({
      name: z.string(),
      age: z.number(),
    })

    it('should parse valid JSON with schema validation', () => {
      const json = '{"name":"Alice","age":30}'

      const result = safeParse(json, testSchema)

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toEqual({ name: 'Alice', age: 30 })
      }
    })

    it('should return error for invalid JSON', () => {
      const json = '{invalid json}'

      const result = safeParse(json, testSchema)

      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error).toContain('JSON')
      }
    })

    it('should return error for schema validation failure', () => {
      const json = '{"name":"Alice","age":"not a number"}'

      const result = safeParse(json, testSchema)

      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error).toBeTruthy()
      }
    })

    it('should work without schema', () => {
      const json = '{"any":"data"}'

      const result = safeParse(json)

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toEqual({ any: 'data' })
      }
    })

    it('should handle null values', () => {
      const json = '{"value":null}'

      const result = safeParse(json)

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toEqual({ value: null })
      }
    })

    it('should handle arrays', () => {
      const schema = z.array(z.number())
      const json = '[1,2,3]'

      const result = safeParse(json, schema)

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toEqual([1, 2, 3])
      }
    })
  })

  describe('safeStringify', () => {
    it('should stringify object with pretty formatting', () => {
      const data = { name: 'Alice', age: 30 }

      const result = safeStringify(data)

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toContain('"name": "Alice"')
        expect(result.data).toContain('"age": 30')
        expect(result.data).toContain('\n')
      }
    })

    it('should stringify without formatting when pretty is false', () => {
      const data = { name: 'Alice' }

      const result = safeStringify(data, false)

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toBe('{"name":"Alice"}')
      }
    })

    it('should handle circular references', () => {
      const circular: Record<string, unknown> = { name: 'test' }
      circular.self = circular

      const result = safeStringify(circular)

      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error).toContain('circular')
      }
    })

    it('should handle arrays', () => {
      const data = [1, 2, 3]

      const result = safeStringify(data, false)

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toBe('[1,2,3]')
      }
    })

    it('should handle null', () => {
      const result = safeStringify(null, false)

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toBe('null')
      }
    })
  })
})
