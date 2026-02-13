'use client'

import { PageLayout } from '@/components/layout/PageLayout'
import { SplitPane } from '@/components/layout/SplitPane'
import { GenerationForm } from '@/components/generation/GenerationForm'
import { PreviewPanel } from '@/components/preview/PreviewPanel'
import { useGeneration } from '@/hooks/useGeneration'

export default function HomePage() {
  const generation = useGeneration()

  return (
    <PageLayout>
      <SplitPane
        left={
          <GenerationForm
            onGenerate={generation.generate}
            loading={generation.state === 'generating'}
          />
        }
        right={
          <PreviewPanel
            state={generation.state}
            content={generation.content}
            filename={generation.filename}
            language={generation.language}
            extensionType={generation.extensionType}
            error={generation.error}
            onReset={generation.reset}
          />
        }
      />
    </PageLayout>
  )
}
