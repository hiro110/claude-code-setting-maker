'use client'

import type { WorkflowState, ExtensionType } from '@/types'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { ErrorDisplay } from '@/components/shared/ErrorDisplay'
import { CodePreview } from './CodePreview'
import { ExportButton } from './ExportButton'
import { UsageGuide } from './UsageGuide'
import { Separator } from '@/components/ui/separator'

interface PreviewPanelProps {
  state: WorkflowState
  content: string
  filename: string
  language: 'json' | 'markdown' | null
  error: string | null
  extensionType: ExtensionType | null
  onReset: () => void
}

export function PreviewPanel({
  state,
  content,
  filename,
  language,
  error,
  extensionType,
  onReset,
}: PreviewPanelProps) {
  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="border-b p-4">
        <h2 className="text-xl font-semibold">Preview</h2>
        {filename && (
          <p className="text-sm text-muted-foreground">{filename}</p>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {state === 'idle' && (
          <div className="flex h-full items-center justify-center p-6">
            <div className="text-center">
              <p className="mb-2 text-lg font-medium">Ready to generate</p>
              <p className="text-sm text-muted-foreground">
                Fill out the form and click Generate to create your
                configuration
              </p>
            </div>
          </div>
        )}

        {state === 'generating' && <LoadingSpinner />}

        {state === 'preview' && content && language && extensionType && (
          <>
            <div className="flex-1 overflow-hidden">
              <CodePreview content={content} language={language} />
            </div>
            <Separator />
            <div className="space-y-4 p-4">
              <ExportButton
                content={content}
                filename={filename}
                language={language}
              />
              <UsageGuide type={extensionType} filename={filename} />
            </div>
          </>
        )}

        {state === 'error' && error && (
          <ErrorDisplay error={error} onRetry={onReset} />
        )}
      </div>
    </div>
  )
}
