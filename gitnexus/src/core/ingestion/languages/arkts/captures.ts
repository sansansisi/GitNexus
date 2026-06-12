import type { Capture, CaptureMatch } from 'gitnexus-shared';
import { emitTsScopeCaptures } from '../typescript/index.js';
import { preprocessArkTsSource } from './preprocess.js';

function fullFileModuleCapture(sourceText: string): CaptureMatch {
  const lines = sourceText.split(/\r?\n/);
  const endLine = Math.max(lines.length, 1);
  const endCol = lines.length === 0 ? 0 : lines[lines.length - 1].length;
  const capture: Capture = {
    name: '@scope.module',
    text: sourceText,
    range: {
      startLine: 1,
      startCol: 0,
      endLine,
      endCol,
    },
  };
  return { '@scope.module': capture };
}

export function emitArkTsScopeCaptures(
  sourceText: string,
  filePath: string,
  cachedTree?: unknown,
): readonly CaptureMatch[] {
  const matches = emitTsScopeCaptures(preprocessArkTsSource(sourceText), filePath, cachedTree);
  if (matches.some((match) => match['@scope.module'] !== undefined)) {
    return matches;
  }
  return [fullFileModuleCapture(sourceText), ...matches];
}
