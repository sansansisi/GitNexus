import { SupportedLanguages } from 'gitnexus-shared';
import type { CallExtractionConfig, ExtractedCallSite } from '../../call-types.js';
import { extractMixedChain } from '../../utils/call-analysis.js';
import type { SyntaxNode } from '../../utils/ast-helpers.js';

const SIMPLE_RECEIVER_TYPES = new Set(['identifier', 'self', 'super', 'simple_identifier']);

function buildSelectorFromMessage(node: SyntaxNode): { selector: string | undefined; argCount: number } {
  let selector = '';
  let argCount = 0;
  const receiver = node.childForFieldName('receiver');
  let receiverSeen = false;

  for (let i = 0; i < node.childCount; i++) {
    const child = node.child(i);
    if (!child) continue;

    if (!receiverSeen) {
      if (child === receiver) receiverSeen = true;
      continue;
    }

    if (!child.isNamed || child.type !== 'identifier') continue;

    const next = node.child(i + 1);
    if (next?.text === ':') {
      selector += `${child.text}:`;
      argCount += 1;
      continue;
    }

    if (selector.length === 0) {
      selector = child.text;
    }
  }

  return { selector: selector || undefined, argCount };
}

export const objectiveCCallConfig: CallExtractionConfig = {
  language: SupportedLanguages.ObjectiveC,
  extractLanguageCallSite(callNode: SyntaxNode): ExtractedCallSite | null {
    if (callNode.type !== 'message_expression') return null;

    const receiverNode = callNode.childForFieldName('receiver');
    if (!receiverNode) return null;

    const { selector, argCount } = buildSelectorFromMessage(callNode);
    if (!selector) return null;

    let receiverName: string | undefined;
    let receiverMixedChain: ExtractedCallSite['receiverMixedChain'];

    if (SIMPLE_RECEIVER_TYPES.has(receiverNode.type)) {
      receiverName = receiverNode.text;
    } else {
      const extracted = extractMixedChain(receiverNode);
      if (extracted && extracted.chain.length > 0) {
        receiverName = extracted.baseReceiverName;
        receiverMixedChain = extracted.chain;
      }
    }

    return {
      calledName: selector,
      callForm: 'member',
      ...(receiverName !== undefined ? { receiverName } : {}),
      ...(receiverMixedChain !== undefined ? { receiverMixedChain } : {}),
      argCount,
    };
  },
};
