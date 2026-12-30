export function blogDateLabel(published: string, updated?: string) {
  return updated && new Date(updated).getTime() > new Date(published).getTime()
    ? { date: updated, updated: true }
    : { date: published, updated: false };
}

export function formatBlogDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}
