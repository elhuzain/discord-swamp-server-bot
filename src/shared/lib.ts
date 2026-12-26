// Starts the line with an invisible right-to-left mark, so Discord aligns it to the right.
export function alignRight(text: string): string {
  return `\u200F${text}`;
}
