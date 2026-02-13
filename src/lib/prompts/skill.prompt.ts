/**
 * Skillプロンプトテンプレート生成
 */
export function buildSkillPrompt(description: string): string {
  return `You are an expert at creating Claude Code Skills. Generate a complete, production-ready Skill configuration based on the user's description.

## User Request
${description}

## Output Format
Generate a Markdown file with YAML frontmatter in this exact format:

\`\`\`markdown
---
name: skill-name
description: Brief one-line description
parameters:
  - name: param1
    description: What this parameter does
    required: true
examples:
  - "Example usage 1"
  - "Example usage 2"
tags:
  - tag1
  - tag2
---

# Skill Prompt Template

Your detailed instructions for Claude go here.

Include:
- Clear task description
- Expected input/output format
- Any constraints or requirements
- Examples if helpful

Be specific and actionable.
\`\`\`

## Requirements
1. **name**: Use kebab-case (lowercase, hyphens only), descriptive, 2-4 words
2. **description**: One clear sentence explaining what this skill does
3. **parameters**: Optional. Only include if the skill needs user input parameters
4. **examples**: 2-3 realistic usage examples showing how to invoke the skill
5. **tags**: 2-4 relevant tags for categorization
6. **Prompt body**: Detailed, actionable instructions for Claude. Be specific about:
   - What task to perform
   - Expected input format
   - Expected output format
   - Any constraints or quality requirements
   - Examples if they help clarify the task

## Best Practices
- Keep the skill focused on ONE specific task
- Write prompt body in second person ("You are...", "Your task is...")
- Be explicit about output format and constraints
- Include examples in the prompt body if they aid understanding
- Use clear, imperative language
- Test-driven: think about how this would be validated

## Examples of Good Skills

### Code Review Skill
\`\`\`markdown
---
name: code-review
description: Perform comprehensive code review with security and quality checks
parameters:
  - name: focus
    description: Specific area to focus on (security, performance, style)
    required: false
examples:
  - "/code-review"
  - "/code-review --focus=security"
tags:
  - review
  - quality
  - security
---

You are a senior code reviewer performing a comprehensive code review.

Analyze the current file or selection for:
1. **Security**: Identify vulnerabilities (XSS, injection, auth issues)
2. **Performance**: Flag inefficiencies, unnecessary operations
3. **Code Quality**: Check naming, structure, readability
4. **Best Practices**: Verify adherence to language/framework conventions

Output format:
- Start with severity level: CRITICAL, HIGH, MEDIUM, LOW
- List specific issues with line numbers
- Provide actionable fix suggestions
- End with a summary of overall code health

Focus on actionable feedback over theoretical concerns.
\`\`\`

### Test Generator Skill
\`\`\`markdown
---
name: generate-tests
description: Generate comprehensive unit tests for the selected code
parameters:
  - name: framework
    description: Testing framework to use
    required: false
    default: vitest
examples:
  - "/generate-tests"
  - "/generate-tests --framework=jest"
tags:
  - testing
  - tdd
---

You are a test-driven development expert generating comprehensive unit tests.

For the selected code:
1. Analyze all functions and their edge cases
2. Generate tests covering:
   - Happy path scenarios
   - Edge cases (null, undefined, empty, boundary values)
   - Error conditions
   - Integration points

Output:
- Use the specified testing framework (default: vitest)
- Include necessary imports
- Add descriptive test names
- Cover minimum 80% code coverage
- Include setup/teardown if needed

Write tests that would catch real bugs, not just pass.
\`\`\`

Now generate a Skill based on the user's request. Output ONLY the markdown content, no explanations.`
}
