import { describe, it, expect } from 'vitest'
import { parseFrontmatter, stringifyFrontmatter } from '@/lib/frontmatter'

describe('frontmatter utilities', () => {
  describe('parseFrontmatter', () => {
    it('should parse markdown with YAML frontmatter', () => {
      const markdown = `---
name: test-skill
description: A test skill
tags:
  - test
  - demo
---

This is the content.`

      const result = parseFrontmatter(markdown)

      expect(result.frontmatter).toEqual({
        name: 'test-skill',
        description: 'A test skill',
        tags: ['test', 'demo'],
      })
      expect(result.content).toBe('This is the content.')
    })

    it('should parse markdown without frontmatter', () => {
      const markdown = 'Just content, no frontmatter.'

      const result = parseFrontmatter(markdown)

      expect(result.frontmatter).toEqual({})
      expect(result.content).toBe('Just content, no frontmatter.')
    })

    it('should handle empty content', () => {
      const markdown = `---
name: test
---`

      const result = parseFrontmatter(markdown)

      expect(result.frontmatter).toEqual({ name: 'test' })
      expect(result.content).toBe('')
    })

    it('should trim content whitespace', () => {
      const markdown = `---
name: test
---

  Content with whitespace
`

      const result = parseFrontmatter(markdown)

      expect(result.content).toBe('Content with whitespace')
    })
  })

  describe('stringifyFrontmatter', () => {
    it('should stringify frontmatter and content', () => {
      const frontmatter = {
        name: 'test-skill',
        description: 'A test skill',
        tags: ['test', 'demo'],
      }
      const content = 'This is the content.'

      const result = stringifyFrontmatter(frontmatter, content)

      expect(result).toContain('---')
      expect(result).toContain('name: test-skill')
      expect(result).toContain('description: A test skill')
      expect(result).toContain('tags:')
      expect(result).toContain('  - test')
      expect(result).toContain('  - demo')
      expect(result).toContain('This is the content.')
    })

    it('should handle empty frontmatter', () => {
      const result = stringifyFrontmatter({}, 'Content only')

      expect(result).toBe('Content only')
    })

    it('should handle empty content', () => {
      const frontmatter = { name: 'test' }

      const result = stringifyFrontmatter(frontmatter, '')

      expect(result).toContain('name: test')
      expect(result).not.toContain('undefined')
    })

    it('should be reversible', () => {
      const original = {
        frontmatter: { name: 'skill', version: '1.0' },
        content: 'Test content',
      }

      const stringified = stringifyFrontmatter(
        original.frontmatter,
        original.content
      )
      const parsed = parseFrontmatter(stringified)

      expect(parsed.frontmatter).toEqual(original.frontmatter)
      expect(parsed.content).toBe(original.content)
    })
  })
})
