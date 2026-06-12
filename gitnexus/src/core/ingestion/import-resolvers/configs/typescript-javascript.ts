/**
 * TypeScript / JavaScript / Vue / ArkTS import resolution configs.
 * TS/JS use standard resolution with tsconfig path aliases. Vue delegates to
 * TypeScript's resolver. ArkTS stays isolated and only resolves .ets targets.
 */

import path from 'node:path';
import { SupportedLanguages } from 'gitnexus-shared';
import type { ImportResolutionConfig, ImportResult, ResolveCtx } from '../types.js';
import { createStandardStrategy } from '../standard.js';

export const typescriptImportConfig: ImportResolutionConfig = {
  language: SupportedLanguages.TypeScript,
  strategies: [createStandardStrategy(SupportedLanguages.TypeScript)],
};

export const javascriptImportConfig: ImportResolutionConfig = {
  language: SupportedLanguages.JavaScript,
  strategies: [createStandardStrategy(SupportedLanguages.JavaScript)],
};

const resolveArkTsImport = (
  rawImportPath: string,
  filePath: string,
  resolveCtx: ResolveCtx,
): ImportResult => {
  if (!rawImportPath.startsWith('.')) return null;

  const cacheKey = `arkts:${filePath}::${rawImportPath}`;
  if (resolveCtx.resolveCache.has(cacheKey)) {
    const cached = resolveCtx.resolveCache.get(cacheKey);
    return cached ? { kind: 'files', files: [cached] } : null;
  }

  const basePath = path.posix.normalize(path.posix.join(path.posix.dirname(filePath), rawImportPath));
  const candidates = rawImportPath.endsWith('.ets')
    ? [basePath]
    : [`${basePath}.ets`, `${basePath}/index.ets`];

  const resolvedPath = candidates.find((candidate) => resolveCtx.allFilePaths.has(candidate)) ?? null;
  resolveCtx.resolveCache.set(cacheKey, resolvedPath);
  return resolvedPath ? { kind: 'files', files: [resolvedPath] } : null;
};

export const arktsImportConfig: ImportResolutionConfig = {
  language: SupportedLanguages.ArkTS,
  strategies: [resolveArkTsImport],
};

// Vue SFCs are preprocessed into TypeScript upstream of import resolution,
// so the resolver intentionally runs as TypeScript. `language: Vue` here is
// documentation-only metadata (see `ImportResolutionConfig.language` JSDoc
// and ARCHITECTURE.md §Vue); it is not consumed by `createImportResolver`.
export const vueImportConfig: ImportResolutionConfig = {
  language: SupportedLanguages.Vue,
  strategies: [createStandardStrategy(SupportedLanguages.TypeScript)],
};
