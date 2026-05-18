import type { Capture, CaptureMatch } from 'gitnexus-shared';
import {
  findNodeAtRange,
  nodeToCapture,
  syntheticCapture,
  type SyntaxNode,
} from '../../utils/ast-helpers.js';
import { getTreeSitterBufferSize } from '../../constants.js';
import { parseSourceSafe } from '../../../tree-sitter/safe-parse.js';
import { splitCInclude } from '../c/import-decomposer.js';
import { getObjectiveCParser, getObjectiveCScopeQuery } from './query.js';
import { preprocessObjectiveCSource } from './preprocess.js';

function directNamedChildren(node: SyntaxNode): SyntaxNode[] {
  const children: SyntaxNode[] = [];
  for (let i = 0; i < node.namedChildCount; i++) {
    const child = node.namedChild(i);
    if (child) children.push(child);
  }
  return children;
}

function extractObjectiveCMethodSelector(node: SyntaxNode): string | undefined {
  const children = directNamedChildren(node);
  const selectorParts = children.filter((child) => child.type === 'identifier').map((child) => child.text);
  const parameterCount = children.filter((child) => child.type === 'method_parameter').length;
  if (selectorParts.length === 0) return undefined;
  if (parameterCount === 0) return selectorParts[0];
  return selectorParts.map((part) => `${part}:`).join('');
}

export function emitObjectiveCScopeCaptures(
  sourceText: string,
  filePath: string,
  cachedTree?: unknown,
): readonly CaptureMatch[] {
  let tree = cachedTree as ReturnType<ReturnType<typeof getObjectiveCParser>['parse']> | undefined;
  if (tree === undefined) {
    const parseText = preprocessObjectiveCSource(sourceText);
    tree = parseSourceSafe(getObjectiveCParser(), parseText, undefined, {
      bufferSize: getTreeSitterBufferSize(parseText),
    });
  }

  const rawMatches = getObjectiveCScopeQuery().matches(tree.rootNode);
  const out: CaptureMatch[] = [];

  if (!rawMatches.some((match) => match.captures.some((capture) => capture.name === 'scope.module'))) {
    out.push({
      '@scope.module': nodeToCapture('@scope.module', tree.rootNode),
    });
  }

  for (const m of rawMatches) {
    const grouped: Record<string, Capture> = {};
    for (const c of m.captures) {
      const tag = '@' + c.name;
      if (tag.startsWith('@_')) continue;
      grouped[tag] = nodeToCapture(tag, c.node);
    }
    if (Object.keys(grouped).length === 0) continue;

    if (grouped['@import.statement'] !== undefined) {
      const anchor = grouped['@import.statement']!;
      const includeNode = findNodeAtRange(tree.rootNode, anchor.range, 'preproc_include');
      if (includeNode !== null) {
        const split = splitCInclude(includeNode);
        if (split !== null) {
          out.push(split);
          continue;
        }
      }
    }

    if (grouped['@declaration.method'] !== undefined) {
      const anchor = grouped['@declaration.method']!;
      const methodNode =
        findNodeAtRange(tree.rootNode, anchor.range, 'method_definition') ??
        findNodeAtRange(tree.rootNode, anchor.range, 'method_declaration');
      if (methodNode !== null) {
        const selector = extractObjectiveCMethodSelector(methodNode);
        if (selector !== undefined) {
          grouped['@declaration.name'] = syntheticCapture('@declaration.name', methodNode, selector);
        }
      }
    }

    out.push(grouped);
  }

  return out;
}
