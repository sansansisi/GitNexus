import { SupportedLanguages } from 'gitnexus-shared';
import { createHeritageExtractor } from '../heritage-extractors/generic.js';
import { createImportResolver } from '../import-resolvers/resolver-factory.js';
import {
  arktsImportConfig,
  resolveArkTsTarget,
} from '../import-resolvers/configs/typescript-javascript.js';
import { ARKTS_QUERIES } from '../tree-sitter-queries.js';
import { defineLanguage } from '../language-provider.js';
import { typescriptProvider } from './typescript.js';
import { emitArkTsScopeCaptures } from './arkts/captures.js';
import { preprocessArkTsSource } from './arkts/preprocess.js';

/**
 * ArkTS reuses the TypeScript grammar and extractors after a length-preserving
 * `struct` -> `class ` normalization, while keeping .ets import resolution
 * isolated from TypeScript/JavaScript/Vue behavior.
 */
export const arktsProvider = defineLanguage({
  ...typescriptProvider,
  id: SupportedLanguages.ArkTS,
  extensions: ['.ets'],
  treeSitterQueries: ARKTS_QUERIES,
  preprocessSource: preprocessArkTsSource,
  importResolver: createImportResolver(arktsImportConfig),
  heritageExtractor: createHeritageExtractor(SupportedLanguages.ArkTS),

  emitScopeCaptures: emitArkTsScopeCaptures,
  resolveImportTarget: (parsedImport, workspaceIndex) => {
    const ctx = workspaceIndex as
      | {
          fromFile?: unknown;
          allFilePaths?: unknown;
          resolveCache?: unknown;
        }
      | undefined;
    if (
      ctx === undefined ||
      typeof ctx.fromFile !== 'string' ||
      !(ctx.allFilePaths instanceof Set)
    ) {
      return null;
    }
    const resolveCache =
      ctx.resolveCache instanceof Map ? (ctx.resolveCache as Map<string, string | null>) : undefined;
    return resolveArkTsTarget(
      parsedImport.targetRaw ?? '',
      ctx.fromFile,
      ctx.allFilePaths as Set<string>,
      resolveCache,
    );
  },
});
