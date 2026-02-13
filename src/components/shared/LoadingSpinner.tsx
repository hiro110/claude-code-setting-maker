export function LoadingSpinner() {
  return (
    <div className="flex h-full flex-col items-center justify-center p-6">
      <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      <p className="text-sm text-muted-foreground">Generating configuration...</p>
      <p className="mt-2 text-xs text-muted-foreground">
        This may take a few seconds
      </p>
    </div>
  )
}
