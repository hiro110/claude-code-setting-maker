'use client'

import dynamic from 'next/dynamic'

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center">
      <p className="text-sm text-muted-foreground">Loading editor...</p>
    </div>
  ),
})

interface CodePreviewProps {
  content: string
  language: 'json' | 'markdown'
}

export function CodePreview({ content, language }: CodePreviewProps) {
  return (
    <div className="h-full">
      <MonacoEditor
        value={content}
        language={language}
        theme="vs-dark"
        options={{
          readOnly: true,
          minimap: { enabled: false },
          fontSize: 14,
          lineNumbers: 'on',
          scrollBeyondLastLine: false,
          wordWrap: 'on',
          automaticLayout: true,
        }}
      />
    </div>
  )
}
