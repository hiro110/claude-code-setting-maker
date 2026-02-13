'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import type { ExtensionType, ModelSelection, GenerateRequest } from '@/types'

interface GenerationFormProps {
  onGenerate: (request: GenerateRequest) => Promise<void>
  loading: boolean
}

const EXTENSION_TYPES: { value: ExtensionType; label: string }[] = [
  { value: 'skill', label: 'Skill' },
  { value: 'agent', label: 'Custom Agent' },
  { value: 'hook', label: 'Hooks' },
  { value: 'settings', label: 'Settings' },
]

const MODELS: { value: ModelSelection; label: 'Claude 4.5 Sonnet' | 'Claude 4.6 Opus' | 'Claude 4.5 Haiku' }[] = [
  { value: 'claude-sonnet-4-5-20250929', label: 'Claude 4.5 Sonnet' },
  { value: 'claude-opus-4-6', label: 'Claude 4.6 Opus' },
  { value: 'claude-haiku-4-5-20251001', label: 'Claude 4.5 Haiku' },
]

export function GenerationForm({ onGenerate, loading }: GenerationFormProps) {
  const [type, setType] = useState<ExtensionType>('skill')
  const [model, setModel] = useState<ModelSelection>(
    'claude-sonnet-4-5-20250929'
  )
  const [description, setDescription] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!description.trim()) {
      return
    }

    await onGenerate({
      type,
      model,
      description: description.trim(),
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex h-full flex-col p-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold">Generate Configuration</h2>
        <p className="text-sm text-muted-foreground">
          Describe what you want to create
        </p>
      </div>

      <div className="flex-1 space-y-6 overflow-auto">
        {/* Extension Type */}
        <div className="space-y-2">
          <Label htmlFor="type">Extension Type</Label>
          <Select
            value={type}
            onValueChange={(value) => setType(value as ExtensionType)}
          >
            <SelectTrigger id="type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {EXTENSION_TYPES.map((ext) => (
                <SelectItem key={ext.value} value={ext.value}>
                  {ext.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Model Selection */}
        <div className="space-y-2">
          <Label htmlFor="model">AI Model</Label>
          <Select
            value={model}
            onValueChange={(value) => setModel(value as ModelSelection)}
          >
            <SelectTrigger id="model">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MODELS.map((m) => (
                <SelectItem key={m.value} value={m.value}>
                  {m.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            placeholder="Describe what you want to create... (minimum 10 characters)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="min-h-[200px] resize-none"
            disabled={loading}
          />
          <p className="text-xs text-muted-foreground">
            {description.length}/2000 characters
          </p>
        </div>
      </div>

      {/* Generate Button */}
      <div className="mt-6 border-t pt-6">
        <Button
          type="submit"
          className="w-full"
          disabled={loading || description.trim().length < 10}
        >
          {loading ? 'Generating...' : 'Generate'}
        </Button>
      </div>
    </form>
  )
}
