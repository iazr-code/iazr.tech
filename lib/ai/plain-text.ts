/**
 * The chat window prints plain text. Models sometimes answer in Markdown even
 * when asked not to; this drops emphasis markers and turns [label](url) into
 * "label: url" so no raw syntax reaches the visitor.
 */
export function plainText(md: string): string {
  return md
    .replace(/\[([^\]\n]+)\]\((https?:\/\/[^)\s]+)\)/g, "$1: $2")
    .replace(/<(https?:\/\/[^>\s]+)>/g, "$1")
    .replace(/(\*\*|__)(.+?)\1/g, "$2")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[*]\s+/gm, "• ");
}
