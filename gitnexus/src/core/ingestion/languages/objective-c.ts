import { SupportedLanguages } from 'gitnexus-shared';
import { defineLanguage } from '../language-provider.js';
import { createClassExtractor } from '../class-extractors/generic.js';
import { objectiveCClassConfig } from '../class-extractors/configs/objective-c.js';
import { createMethodExtractor } from '../method-extractors/generic.js';
import { objectiveCMethodConfig } from '../method-extractors/configs/objective-c.js';
import { createCallExtractor } from '../call-extractors/generic.js';
import { objectiveCCallConfig } from '../call-extractors/configs/objective-c.js';
import { createHeritageExtractor } from '../heritage-extractors/generic.js';
import { createImportResolver } from '../import-resolvers/resolver-factory.js';
import { cImportConfig } from '../import-resolvers/configs/c-cpp.js';
import { cCppExportChecker } from '../export-detection.js';
import { OBJC_QUERIES } from '../tree-sitter-queries.js';
import { typeConfig as cCppConfig } from '../type-extractors/c-cpp.js';
import { emitObjectiveCScopeCaptures } from './objective-c/captures.js';
import { interpretCImport, interpretCTypeBinding } from './c/interpret.js';
import { cBindingScopeFor, cImportOwningScope, cReceiverBinding } from './c/simple-hooks.js';
import { preprocessObjectiveCSource } from './objective-c/preprocess.js';

const objcClassExtractor = createClassExtractor(objectiveCClassConfig);

export const objectiveCProvider = defineLanguage({
  id: SupportedLanguages.ObjectiveC,
  extensions: ['.m', '.objc'],
  preprocessSource: preprocessObjectiveCSource,
  treeSitterQueries: OBJC_QUERIES,
  typeConfig: cCppConfig,
  exportChecker: cCppExportChecker,
  importResolver: createImportResolver(cImportConfig),
  importSemantics: 'wildcard-transitive',
  callExtractor: createCallExtractor(objectiveCCallConfig),
  methodExtractor: createMethodExtractor(objectiveCMethodConfig),
  classExtractor: objcClassExtractor,
  heritageExtractor: createHeritageExtractor(SupportedLanguages.ObjectiveC),
  emitScopeCaptures: emitObjectiveCScopeCaptures,
  interpretImport: interpretCImport,
  interpretTypeBinding: interpretCTypeBinding,
  bindingScopeFor: cBindingScopeFor,
  importOwningScope: cImportOwningScope,
  receiverBinding: cReceiverBinding,
});
