import type { ParsedFile } from 'gitnexus-shared';
import { SupportedLanguages } from 'gitnexus-shared';
import { buildMro, defaultLinearize } from '../../scope-resolution/passes/mro.js';
import { populateClassOwnedMembers } from '../../scope-resolution/scope/walkers.js';
import type { ScopeResolver } from '../../scope-resolution/contract/scope-resolver.js';
import { resolveArkTsTarget } from '../../import-resolvers/configs/typescript-javascript.js';
import { arktsProvider } from '../arkts.js';
import { typescriptArityCompatibility, typescriptMergeBindings } from '../typescript/index.js';

function makeArkTsResolveImportTarget(): ScopeResolver['resolveImportTarget'] {
  let cachedKey: ReadonlySet<string> | null = null;
  let cachedAllFilePaths: Set<string> | null = null;
  let resolveCache = new Map<string, string | null>();

  return (targetRaw, fromFile, allFilePaths) => {
    if (cachedKey !== allFilePaths) {
      cachedKey = allFilePaths;
      cachedAllFilePaths = new Set(allFilePaths);
      resolveCache = new Map();
    }
    return resolveArkTsTarget(targetRaw, fromFile, cachedAllFilePaths ?? allFilePaths, resolveCache);
  };
}

export const arktsScopeResolver: ScopeResolver = {
  language: SupportedLanguages.ArkTS,
  languageProvider: arktsProvider,
  importEdgeReason: 'arkts-scope: import',

  resolveImportTarget: makeArkTsResolveImportTarget(),

  mergeBindings: (existing, incoming) => [...typescriptMergeBindings([...existing, ...incoming])],

  arityCompatibility: (callsite, def) => typescriptArityCompatibility(def, callsite),

  buildMro: (graph, parsedFiles, nodeLookup) =>
    buildMro(graph, parsedFiles, nodeLookup, defaultLinearize),

  populateOwners: (parsed: ParsedFile) => populateClassOwnedMembers(parsed),

  isSuperReceiver: (text) => /^super(\s*\(|\s*\.|\s*\[|\s*$)/.test(text.trim()),

  fieldFallbackOnMethodLookup: false,
  propagatesReturnTypesAcrossImports: true,
  hoistTypeBindingsToModule: true,
};
