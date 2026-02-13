import type { ExtensionType } from '@/types'

interface UsageGuideProps {
  type: ExtensionType
  filename: string
}

export function UsageGuide({ type, filename }: UsageGuideProps) {
  const instructions = getInstructions(type, filename)

  return (
    <div className="rounded-md bg-muted p-4">
      <h3 className="mb-2 font-semibold">How to use this configuration:</h3>
      <ol className="space-y-1 text-sm">
        {instructions.map((instruction, index) => (
          <li key={index} className="flex gap-2">
            <span className="font-mono text-muted-foreground">
              {index + 1}.
            </span>
            <span>{instruction}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

function getInstructions(type: ExtensionType, filename: string): string[] {
  switch (type) {
    case 'skill':
      return [
        `Create directory: ~/.claude/skills/${filename.replace('.md', '')}/`,
        `Save this file as: ~/.claude/skills/${filename.replace('.md', '')}/SKILL.md`,
        'Restart Claude Code',
        `Use with /${filename.replace('.md', '')} or let Claude auto-invoke`,
      ]

    case 'agent':
      return [
        `Save this file as: ~/.claude/agents/${filename}`,
        'Restart Claude Code',
        `Use with "use the ${filename.replace('.md', '')} subagent"`,
        'Or spawn it using the Task tool',
      ]

    case 'hook':
      return [
        'Merge this configuration into ~/.claude/settings.json',
        'The hooks section should be at the root level',
        'Restart Claude Code',
        'Hooks will execute automatically based on their triggers',
      ]

    case 'settings':
      return [
        'Save this file as ~/.claude/settings.json',
        'Or merge specific sections into your existing settings',
        'Restart Claude Code',
        'Settings will apply to all Claude Code sessions',
      ]

    default:
      return ['Download the file', 'Follow the documentation for usage']
  }
}
