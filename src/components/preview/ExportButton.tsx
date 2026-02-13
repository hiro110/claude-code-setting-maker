'use client'

import { Button } from '@/components/ui/button'
import { downloadFile } from '@/lib/file-utils'

interface ExportButtonProps {
  content: string
  filename: string
  language: 'json' | 'markdown'
}

export function ExportButton({ content, filename, language }: ExportButtonProps) {
  function handleExport() {
    const mimeType =
      language === 'json' ? 'application/json' : 'text/markdown'
    downloadFile(content, filename, mimeType)
  }

  return (
    <Button onClick={handleExport} className="w-full">
      Download {filename}
    </Button>
  )
}
