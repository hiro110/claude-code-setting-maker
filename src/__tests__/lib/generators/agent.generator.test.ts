import { describe, it, expect } from 'vitest'
import { generateAgentMarkdown } from '@/lib/generators/agent.generator'
import { parseFrontmatter } from '@/lib/frontmatter'
import type { AgentFormData } from '@/types/form-data.types'

describe('agent.generator', () => {
  it('should generate valid agent markdown from form data', () => {
    const formData: AgentFormData = {
      name: 'test-agent',
      description: 'A test agent for demonstration',
      tools: ['Read', 'Write', 'Grep'],
      defaultPermissionMode: 'acceptEdits',
      examples: ['Example 1'],
      tags: ['test'],
      content: 'You are a specialized agent.',
    }

    const markdown = generateAgentMarkdown(formData)

    expect(markdown).toContain('name: test-agent')
    expect(markdown).toContain('description: A test agent for demonstration')
    expect(markdown).toContain('tools:')
    expect(markdown).toContain('- Read')
    expect(markdown).toContain('defaultPermissionMode: acceptEdits')
    expect(markdown).toContain('You are a specialized agent.')
  })

  it('should handle minimal agent data', () => {
    const formData: AgentFormData = {
      name: 'minimal-agent',
      description: 'Minimal description here',
      tools: ['Read'],
      content: 'Minimal content here.',
    }

    const markdown = generateAgentMarkdown(formData)

    expect(markdown).toContain('name: minimal-agent')
    expect(markdown).toContain('tools:')
    expect(markdown).not.toContain('defaultPermissionMode')
  })

  describe('round-trip test', () => {
    it('should maintain data integrity through parse -> generate cycle', () => {
      const original = `---
name: roundtrip-agent
description: Testing round-trip conversion
tools:
  - Read
  - Write
  - Grep
defaultPermissionMode: acceptEdits
examples:
  - Example usage
tags:
  - test
---

This is the agent system prompt.`

      // Parse original
      const { frontmatter, content } = parseFrontmatter(original)

      // Convert to form data
      const formData: AgentFormData = {
        name: frontmatter.name as string,
        description: frontmatter.description as string,
        tools: frontmatter.tools as AgentFormData['tools'],
        defaultPermissionMode: frontmatter.defaultPermissionMode as AgentFormData['defaultPermissionMode'],
        examples: frontmatter.examples as string[],
        tags: frontmatter.tags as string[],
        content,
      }

      // Generate markdown
      const generated = generateAgentMarkdown(formData)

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
