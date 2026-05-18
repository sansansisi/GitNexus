import { describe, it, expect } from 'vitest';
import { extractParsedFile } from '../../../../src/core/ingestion/scope-extractor-bridge.js';
import { objectiveCProvider } from '../../../../src/core/ingestion/languages/objective-c.js';

describe('Objective-C scope bridge', () => {
  it('does not fail on standard @interface headers with nullability macros', () => {
    const src = `#import <UIKit/UIKit.h>
#import "QKAICameoTopBarConfiguration.h"

NS_ASSUME_NONNULL_BEGIN

@interface QKAICameoTopBarItemFactory : NSObject

+ (UIView *)createViewForItem:(QKAICameoTopBarItem *)item;
+ (void)bindActionForItem:(QKAICameoTopBarItem *)item view:(UIView *)view;

@end

NS_ASSUME_NONNULL_END
`;

    const warnings: string[] = [];
    const parsed = extractParsedFile(
      objectiveCProvider,
      src,
      'QKAICameoTopBarItemFactory.h',
      (message) => warnings.push(message),
    );

    expect(parsed).toBeDefined();
    expect(warnings).toEqual([]);
    expect(parsed!.scopes.some((scope) => scope.kind === 'Module')).toBe(true);
    expect(
      parsed!.localDefs.some((def) => def.qualifiedName === 'QKAICameoTopBarItemFactory'),
    ).toBe(true);
  });
});
