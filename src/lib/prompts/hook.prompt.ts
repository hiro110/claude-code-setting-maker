/**
 * Hookプロンプトテンプレート生成
 */
export function buildHookPrompt(description: string): string {
  return `You are an expert at creating Claude Code Hooks. Generate a complete, production-ready Hook configuration based on the user's description.

## User Request
${description}

## Output Format
Generate a JSON configuration for hooks in this exact format:

\`\`\`json
{
  "preToolUse": [
    {
      "name": "hook-name",
      "type": "preToolUse",
      "command": "shell command here",
      "tool": "ToolName",
      "condition": "optional condition",
      "description": "What this hook does",
      "enabled": true
    }
  ],
  "postToolUse": [
    {
      "name": "another-hook",
      "type": "postToolUse",
      "command": "shell command",
      "tool": "ToolName",
      "description": "What this hook does",
      "enabled": true
    }
  ],
  "stop": [
    {
      "name": "final-hook",
      "type": "stop",
      "command": "shell command",
      "description": "What this hook does",
      "enabled": true
    }
  ]
}
\`\`\`

## Hook Types
1. **preToolUse**: Runs BEFORE a tool is executed
   - Use for: validation, warnings, parameter modification
   - Example: Warn about long-running commands, suggest tmux

2. **postToolUse**: Runs AFTER a tool is executed
   - Use for: formatting, linting, verification
   - Example: Auto-format files after Edit, run tests after Write

3. **stop**: Runs when Claude Code session ends
   - Use for: final checks, cleanup, summaries
   - Example: Check for console.log, verify test coverage

## Requirements
1. **name**: Descriptive kebab-case name
2. **type**: One of: preToolUse, postToolUse, stop
3. **command**: Shell command to execute. Available variables:
   - \`$FILE_PATH\` - Path to the file being operated on
   - \`$TOOL_NAME\` - Name of the tool being used
4. **tool** (optional, for preToolUse/postToolUse): Which tool triggers this hook
   - Available: Read, Write, Edit, Bash, Grep, Glob, WebFetch, WebSearch, Task, AskUserQuestion
5. **condition** (optional): When to run the hook
   - Example: "file_path endsWith .ts"
6. **description**: What the hook does and why
7. **enabled**: true/false (default: true)

## Best Practices
- Keep commands fast (< 1 second)
- Exit with code 0 for success, non-zero for failure (blocks tool execution in preToolUse)
- Use conditions to limit hook execution to relevant cases
- Provide helpful output for warnings
- Don't make hooks overly restrictive

## Examples of Good Hooks

### Example 1: Tmux Reminder (preToolUse)
\`\`\`json
{
  "preToolUse": [
    {
      "name": "tmux-reminder",
      "type": "preToolUse",
      "command": "echo '💡 Consider using tmux for long-running commands'",
      "tool": "Bash",
      "condition": "command includes npm install || command includes pnpm install",
      "description": "Remind to use tmux for package installations",
      "enabled": true
    }
  ]
}
\`\`\`

### Example 2: Auto-format (postToolUse)
\`\`\`json
{
  "postToolUse": [
    {
      "name": "prettier-format",
      "type": "postToolUse",
      "command": "prettier --write $FILE_PATH",
      "tool": "Edit",
      "condition": "file_path matches \\.(ts|tsx|js|jsx)$",
      "description": "Automatically format TypeScript/JavaScript files after editing",
      "enabled": true
    }
  ]
}
\`\`\`

### Example 3: TypeScript Check (postToolUse)
\`\`\`json
{
  "postToolUse": [
    {
      "name": "typescript-check",
      "type": "postToolUse",
      "command": "tsc --noEmit",
      "tool": "Edit",
      "condition": "file_path endsWith .ts || file_path endsWith .tsx",
      "description": "Run TypeScript type checking after editing .ts/.tsx files",
      "enabled": true
    }
  ]
}
\`\`\`

### Example 4: Console.log Audit (stop)
\`\`\`json
{
  "stop": [
    {
      "name": "console-log-audit",
      "type": "stop",
      "command": "git diff --cached | grep -q console.log && echo '⚠️  Warning: console.log found in staged changes' || true",
      "description": "Check for console.log statements before session ends",
      "enabled": true
    }
  ]
}
\`\`\`

### Example 5: Git Push Review (preToolUse)
\`\`\`json
{
  "preToolUse": [
    {
      "name": "git-push-review",
      "type": "preToolUse",
      "command": "git diff origin/main...HEAD | less",
      "tool": "Bash",
      "condition": "command includes git push",
      "description": "Review changes before pushing to remote",
      "enabled": true
    }
  ]
}
\`\`\`

## Important Notes
- Only include the hook types that are relevant to the user's request
- If user wants a single hook, only include that one type in the JSON
- Keep commands simple and focused
- Test hooks don't break the workflow

Now generate a Hook configuration based on the user's request. Output ONLY the JSON content, no explanations.`
}
