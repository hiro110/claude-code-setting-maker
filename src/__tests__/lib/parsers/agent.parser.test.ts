import { describe, it, expect } from 'vitest'
import { parseAgent } from '@/lib/parsers/agent.parser'

describe('agent.parser', () => {
  it('should parse valid agent markdown', () => {
    const content = `---
name: test-agent
description: A test agent for demonstration
tools:
  - Read
  - Write
  - Grep
---

You are a specialized agent.`

    const result = parseAgent(content)

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data?.frontmatter).toHaveProperty('name', 'test-agent')
      expect(result.data?.content).toBe('You are a specialized agent.')
    }
  })

  it('should reject agent with invalid name', () => {
    const content = `---
name: Invalid_Name
description: Valid description here
tools:
  - Read
---

Content here.`

    const result = parseAgent(content)

    expect(result.success).toBe(false)
    expect(result.error).toContain('validation failed')
  })

  it('should reject agent with no tools', () => {
    const content = `---
name: test-agent
description: Valid description here
tools: []
---

Content here.`

    const result = parseAgent(content)

    expect(result.success).toBe(false)
  })

  it('should reject agent with short content', () => {
    const content = `---
name: test-agent
description: Valid description here
tools:
  - Read
---

Too short`

    const result = parseAgent(content)

    expect(result.success).toBe(false)
  })
})
