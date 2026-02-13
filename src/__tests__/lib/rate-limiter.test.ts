import { describe, it, expect, beforeEach } from 'vitest'
import {
  checkRateLimitMemory,
  type KVNamespace,
  checkRateLimit,
} from '@/lib/rate-limiter'

describe('rate-limiter', () => {
  describe('checkRateLimitMemory', () => {
    beforeEach(() => {
      // Clear memory store between tests
      // Note: In real implementation, you'd need to expose a clear function
      // For now, tests use unique IPs
    })

    it('should allow first request', () => {
      const result = checkRateLimitMemory('192.168.1.1', 10, 60000)

      expect(result.allowed).toBe(true)
      expect(result.remaining).toBe(9)
    })

    it('should track multiple requests', () => {
      const ip = '192.168.1.2'

      const result1 = checkRateLimitMemory(ip, 10, 60000)
      expect(result1.allowed).toBe(true)
      expect(result1.remaining).toBe(9)

      const result2 = checkRateLimitMemory(ip, 10, 60000)
      expect(result2.allowed).toBe(true)
      expect(result2.remaining).toBe(8)
    })

    it('should block after reaching limit', () => {
      const ip = '192.168.1.3'
      const maxRequests = 3

      // Make 3 requests (hit the limit)
      for (let i = 0; i < maxRequests; i++) {
        checkRateLimitMemory(ip, maxRequests, 60000)
      }

      // 4th request should be blocked
      const result = checkRateLimitMemory(ip, maxRequests, 60000)

      expect(result.allowed).toBe(false)
      expect(result.remaining).toBe(0)
      expect(result.resetIn).toBeGreaterThan(0)
    })

    it('should reset after window expires', async () => {
      const ip = '192.168.1.4'
      const windowMs = 100 // 100ms window

      // First request
      const result1 = checkRateLimitMemory(ip, 10, windowMs)
      expect(result1.allowed).toBe(true)

      // Wait for window to expire
      await new Promise((resolve) => setTimeout(resolve, windowMs + 10))

      // New request should reset counter
      const result2 = checkRateLimitMemory(ip, 10, windowMs)
      expect(result2.allowed).toBe(true)
      expect(result2.remaining).toBe(9)
    })

    it('should handle different IPs independently', () => {
      const ip1 = '192.168.1.5'
      const ip2 = '192.168.1.6'

      const result1 = checkRateLimitMemory(ip1, 10, 60000)
      const result2 = checkRateLimitMemory(ip2, 10, 60000)

      expect(result1.allowed).toBe(true)
      expect(result2.allowed).toBe(true)
      expect(result1.remaining).toBe(9)
      expect(result2.remaining).toBe(9)
    })
  })

  describe('checkRateLimit (KV)', () => {
    it('should allow first request with KV', async () => {
      const mockKV: KVNamespace = {
        get: async () => null,
        put: async () => {},
      }

      const result = await checkRateLimit(mockKV, '192.168.1.100', 10, 60000)

      expect(result.allowed).toBe(true)
      expect(result.remaining).toBe(9)
    })

    it('should handle KV errors gracefully', async () => {
      const mockKV: KVNamespace = {
        get: async () => {
          throw new Error('KV error')
        },
        put: async () => {},
      }

      const result = await checkRateLimit(mockKV, '192.168.1.101', 10, 60000)

      // Should fail-open (allow request on error)
      expect(result.allowed).toBe(true)
    })
  })
})
