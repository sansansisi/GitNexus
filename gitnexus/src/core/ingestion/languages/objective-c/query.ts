import Parser from 'tree-sitter';
import ObjC from 'tree-sitter-objc';

const OBJC_SCOPE_QUERY = `
;; Scopes
(translation_unit) @scope.module
(class_interface) @scope.class
(class_implementation) @scope.class
(protocol_declaration) @scope.class
(method_definition) @scope.function

;; Declarations — class / implementation / protocol
(class_interface . (identifier) @declaration.name) @declaration.class
(class_implementation . (identifier) @declaration.name) @declaration.class
(protocol_declaration . (identifier) @declaration.name) @declaration.interface

;; Declarations — methods
(method_definition) @declaration.method
(method_declaration) @declaration.method

;; Imports
(preproc_include) @import.statement
`;

let _parser: Parser | null = null;
let _query: Parser.Query | null = null;

export function getObjectiveCParser(): Parser {
  if (_parser === null) {
    _parser = new Parser();
    _parser.setLanguage(ObjC as Parameters<Parser['setLanguage']>[0]);
  }
  return _parser;
}

export function getObjectiveCScopeQuery(): Parser.Query {
  if (_query === null) {
    _query = new Parser.Query(ObjC as Parameters<Parser['setLanguage']>[0], OBJC_SCOPE_QUERY);
  }
  return _query;
}
