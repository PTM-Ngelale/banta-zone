// Client-side word filter — blocks before insert, not a replacement for server moderation.
// Keep this list focused on genuinely offensive content, not regular football trash talk.

const BLOCKED: string[] = [
  'fuck', 'shit', 'bitch', 'cunt', 'nigger', 'nigga', 'faggot', 'fag',
  'bastard', 'whore', 'slut', 'asshole', 'dickhead', 'motherfucker',
  'mofuka', 'oloshi', 'ode', 'ashewo',
];

const _patterns = BLOCKED.map((w) => new RegExp(`\\b${w}\\b`, 'i'));

export function containsBannedWord(text: string): boolean {
  return _patterns.some((re) => re.test(text));
}
