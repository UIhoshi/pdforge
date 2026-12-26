const test = require('node:test');
const assert = require('node:assert/strict');

const {
    isValidPageExpression,
    isValidSplitRangeInput,
    isValidDeleteRangeInput,
    parseDeleteRangeToPageNumbers,
    compactPageNumbersToExpression,
    mergeDeleteExpression
} = require('../assets/js/page-expressions.js');

test('isValidSplitRangeInput accepts single and multi-group expressions', () => {
    assert.equal(isValidSplitRangeInput('1-3, 5'), true);
    assert.equal(isValidSplitRangeInput('1-3,5; 6; 7-9'), true);
    assert.equal(isValidSplitRangeInput(''), false);
    assert.equal(isValidSplitRangeInput('1-; a'), false);
    assert.equal(isValidSplitRangeInput('1-3;'), true);
});

test('isValidDeleteRangeInput rejects semicolon multi-groups', () => {
    assert.equal(isValidDeleteRangeInput('2-5, 8-10'), true);
    assert.equal(isValidDeleteRangeInput('2'), true);
    assert.equal(isValidDeleteRangeInput('1-3; 4-5'), false);
    assert.equal(isValidDeleteRangeInput('abc'), false);
    assert.equal(isValidPageExpression('1-2', false), true);
});

test('parseDeleteRangeToPageNumbers handles normal and reversed ranges', () => {
    const pages = parseDeleteRangeToPageNumbers('2-4, 7, 10-9');
    assert.deepEqual(Array.from(pages).sort((a, b) => a - b), [2, 3, 4, 7, 9, 10]);
    assert.equal(parseDeleteRangeToPageNumbers('1-; a').size, 0);
});

test('compactPageNumbersToExpression deduplicates, sorts, and compacts ranges', () => {
    assert.equal(compactPageNumbersToExpression([5, 3, 1, 2, 3, 7, 8, -1, 0]), '1-3,5,7-8');
    assert.equal(compactPageNumbersToExpression([]), '');
});

test('mergeDeleteExpression combines existing range and newly selected pages', () => {
    assert.equal(mergeDeleteExpression('2-3, 8', [4, 5, 10]), '2-5,8,10');
    assert.equal(mergeDeleteExpression('', [1, 2, 4]), '1-2,4');
});
