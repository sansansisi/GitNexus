import { describe, it, expect } from 'vitest';
import { emitObjectiveCScopeCaptures } from '../../../../src/core/ingestion/languages/objective-c/captures.js';

function tagsFor(src: string, filePath = 'test.h'): string[][] {
  const matches = emitObjectiveCScopeCaptures(src, filePath);
  return matches.map((m) => Object.keys(m).sort());
}

function findMatch(src: string, predicate: (tags: string[]) => boolean, filePath = 'test.h') {
  const matches = emitObjectiveCScopeCaptures(src, filePath);
  return matches.find((m) => predicate(Object.keys(m)));
}

describe('emitObjectiveCScopeCaptures — module fallback', () => {
  it('captures translation_unit as @scope.module for a standard @interface header', () => {
    const src = `#import <UIKit/UIKit.h>
#import "QKAICameoTopBarConfiguration.h"

NS_ASSUME_NONNULL_BEGIN

@interface QKAICameoTopBarItemFactory : NSObject

+ (UIView *)createViewForItem:(QKAICameoTopBarItem *)item;
+ (void)bindActionForItem:(QKAICameoTopBarItem *)item view:(UIView *)view;

@end

NS_ASSUME_NONNULL_END
`;
    const all = tagsFor(src, 'QKAICameoTopBarItemFactory.h');
    expect(all.some((tags) => tags.includes('@scope.module'))).toBe(true);
  });

  it('captures @protocol-only headers without losing module scope', () => {
    const src = `#import <Foundation/Foundation.h>

@protocol QKSampleProtocol <NSObject>
- (void)run;
@end
`;
    const all = tagsFor(src, 'QKSampleProtocol.h');
    expect(all.some((tags) => tags.includes('@scope.module'))).toBe(true);
    expect(all.some((tags) => tags.includes('@declaration.interface'))).toBe(true);
  });
});

describe('emitObjectiveCScopeCaptures — method declarations', () => {
  it('synthesizes full selector names for Objective-C methods', () => {
    const src = `@interface Foo : NSObject
- (NSString *)join:(NSString *)a with:(NSString *)b;
@end
`;
    const match = findMatch(src, (tags) => tags.includes('@declaration.method'), 'Foo.h');
    expect(match).toBeDefined();
    expect(match!['@declaration.name'].text).toBe('join:with:');
  });
});
