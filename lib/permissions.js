export function canManageStory(session, story) {
  if (!session || !story) return false;
  if (session.role === 'admin') return true;
  if (!story.authorEmail || !session.email) return false;
  return String(story.authorEmail).toLowerCase() === String(session.email).toLowerCase();
}
