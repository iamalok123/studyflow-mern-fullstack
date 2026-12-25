const idOf = (ref: any) => ref?._id || ref;

/** Where "Back" goes, depending on the page the quiz was opened from. */
export const quizBackLink = (from: string, sources: { workspace?: any; document?: any }) => {
  if (from === 'workspace' && sources.workspace) return { to: `/workspaces/${idOf(sources.workspace)}`, label: 'Back to Workspace' };
  if (from === 'document' && sources.document) return { to: `/documents/${idOf(sources.document)}`, label: 'Back to Document' };
  return { to: '/quizzes', label: 'Back to Quizzes' };
};
