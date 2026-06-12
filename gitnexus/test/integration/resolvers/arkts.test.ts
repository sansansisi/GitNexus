/**
 * ArkTS: .ets import and call resolution.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import path from 'path';
import {
  FIXTURES,
  getRelationships,
  getNodesByLabel,
  edgeSet,
  runPipelineFromRepo,
  type PipelineResult,
} from './helpers.js';
import { emitArkTsScopeCaptures } from '../../../src/core/ingestion/languages/arkts/captures.js';

describe('ArkTS resolver support', () => {
  let result: PipelineResult;

  beforeAll(async () => {
    result = await runPipelineFromRepo(path.join(FIXTURES, 'arkts-basic'), () => {});
  }, 60000);

  it('indexes ArkTS struct and imported classes as Class nodes', () => {
    expect(getNodesByLabel(result, 'Class')).toEqual(['Index', 'UserRepo', 'UserService']);
  });

  it('indexes ArkTS component fields and methods from normalized struct bodies', () => {
    expect(getNodesByLabel(result, 'Method')).toEqual(['build', 'persist', 'save', 'title']);
    expect(getNodesByLabel(result, 'Property')).toEqual(['count', 'repo', 'service']);
  });

  it('emits .ets IMPORTS edges for relative ArkTS imports', () => {
    const imports = getRelationships(result, 'IMPORTS');
    expect(edgeSet(imports)).toEqual([
      'Index.ets → UserService.ets',
      'UserService.ets → UserRepo.ets',
    ]);
  });

  it('resolves ArkUI component build calls to imported service methods', () => {
    const calls = getRelationships(result, 'CALLS');
    const title = calls.find((c) => c.source === 'build' && c.target === 'title');
    const save = calls.find((c) => c.source === 'build' && c.target === 'save');

    expect(title).toBeDefined();
    expect(title!.targetFilePath).toBe('src/services/UserService.ets');
    expect(save).toBeDefined();
    expect(save!.targetFilePath).toBe('src/services/UserService.ets');
  });

  it('resolves service method calls through ArkTS class fields', () => {
    const calls = getRelationships(result, 'CALLS');
    const persist = calls.find((c) => c.source === 'save' && c.target === 'persist');

    expect(persist).toBeDefined();
    expect(persist!.targetFilePath).toBe('src/models/UserRepo.ets');
  });

  it('synthesizes a module scope for ArkTS files whose TS parse root is ERROR', () => {
    const source = `
import { UserService } from '../services/UserService'

@Component
export struct ExportedCard {
  private service: UserService = new UserService()

  build() {
    Column() {
      Text(this.service.title())
    }
  }
}
`;

    const captures = emitArkTsScopeCaptures(source, 'src/pages/ExportedCard.ets');

    expect(captures.some((match) => match['@scope.module'] !== undefined)).toBe(true);
    expect(captures.some((match) => match['@declaration.class'] !== undefined)).toBe(true);
    expect(
      captures.some(
        (match) =>
          match['@declaration.method'] !== undefined &&
          match['@declaration.name']?.text === 'build',
      ),
    ).toBe(true);
  });
});
