import { describe, it, expect } from 'vitest'
import { parseSkill } from '@/lib/parsers/skill.parser'

describe('skill.parser', () => {
  it('should parse valid skill markdown', () => {
    const content = `---
name: test-skill
description: A test skill for demonstration
parameters:
  - name: param1
    description: First parameter
tags:
  - test
---

You are a helpful assistant.`

    const result = parseSkill(content)

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data?.frontmatter).toHaveProperty('name', 'test-skill')
      expect(result.data?.content).toBe('You are a helpful assistant.')
    }
  })

  it('should reject skill with invalid name', () => {
    const content = `---
name: Invalid_Name
description: Valid description here
---

Content here.`

    const result = parseSkill(content)

    expect(result.success).toBe(false)
    expect(result.error).toContain('validation failed')
  })

  it('should reject skill with short description', () => {
    const content = `---
name: test-skill
description: Short
---

Content here.`

    const result = parseSkill(content)

    expect(result.success).toBe(false)
  })

  it('should reject skill with short content', () => {
    const content = `---
name: test-skill
description: Valid description here
---

Too short`

    const result = parseSkill(content)

    expect(result.success).toBe(false)
  })

  it('should handle missing frontmatter fields', () => {
    const content = `---
name: test-skill
---

Content without description`

    const result = parseSkill(content)

    expect(result.success).toBe(false)
  })
})
