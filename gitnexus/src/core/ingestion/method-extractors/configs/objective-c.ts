import { SupportedLanguages } from 'gitnexus-shared';
import type { MethodExtractionConfig, ParameterInfo } from '../../method-types.js';
import type { SyntaxNode } from '../../utils/ast-helpers.js';

function directNamedChildren(node: SyntaxNode): SyntaxNode[] {
  const children: SyntaxNode[] = [];
  for (let i = 0; i < node.namedChildCount; i++) {
    const child = node.namedChild(i);
    if (child) children.push(child);
  }
  return children;
}

function extractObjCSelector(node: SyntaxNode): string | undefined {
  const children = directNamedChildren(node);
  const selectorParts = children.filter((child) => child.type === 'identifier').map((child) => child.text);
  const parameterCount = children.filter((child) => child.type === 'method_parameter').length;
  if (selectorParts.length === 0) return undefined;
  if (parameterCount === 0) return selectorParts[0];
  return selectorParts.map((part) => `${part}:`).join('');
}

function extractObjCReturnType(node: SyntaxNode): string | undefined {
  const methodType = directNamedChildren(node).find((child) => child.type === 'method_type');
  const typeName = methodType?.firstNamedChild;
  return typeName?.text?.trim() ?? undefined;
}

function extractObjCParameters(node: SyntaxNode): ParameterInfo[] {
  const params: ParameterInfo[] = [];
  for (const child of directNamedChildren(node)) {
    if (child.type !== 'method_parameter') continue;
    const typeNode =
      child.childForFieldName('type') ?? child.namedChildren.find((named) => named.type === 'method_type');
    const normalizedType = typeNode?.firstNamedChild?.text?.trim() ?? typeNode?.text?.trim() ?? null;
    const nameNode =
      child.namedChildren.find((named) => named.type === 'identifier') ?? child.childForFieldName('declarator');
    params.push({
      name: nameNode?.text ?? '?',
      type: normalizedType,
      rawType: normalizedType,
      isOptional: false,
      isVariadic: false,
    });
  }
  return params;
}

function extractObjCOwnerName(node: SyntaxNode): string | undefined {
  return node.namedChildren.find((child) => child.type === 'identifier')?.text;
}

function isClassMethod(node: SyntaxNode): boolean {
  return node.firstChild?.text === '+';
}

export const objectiveCMethodConfig: MethodExtractionConfig = {
  language: SupportedLanguages.ObjectiveC,
  typeDeclarationNodes: ['class_implementation'],
  methodNodeTypes: ['method_definition', 'method_declaration'],
  bodyNodeTypes: ['implementation_definition'],
  extractOwnerName: extractObjCOwnerName,
  extractName: extractObjCSelector,
  extractReturnType: extractObjCReturnType,
  extractParameters: extractObjCParameters,
  extractVisibility() {
    return 'public';
  },
  isStatic: isClassMethod,
  isAbstract(node, ownerNode) {
    return node.type === 'method_declaration' && ownerNode.type === 'protocol_declaration';
  },
  isFinal() {
    return false;
  },
  extractFunctionName(node): { funcName: string | null; label: 'Method' } | null {
    if (node.type !== 'method_definition' && node.type !== 'method_declaration') return null;
    return { funcName: extractObjCSelector(node) ?? null, label: 'Method' };
  },
};
