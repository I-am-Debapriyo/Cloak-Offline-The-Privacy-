import type { SanitizeResult, SanitizedSegment } from '../types';

export function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Pure, XSS-safe tokenizer that replaces secrets and custom terms
 * with structured segments rendered directly as React JSX.
 */
export function sanitizeText(
  raw: string,
  customInput: string,
  hideAll: boolean
): SanitizeResult {
  if (!raw) {
    return { segments: [], plainText: '', count: 0 };
  }

  if (hideAll) {
    const parts = raw.split(/(\s+)/);
    const segments: SanitizedSegment[] = [];
    let count = 0;

    for (const part of parts) {
      if (!part) continue;
      if (/^\s+$/.test(part)) {
        segments.push({ type: 'text', value: part });
      } else {
        count += 1;
        segments.push({ type: 'redacted', value: '[REDACTED]' });
      }
    }

    return {
      segments,
      plainText: segments.map((s) => s.value).join(''),
      count,
    };
  }

  interface PatternRule {
    regex: RegExp;
    label: string;
  }

  const rules: PatternRule[] = [
    {
      regex: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
      label: '[REDACTED_EMAIL]',
    },
    {
      regex: /\b(?:\d{1,3}\.){3}\d{1,3}\b/g,
      label: '[REDACTED_IP]',
    },
    {
      regex: /\b(?:sk-proj-|whsec_|ghp_|Bearer\s+)[a-zA-Z0-9._-]{8,}\b/g,
      label: '[REDACTED_KEY]',
    },
  ];

  const customWords = customInput
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);

  for (const word of customWords) {
    rules.push({
      regex: new RegExp(escapeRegex(word), 'gi'),
      label: '[REDACTED_CUSTOM]',
    });
  }

  let segments: SanitizedSegment[] = [{ type: 'text', value: raw }];
  let count = 0;

  for (const rule of rules) {
    const nextSegments: SanitizedSegment[] = [];

    for (const seg of segments) {
      if (seg.type === 'redacted') {
        nextSegments.push(seg);
        continue;
      }

      const rx = new RegExp(rule.regex.source, rule.regex.flags);
      let lastIndex = 0;
      let match: RegExpExecArray | null = rx.exec(seg.value);

      while (match !== null) {
        if (match.index > lastIndex) {
          nextSegments.push({
            type: 'text',
            value: seg.value.slice(lastIndex, match.index),
          });
        }
        count += 1;
        nextSegments.push({
          type: 'redacted',
          value: rule.label,
        });
        lastIndex = match.index + match[0].length;
        if (match[0].length === 0) {
          rx.lastIndex += 1;
        }
        match = rx.exec(seg.value);
      }

      if (lastIndex < seg.value.length) {
        nextSegments.push({
          type: 'text',
          value: seg.value.slice(lastIndex),
        });
      }
    }

    segments = nextSegments;
  }

  return {
    segments,
    plainText: segments.map((s) => s.value).join(''),
    count,
  };
}

/**
 * Splits a single line of text into plain and hidden segments based on custom words.
 */
export function splitRedactedText(
  text: string,
  customWords: string[],
  hideAll: boolean
): Array<{ text: string; hidden: boolean }> {
  if (hideAll) {
    return [{ text, hidden: true }];
  }
  const activeWords = customWords
    .map((w) => w.trim())
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);

  if (activeWords.length === 0) {
    return [{ text, hidden: false }];
  }

  const pattern = new RegExp(`(${activeWords.map(escapeRegex).join('|')})`, 'gi');
  const parts = text.split(pattern);
  const lowerSet = new Set(activeWords.map((w) => w.toLowerCase()));

  return parts
    .filter((p) => p.length > 0)
    .map((part) => ({
      text: part,
      hidden: lowerSet.has(part.toLowerCase()),
    }));
}
