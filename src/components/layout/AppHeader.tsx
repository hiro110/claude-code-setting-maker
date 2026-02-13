export function AppHeader() {
  return (
    <header className="border-b bg-background">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div>
          <h1 className="text-2xl font-bold">Claude Code Settings Maker</h1>
          <p className="text-sm text-muted-foreground">
            AI-powered configuration generator
          </p>
        </div>
        <nav>
          <a
            href="https://github.com/anthropics/claude-code"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Docs →
          </a>
        </nav>
      </div>
    </header>
  )
}
