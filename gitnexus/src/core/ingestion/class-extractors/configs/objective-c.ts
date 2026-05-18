import { SupportedLanguages } from 'gitnexus-shared';
import type { ClassExtractionConfig } from '../../class-types.js';

function extractObjCContainerName(node: { namedChildren?: { type: string; text: string }[] }): string | undefined {
  return node.namedChildren?.find((child) => child.type === 'identifier')?.text;
}

export const objectiveCClassConfig: ClassExtractionConfig = {
  language: SupportedLanguages.ObjectiveC,
  typeDeclarationNodes: ['class_interface', 'class_implementation', 'protocol_declaration'],
  extractName: extractObjCContainerName,
  extractType(node) {
    return node.type === 'protocol_declaration' ? 'Interface' : 'Class';
  },
};
