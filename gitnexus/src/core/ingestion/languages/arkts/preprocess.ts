/**
 * Length-preserving ArkTS normalization before parsing with the TypeScript
 * grammar. `struct` and `class ` are both six ASCII characters, so every
 * downstream line/column position remains stable.
 */
export function preprocessArkTsSource(sourceText: string): string {
  return sourceText.replace(/\bstruct\b(?=\s+[A-Za-z_$][\w$]*\s*\{)/g, 'class ');
}
