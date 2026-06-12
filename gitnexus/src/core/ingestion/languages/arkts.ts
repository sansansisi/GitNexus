import { SupportedLanguages } from 'gitnexus-shared';
import { createHeritageExtractor } from '../heritage-extractors/generic.js';
import { createImportResolver } from '../import-resolvers/resolver-factory.js';
import { arktsImportConfig } from '../import-resolvers/configs/typescript-javascript.js';
import { ARKTS_QUERIES } from '../tree-sitter-queries.js';
import { defineLanguage } from '../language-provider.js';
import { typescriptProvider } from './typescript.js';

/**
 * ArkTS currently reuses the TypeScript grammar and extractors, but stays a
 * separate language so .ets support can evolve without changing TypeScript,
 * JavaScript, or Vue behavior.
 */
export const arktsProvider = defineLanguage({
  ...typescriptProvider,
  id: SupportedLanguages.ArkTS,
  extensions: ['.ets'],
  treeSitterQueries: ARKTS_QUERIES,
  importResolver: createImportResolver(arktsImportConfig),
  heritageExtractor: createHeritageExtractor(SupportedLanguages.ArkTS),

  // ArkTS is not registry-primary yet. Keep scope-resolution hooks disabled
  // until ArkTS-specific parity fixtures exist.
  emitScopeCaptures: undefined,
  interpretImport: undefined,
  interpretTypeBinding: undefined,
  bindingScopeFor: undefined,
  importOwningScope: undefined,
  mergeBindings: undefined,
  receiverBinding: undefined,
  arityCompatibility: undefined,
  resolveImportTarget: undefined,
});
