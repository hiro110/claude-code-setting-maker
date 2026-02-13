/**
 * Settingsプロンプトテンプレート生成
 */
export function buildSettingsPrompt(description: string): string {
  return `You are an expert at creating Claude Code settings configurations. Generate a complete, production-ready settings.json based on the user's description.

## User Request
${description}

## Output Format
Generate a JSON configuration in this exact format:

\`\`\`json
{
  "permissionMode": "ask",
  "allowedTools": [
    {
      "tool": "ToolName",
      "permission": "optional specific permission"
    }
  ],
  "hooks": {
    "preToolUse": [],
    "postToolUse": [],
    "stop": []
  },
  "ui": {
    "theme": "dark",
    "fontSize": 14,
    "terminal": {
      "shell": "/bin/zsh",
      "fontFamily": "Monaco"
    }
  },
  "api": {
    "timeout": 30000
  }
}
\`\`\`

## Configuration Options

### permissionMode
Controls how Claude asks for permission to execute tools.

Options:
- **"ask"** (default): Ask before every tool execution
- **"acceptEdits"**: Auto-accept file edits, ask for everything else
- **"bypassPermissions"**: Auto-accept all tools (⚠️ use with caution)
- **"delegate"**: Delegate permission decisions to team lead
- **"dontAsk"**: Don't ask for permissions (advanced users only)

Recommendation: Start with "ask" or "acceptEdits" for safety.

### allowedTools
Array of tools that are automatically allowed without asking.

Format:
\`\`\`json
{
  "tool": "ToolName",
  "permission": "optional specific command/pattern"
}
\`\`\`

Available tools:
- Read, Write, Edit (file operations)
- Bash (shell commands)
- Grep, Glob (search)
- WebFetch, WebSearch (web access)

Examples:
\`\`\`json
{ "tool": "Read" }                          // Allow all Read operations
{ "tool": "Bash", "permission": "npm install" }  // Allow only "npm install"
{ "tool": "Grep" }                          // Allow all Grep operations
\`\`\`

### hooks
Configure preToolUse, postToolUse, and stop hooks.
See Hook configuration for details.

### ui
User interface preferences.

Options:
- **theme**: "light", "dark", "auto"
- **fontSize**: 8-32 (default: 14)
- **terminal.shell**: Shell path (e.g., "/bin/zsh", "/bin/bash")
- **terminal.fontFamily**: Font name (e.g., "Monaco", "Courier New")

### api
API configuration.

Options:
- **apiKey**: API key (usually set via environment variable instead)
- **baseURL**: Custom API endpoint (optional)
- **timeout**: Request timeout in milliseconds (1000-60000, default: 30000)

## Best Practices
1. **Start Conservative**: Use "ask" permission mode, gradually add allowedTools as you trust the workflow
2. **Secure API Keys**: Don't put API keys in settings.json, use environment variables
3. **Minimal Hooks**: Only add hooks that provide clear value
4. **Test Changes**: Update settings incrementally and test

## Example Configurations

### Example 1: Developer Workflow (Balanced)
\`\`\`json
{
  "permissionMode": "acceptEdits",
  "allowedTools": [
    { "tool": "Read" },
    { "tool": "Grep" },
    { "tool": "Glob" },
    { "tool": "Bash", "permission": "npm install" },
    { "tool": "Bash", "permission": "pnpm install" },
    { "tool": "Bash", "permission": "git status" }
  ],
  "hooks": {
    "postToolUse": [
      {
        "name": "prettier-format",
        "type": "postToolUse",
        "command": "prettier --write $FILE_PATH",
        "tool": "Edit",
        "condition": "file_path matches \\.(ts|tsx|js|jsx)$",
        "description": "Auto-format after editing",
        "enabled": true
      }
    ]
  },
  "ui": {
    "theme": "dark",
    "fontSize": 14
  },
  "api": {
    "timeout": 30000
  }
}
\`\`\`

### Example 2: Trusted Environment (Permissive)
\`\`\`json
{
  "permissionMode": "dontAsk",
  "allowedTools": [
    { "tool": "Read" },
    { "tool": "Write" },
    { "tool": "Edit" },
    { "tool": "Bash" },
    { "tool": "Grep" },
    { "tool": "Glob" }
  ],
  "hooks": {
    "stop": [
      {
        "name": "test-check",
        "type": "stop",
        "command": "npm test",
        "description": "Run tests before session ends",
        "enabled": true
      }
    ]
  },
  "ui": {
    "theme": "auto",
    "fontSize": 14
  }
}
\`\`\`

### Example 3: Security-First (Restrictive)
\`\`\`json
{
  "permissionMode": "ask",
  "allowedTools": [
    { "tool": "Read" },
    { "tool": "Grep" }
  ],
  "hooks": {
    "preToolUse": [
      {
        "name": "confirm-write",
        "type": "preToolUse",
        "command": "echo '⚠️  About to modify: $FILE_PATH. Continue? (y/N)' && read -r confirm && [ \"$confirm\" = \"y\" ]",
        "tool": "Write",
        "description": "Confirm before writing files",
        "enabled": true
      }
    ],
    "stop": [
      {
        "name": "security-audit",
        "type": "stop",
        "command": "git diff --cached | grep -E '(password|api_key|secret)' && echo '⚠️  Potential secrets detected!' || true",
        "description": "Check for secrets before ending",
        "enabled": true
      }
    ]
  },
  "ui": {
    "theme": "light",
    "fontSize": 12
  }
}
\`\`\`

## Important Notes
- Only include sections relevant to user's request
- Don't include empty arrays/objects unless specifically requested
- Validate that tool names are correct
- Keep configuration maintainable

Now generate a settings.json based on the user's request. Output ONLY the JSON content, no explanations.`
}
