const {
  testChinese,
  Pinyin,
  Traditionalized,
  Simplized,
  translateText,
  checkList,
  getDomain,
  shouldTranslatePage,
  FTPYStr,
  JTPYStr
} = require('../gb2312-big5/js/convert.js');
const { C2M_keys, M2C_keys } = require('../gb2312-big5/js/dialect.js');

describe('testChinese', () => {
  it('detects CJK characters', () => {
    expect(testChinese('简', 0)).toBe(true);
    expect(testChinese('繁', 0)).toBe(true);
  });

  it('returns false for ASCII characters', () => {
    expect(testChinese('A', 0)).toBe(false);
    expect(testChinese('1', 0)).toBe(false);
    expect(testChinese(' ', 0)).toBe(false);
  });
});

describe('Traditionalized / Simplized', () => {
  it('converts simplified to traditional', () => {
    expect(Traditionalized('简体中文')).toBe('簡體中文');
  });

  it('converts traditional to simplified', () => {
    expect(Simplized('簡體中文')).toBe('简体中文');
  });

  it('keeps 著 in simplified phrases that use 著', () => {
    expect(Simplized('最著名的著作')).toBe('最著名的著作');
    expect(Simplized('著稱的著書與著作權')).toBe('著称的著书与著作权');
    expect(Simplized('顯著成果與世界名著')).toBe('显著成果与世界名著');
    expect(Simplized('專著、編著、譯著和合著')).toBe('专著、编著、译著和合著');
  });

  it('keeps 著 in the same phrases when the text is already simplified', () => {
    expect(Simplized('显著的专著')).toBe('显著的专著');
  });

  it('still converts standalone 著 to 着', () => {
    expect(Simplized('看著')).toBe('看着');
  });

  it('leaves non-Chinese text untouched', () => {
    expect(Traditionalized('Hello 123!')).toBe('Hello 123!');
    expect(Simplized('Hello 123!')).toBe('Hello 123!');
  });

  it('round-trips simplified -> traditional -> simplified', () => {
    const original = '语言转换测试';
    expect(Simplized(Traditionalized(original))).toBe(original);
  });
});

describe('Pinyin', () => {
  it('produces toned pinyin for a Chinese character', () => {
    expect(Pinyin('中')).toBe('Zhōng');
  });

  it('keeps non-Chinese characters in place', () => {
    expect(Pinyin('A')).toBe('A');
  });

  it('keeps CJK characters that are absent from the pinyin table', () => {
    // U+3400 (㐀) is a valid CJK ideograph with no entry in the lookup table.
    expect(Pinyin('㐀')).toBe('㐀');
  });

  it('joins pinyin for consecutive characters with a space', () => {
    expect(Pinyin('中文')).toBe('Zhōng Wén');
  });

  it('puts one tone mark on a syllable, and none on a neutral tone', () => {
    expect(Pinyin('你好吗')).toBe('Nǐ Hǎo Ma');
    expect(Pinyin('水果有六块')).toBe('Shuǐ Guǒ Yǒu Liù Kuài');
    expect(Pinyin('爱绿女儿')).toBe('Ài Lǜ Nǚ Ér');
    expect(Pinyin('不同的消息')).toBe('Bù Tóng De Xiāo Xī');
  });

  it('uses the usual reading of simplified and traditional characters', () => {
    expect(Pinyin('汉语的')).toBe('Hàn Yǔ De');
    expect(Pinyin('漢語的')).toBe('Hàn Yǔ De');
    // U+7D2C (紬) is in the table, but its simplified form is not.
    expect(Pinyin('紬')).toBe('Chōu');
  });

  it('keeps Latin text and punctuation adjacent to converted characters', () => {
    expect(Pinyin('Hi中!')).toBe('HiZhōng !');
  });

  it('returns an empty string for an empty input', () => {
    expect(Pinyin('')).toBe('');
  });
});

describe('translateText', () => {
  it('returns an empty string for empty or null input', () => {
    expect(translateText('', 1, 0)).toBe('');
    expect(translateText(null, 1, 0)).toBe('');
  });

  it('returns the text unchanged when target encoding is 0', () => {
    expect(translateText('简体', 0, 0)).toBe('简体');
  });

  it('converts to simplified (encoding 1)', () => {
    expect(translateText('簡體', 1, 0)).toBe('简体');
  });

  it('keeps 著名 when converting to simplified', () => {
    expect(translateText('最著名的人', 1, 0)).toBe('最著名的人');
  });

  it('converts to traditional (encoding 2)', () => {
    expect(translateText('简体', 2, 0)).toBe('簡體');
  });

  it('converts to pinyin (encoding 3)', () => {
    expect(translateText('中', 3, 0)).toBe('Zhōng');
  });

  it('applies the Cantonese -> Mandarin dialect mapping', () => {
    expect(translateText('係', 0, 1)).toBe('是');
  });

  it('applies the Mandarin -> Cantonese dialect mapping', () => {
    expect(translateText('他', 0, 2)).toBe('佢');
  });

  it('leaves dialect words alone when a page is converted again', () => {
    for (const [dialect, words] of [
      [1, C2M_keys],
      [2, M2C_keys]
    ]) {
      for (const word of words) {
        const converted = translateText(word, 0, dialect);
        expect(translateText(converted, 0, dialect)).toBe(converted);
      }
    }
  });

  it('ignores an unknown dialect value', () => {
    expect(translateText('係', 0, 9)).toBe('係');
  });

  it('combines dialect conversion with target encoding', () => {
    // Cantonese -> Mandarin, then Mandarin simplified stays simplified.
    expect(translateText('係', 1, 1)).toBe('是');
  });
});

describe('conversion table integrity', () => {
  it('exposes simplified and traditional tables of equal length', () => {
    expect(JTPYStr().length).toBe(FTPYStr().length);
  });

  it('maps each simplified character to a distinct traditional counterpart', () => {
    const simplified = JTPYStr();
    const traditional = FTPYStr();
    // Round-trip the first characters to guard against table drift.
    for (let i = 0; i < 50; i += 1) {
      expect(Traditionalized(simplified.charAt(i))).toBe(traditional.charAt(i));
    }
  });
});

describe('checkList (blacklist matching)', () => {
  it('returns false for empty, null, undefined or non-string input', () => {
    expect(checkList('https://example.com', '')).toBe(false);
    expect(checkList('https://example.com', null)).toBe(false);
    expect(checkList('https://example.com', undefined)).toBe(false);
    expect(checkList('https://example.com', 123)).toBe(false);
  });

  it('returns false when only blank lines are provided', () => {
    expect(checkList('https://example.com', '\n\n   \n')).toBe(false);
  });

  it('matches by plain substring', () => {
    expect(checkList('https://www.google.com/search', 'google.com')).toBe(true);
  });

  it('matches domain substrings case-insensitively', () => {
    expect(checkList('https://News.Example.COM/article', 'example.com')).toBe(true);
  });

  it('matches domain regular expressions', () => {
    expect(checkList('https://docs.example.edu/page', '(^|\\.)example\\.edu$')).toBe(true);
  });

  it('matches by regular expression', () => {
    expect(checkList('https://mail.example.org', '^https://mail\\.')).toBe(true);
  });

  it('does not match unrelated URLs', () => {
    expect(checkList('https://example.com', 'github.com\nstackoverflow.com')).toBe(false);
  });

  it('handles invalid regular expressions without throwing', () => {
    expect(() => checkList('https://example.com', '(')).not.toThrow();
    expect(checkList('https://example.com', '(')).toBe(false);
    // Falls back to a substring match when the pattern is not a valid RegExp.
    expect(checkList('https://example.com/path(', '(')).toBe(true);
  });
});

describe('domain whitelist / blacklist gating', () => {
  it('extracts hostnames from valid URLs', () => {
    expect(getDomain('https://sub.example.com/path')).toBe('sub.example.com');
  });

  it('falls back to the original value when URL parsing fails', () => {
    expect(getDomain('example.com')).toBe('example.com');
  });

  it('allows all domains when whitelist and blacklist are empty', () => {
    expect(shouldTranslatePage('https://example.com', '', '')).toBe(true);
  });

  it('allows matching whitelist domains', () => {
    expect(shouldTranslatePage('https://docs.example.com/path', 'example.com', '')).toBe(true);
  });

  it('allows matching whitelist regex domains', () => {
    expect(shouldTranslatePage('https://news.example.org', '^news\\.example\\.org$', '')).toBe(
      true
    );
  });

  it('blocks domains outside a non-empty whitelist', () => {
    expect(shouldTranslatePage('https://blocked.example.com', 'allowed.example.com', '')).toBe(
      false
    );
  });

  it('lets blacklist override whitelist', () => {
    expect(
      shouldTranslatePage('https://docs.example.com', 'example.com', 'docs\\.example\\.com')
    ).toBe(false);
  });
});
