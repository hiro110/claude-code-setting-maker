import { describe, it, expect } from 'vitest'
import {
  stripCodeFences,
  inferFilename,
  detectLanguage,
  parseResponse,
} from '@/lib/parsers/response-parser'

describe('response-parser', () => {
  describe('stripCodeFences', () => {
    it('should remove markdown code fences', () => {
      const content = '```markdown\n# Content\n```'

      const result = stripCodeFences(content)

      expect(result).toBe('# Content')
    })

    it('should remove json code fences', () => {
      const content = '```json\n{"key": "value"}\n```'

      const result = stripCodeFences(content)

      expect(result).toBe('{"key": "value"}')
    })

    it('should handle code fences without language', () => {
      const content = '```\ncontent here\n```'

      const result = stripCodeFences(content)

      expect(result).toBe('content here')
    })

    it('should return content as-is if no code fences', () => {
      const content = 'plain content'

      const result = stripCodeFences(content)

      expect(result).toBe('plain content')
    })

    it('should trim whitespace', () => {
      const content = '```\n  content  \n```'

      const result = stripCodeFences(content)

      expect(result).toBe('content')
    })
  })

  describe('inferFilename', () => {
    it('should infer filename from skill frontmatter', () => {
      const content = '---\nname: my-skill\n---\nContent'

      const filename = inferFilename(content, 'skill')

      expect(filename).toBe('my-skill.md')
    })

    it('should infer filename from agent frontmatter', () => {
      const content = '---\nname: my-agent\n---\nContent'

      const filename = inferFilename(content, 'agent')

      expect(filename).toBe('my-agent.md')
    })

    it('should use default for skill without name', () => {
      const content = '---\ndescription: test\n---\nContent'

      const filename = inferFilename(content, 'skill')

      expect(filename).toBe('skill-untitled.md')
    })

    it('should return fixed filename for hook', () => {
      const filename = inferFilename('{}', 'hook')

      expect(filename).toBe('hooks.json')
    })

    it('should return fixed filename for settings', () => {
      const filename = inferFilename('{}', 'settings')

      expect(filename).toBe('settings.json')
    })
  })

  describe('detectLanguage', () => {
    it('should detect JSON from object', () => {
      const content = '{"key": "value"}'

      const language = detectLanguage(content)

      expect(language).toBe('json')
    })

    it('should detect JSON from array', () => {
      const content = '[1, 2, 3]'

      const language = detectLanguage(content)

      expect(language).toBe('json')
    })

    it('should detect markdown from frontmatter', () => {
      const content = '---\nname: test\n---\nContent'

      const language = detectLanguage(content)

      expect(language).toBe('markdown')
    })

    it('should default to markdown for plain text', () => {
      const content = 'plain text content'

      const language = detectLanguage(content)

      expect(language).toBe('markdown')
    })

    it('should return markdown for invalid JSON', () => {
      const content = '{invalid json}'

      const language = detectLanguage(content)

      expect(language).toBe('markdown')
    })
  })

  describe('parseResponse', () => {
    it('should parse skill response with code fences', () => {
      const rawResponse = '```markdown\n---\nname: test-skill\n---\nContent\n```'

      const result = parseResponse(rawResponse, 'skill')

      expect(result.content).toBe('---\nname: test-skill\n---\nContent')
      expect(result.filename).toBe('test-skill.md')
      expect(result.language).toBe('markdown')
    })

    it('should parse hook response', () => {
      const rawResponse = '```json\n{"preToolUse": []}\n```'

      const result = parseResponse(rawResponse, 'hook')

      expect(result.content).toBe('{"preToolUse": []}')
      expect(result.filename).toBe('hooks.json')
      expect(result.language).toBe('json')
    })

    it('should parse settings response', () => {
      const rawResponse = '{"permissionMode": "ask"}'

      const result = parseResponse(rawResponse, 'settings')

      expect(result.content).toBe('{"permissionMode": "ask"}')
      expect(result.filename).toBe('settings.json')
      expect(result.language).toBe('json')
    })

    it('should handle response without code fences', () => {
      const rawResponse = '---\nname: agent-test\n---\nAgent content'

      const result = parseResponse(rawResponse, 'agent')

      expect(result.content).toBe('---\nname: agent-test\n---\nAgent content')
      expect(result.filename).toBe('agent-test.md')
      expect(result.language).toBe('markdown')
    })
  })
})
