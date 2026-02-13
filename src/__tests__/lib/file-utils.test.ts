import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { downloadFile, getFilenameForType } from '@/lib/file-utils'

describe('file-utils', () => {
  describe('getFilenameForType', () => {
    it('should return .md filename for skill', () => {
      const filename = getFilenameForType('skill', 'my-skill')

      expect(filename).toBe('my-skill.md')
    })

    it('should return .md filename for agent', () => {
      const filename = getFilenameForType('agent', 'my-agent')

      expect(filename).toBe('my-agent.md')
    })

    it('should return .json filename for hook', () => {
      const filename = getFilenameForType('hook', 'my-hook')

      expect(filename).toBe('hooks.json')
    })

    it('should return .json filename for settings', () => {
      const filename = getFilenameForType('settings', 'my-settings')

      expect(filename).toBe('settings.json')
    })

    it('should sanitize filename', () => {
      const filename = getFilenameForType('skill', 'My Skill Name!')

      expect(filename).toBe('my-skill-name.md')
    })

    it('should handle empty name', () => {
      const filename = getFilenameForType('skill', '')

      expect(filename).toBe('untitled.md')
    })
  })

  describe('downloadFile', () => {
    let appendChildSpy: any
    let removeChildSpy: any
    let mockAnchor: HTMLAnchorElement

    beforeEach(() => {
      // Create a real anchor element in jsdom
      mockAnchor = document.createElement('a')
      mockAnchor.click = vi.fn()

      // Mock document.createElement to return our anchor
      vi.spyOn(document, 'createElement').mockReturnValue(mockAnchor)

      // Mock document.body methods
      appendChildSpy = vi.spyOn(document.body, 'appendChild')
      removeChildSpy = vi.spyOn(document.body, 'removeChild')

      // Mock URL methods
      global.URL.createObjectURL = vi.fn(() => 'blob:mock-url')
      global.URL.revokeObjectURL = vi.fn()
    })

    afterEach(() => {
      vi.restoreAllMocks()
    })

    it('should download JSON file', () => {
      const content = '{"key":"value"}'
      const filename = 'test.json'

      downloadFile(content, filename, 'application/json')

      expect(mockAnchor.download).toBe(filename)
      expect(mockAnchor.href).toBe('blob:mock-url')
      expect(mockAnchor.click).toHaveBeenCalled()
      expect(appendChildSpy).toHaveBeenCalledWith(mockAnchor)
      expect(removeChildSpy).toHaveBeenCalledWith(mockAnchor)
      expect(global.URL.createObjectURL).toHaveBeenCalled()
      expect(global.URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock-url')
    })

    it('should download Markdown file', () => {
      const content = '# Markdown content'
      const filename = 'test.md'

      downloadFile(content, filename, 'text/markdown')

      expect(mockAnchor.download).toBe(filename)
      expect(mockAnchor.click).toHaveBeenCalled()
      expect(appendChildSpy).toHaveBeenCalled()
      expect(removeChildSpy).toHaveBeenCalled()
    })

    it('should use default mime type', () => {
      const content = 'plain text'
      const filename = 'test.txt'

      downloadFile(content, filename)

      expect(mockAnchor.click).toHaveBeenCalled()
      expect(appendChildSpy).toHaveBeenCalled()
    })

    it('should handle empty content', () => {
      downloadFile('', 'empty.txt')

      expect(mockAnchor.click).toHaveBeenCalled()
      expect(appendChildSpy).toHaveBeenCalled()
    })
  })
})
