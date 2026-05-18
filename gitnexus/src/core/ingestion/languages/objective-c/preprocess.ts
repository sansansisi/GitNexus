/**
 * Length-preserving Objective-C source preprocessing.
 *
 * `tree-sitter-objc` mis-parses common nullability wrapper macros such as
 * `NS_ASSUME_NONNULL_BEGIN/END`, causing the file root to degrade to `ERROR`
 * and preventing scope extraction on otherwise standard iOS headers.
 *
 * We blank only the known wrapper tokens, preserving newlines and total
 * string length so parser line/column offsets stay aligned with the original
 * source.
 */

const OBJC_STANDALONE_MACROS = [
  'NS_ASSUME_NONNULL_BEGIN',
  'NS_ASSUME_NONNULL_END',
  'CF_ASSUME_NONNULL_BEGIN',
  'CF_ASSUME_NONNULL_END',
] as const;

function blankPreservingLength(text: string): string {
  return text.replace(/[^\r\n]/g, ' ');
}

export function preprocessObjectiveCSource(sourceText: string): string {
  let output = sourceText;
  for (const macro of OBJC_STANDALONE_MACROS) {
    const pattern = new RegExp(`(^|\\n)([ \\t]*)(${macro})(?=\\s*(?:\\n|$))`, 'g');
    output = output.replace(pattern, (_match, lineStart: string, indent: string, token: string) => {
      return `${lineStart}${indent}${blankPreservingLength(token)}`;
    });
  }
  return output;
}
