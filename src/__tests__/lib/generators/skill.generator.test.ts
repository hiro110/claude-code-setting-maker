import { describe, it, expect } from 'vitest'
import { generateSkillMarkdown } from '@/lib/generators/skill.generator'
import { parseFrontmatter } from '@/lib/frontmatter'
import type { SkillFormData } from '@/types/form-data.types'

describe('skill.generator', () => {
  it('should generate valid skill markdown from form data', () => {
    const formData: SkillFormData = {
      name: 'test-skill',
      description: 'A test skill for demonstration',
      parameters: [
        {
          name: 'param1',
          description: 'First parameter',
          required: true,
        },
      ],
      examples: ['Example 1', 'Example 2'],
      tags: ['test', 'demo'],
      content: 'You are a helpful assistant.',
    }

    const markdown = generateSkillMarkdown(formData)

    expect(markdown).toContain('name: test-skill')
    expect(markdown).toContain('description: A test skill for demonstration')
    expect(markdown).toContain('parameters:')
    expect(markdown).toContain('examples:')
    expect(markdown).toContain('tags:')
    expect(markdown).toContain('You are a helpful assistant.')
  })

  it('should handle minimal skill data', () => {
    const formData: SkillFormData = {
      name: 'minimal-skill',
      description: 'Minimal description here',
      content: 'Minimal content here.',
    }

    const markdown = generateSkillMarkdown(formData)

    expect(markdown).toContain('name: minimal-skill')
    expect(markdown).toContain('description: Minimal description here')
    expect(markdown).toContain('Minimal content here.')
  })

  it('should omit empty optional fields', () => {
    const formData: SkillFormData = {
      name: 'simple-skill',
      description: 'Simple description',
      parameters: [],
      examples: [],
      tags: [],
      content: 'Simple content.',
    }

    const markdown = generateSkillMarkdown(formData)

    expect(markdown).not.toContain('parameters:')
    expect(markdown).not.toContain('examples:')
    expect(markdown).not.toContain('tags:')
  })

  describe('round-trip test', () => {
    it('should maintain data integrity through parse -> generate cycle', () => {
      const original = `---
name: roundtrip-skill
description: Testing round-trip conversion
parameters:
  - name: input
    description: Input parameter
    required: true
examples:
  - Example usage 1
  - Example usage 2
tags:
  - test
  - roundtrip
---

This is the skill content.`

      // Parse original
      const { frontmatter, content } = parseFrontmatter(original)

      // Convert to form data
      const formData: SkillFormData = {
        name: frontmatter.name as string,
        description: frontmatter.description as string,
        parameters: frontmatter.parameters as SkillFormData['parameters'],
        examples: frontmatter.examples as string[],
        tags: frontmatter.tags as string[],
        content,
      }

      // Generate markdown
      const generated = generateSkillMarkdown(formData)

      // Parse generated
      const {
        frontmatter: generatedFrontmatter,
        content: generatedContent,
      } = parseFrontmatter(generated)

      // Verify equality
      expect(generatedFrontmatter).toEqual(frontmatter)
      expect(generatedContent).toBe(content)
    })
  })
})
