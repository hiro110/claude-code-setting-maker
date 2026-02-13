import { useState } from 'react'
import type {
  ExtensionType,
  WorkflowState,
  GenerateRequest,
  GenerateResponse,
} from '@/types'

interface UseGenerationReturn {
  state: WorkflowState
  content: string
  filename: string
  language: 'json' | 'markdown' | null
  extensionType: ExtensionType | null
  error: string | null
  generate: (request: GenerateRequest) => Promise<void>
  reset: () => void
}

/**
 * AI生成を管理するカスタムフック
 */
export function useGeneration(): UseGenerationReturn {
  const [state, setState] = useState<WorkflowState>('idle')
  const [content, setContent] = useState('')
  const [filename, setFilename] = useState('')
  const [language, setLanguage] = useState<'json' | 'markdown' | null>(null)
  const [extensionType, setExtensionType] = useState<ExtensionType | null>(null)
  const [error, setError] = useState<string | null>(null)

  /**
   * AI生成を実行
   */
  async function generate(request: GenerateRequest): Promise<void> {
    try {
      setState('generating')
      setError(null)
      setExtensionType(request.type)

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      })

      const data: GenerateResponse = await response.json()

      if (!response.ok) {
        throw new Error(
          data.success === false ? data.error : 'Generation failed'
        )
      }

      if (data.success) {
        setContent(data.data.content)
        setFilename(data.data.filename)
        setLanguage(data.data.language)
        setState('preview')
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'An unknown error occurred'
      )
      setState('error')
    }
  }

  /**
   * 状態をリセット
   */
  function reset(): void {
    setState('idle')
    setContent('')
    setFilename('')
    setLanguage(null)
    setExtensionType(null)
    setError(null)
  }

  return {
    state,
    content,
    filename,
    language,
    extensionType,
    error,
    generate,
    reset,
  }
}
