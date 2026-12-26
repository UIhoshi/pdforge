/**
 * Page & Delete Range Expression Helpers
 * Pure functions shared across UI validation, thumbnail grid, and Node tests.
 */
(function initPageExpressions(global) {
    function isValidPageExpression(value, allowGroups = false) {
        if (!value) return false;
        const groups = String(value).split(';').map((group) => group.trim()).filter(Boolean);
        if (groups.length === 0) return false;
        if (!allowGroups && groups.length !== 1) return false;
        return groups.every((group) => {
            const segments = group.split(',').map((segment) => segment.trim()).filter(Boolean);
            if (segments.length === 0) return false;
            return segments.every((segment) => /^\d+(-\d+)?$/.test(segment));
        });
    }

    function isValidSplitRangeInput(value) {
        return isValidPageExpression(value, true);
    }

    function isValidDeleteRangeInput(value) {
        return isValidPageExpression(value, false);
    }

    function parseDeleteRangeToPageNumbers(value) {
        const set = new Set();
        const text = String(value || '').trim();
        if (!text || !isValidDeleteRangeInput(text)) return set;
        text.split(',').map((segment) => segment.trim()).filter(Boolean).forEach((segment) => {
            if (segment.includes('-')) {
                const [startRaw, endRaw] = segment.split('-');
                const start = Number(startRaw);
                const end = Number(endRaw);
                if (!Number.isFinite(start) || !Number.isFinite(end)) return;
                const lo = Math.min(start, end);
                const hi = Math.max(start, end);
                for (let page = lo; page <= hi; page += 1) set.add(page);
            } else {
                const page = Number(segment);
                if (Number.isFinite(page)) set.add(page);
            }
        });
        return set;
    }

    function compactPageNumbersToExpression(pageNumbers) {
        const sorted = Array.from(new Set(pageNumbers.filter((n) => Number.isFinite(n) && n > 0))).sort((a, b) => a - b);
        if (!sorted.length) return '';
        const parts = [];
        let start = sorted[0];
        let prev = sorted[0];
        for (let i = 1; i < sorted.length; i += 1) {
            const current = sorted[i];
            if (current === prev + 1) {
                prev = current;
                continue;
            }
            parts.push(start === prev ? `${start}` : `${start}-${prev}`);
            start = current;
            prev = current;
        }
        parts.push(start === prev ? `${start}` : `${start}-${prev}`);
        return parts.join(',');
    }

    function mergeDeleteExpression(existingValue, pageNumbers) {
        const set = parseDeleteRangeToPageNumbers(existingValue);
        pageNumbers.forEach((page) => set.add(page));
        return compactPageNumbersToExpression(Array.from(set));
    }

    const exportsObj = {
        isValidPageExpression,
        isValidSplitRangeInput,
        isValidDeleteRangeInput,
        parseDeleteRangeToPageNumbers,
        compactPageNumbersToExpression,
        mergeDeleteExpression
    };

    if (global && typeof global === 'object') {
        Object.assign(global, exportsObj);
    }

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = exportsObj;
    }
})(typeof window !== 'undefined' ? window : globalThis);
