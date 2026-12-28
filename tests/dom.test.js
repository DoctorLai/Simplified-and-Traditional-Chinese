/**
 * @jest-environment jsdom
 */
const { translateBody } = require('../gb2312-big5/js/convert.js');

describe('translateBody', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('does nothing when both encoding and dialect are 0', () => {
    document.body.innerHTML = '<p>简体</p>';
    translateBody(document.body, 0, 0);
    expect(document.body.textContent).toBe('简体');
  });

  it('does not touch the page before a setting has been chosen', () => {
    document.body.innerHTML = '<p>简体</p>';
    const observer = new MutationObserver(() => {});
    observer.observe(document.body, { characterData: true, subtree: true });
    translateBody(document.body, undefined, undefined);
    translateBody(document.body, 0, undefined);
    expect(observer.takeRecords()).toHaveLength(0);
  });

  it('converts nested text nodes to traditional', () => {
    document.body.innerHTML = '<div><span>简体中文</span></div>';
    translateBody(document.body, 2, 0);
    expect(document.body.textContent).toBe('簡體中文');
  });

  it('converts nested text nodes to simplified', () => {
    document.body.innerHTML = '<div>簡體中文</div>';
    translateBody(document.body, 1, 0);
    expect(document.body.textContent).toBe('简体中文');
  });

  it('keeps 著名 when simplifying page text', () => {
    document.body.innerHTML = '<div>最著名的人</div>';
    translateBody(document.body, 1, 0);
    expect(document.body.textContent).toBe('最著名的人');
  });

  it('keeps the spaces between elements when converting to pinyin', () => {
    document.body.innerHTML = '<p>Some <b>bold</b> <i>text</i> 中文</p>';
    translateBody(document.body, 3, 0);
    expect(document.body.textContent).toBe('Some bold text Zhōng Wén');
  });

  it('translates the alt attribute of elements', () => {
    document.body.innerHTML = '<img alt="简体">';
    translateBody(document.body, 2, 0);
    expect(document.querySelector('img').getAttribute('alt')).toBe('簡體');
  });

  it('translates the title attribute of elements', () => {
    document.body.innerHTML = '<span title="简体">x</span>';
    translateBody(document.body, 2, 0);
    expect(document.querySelector('span').title).toBe('簡體');
  });

  it('translates the value of non-text input buttons', () => {
    document.body.innerHTML = '<input type="button" value="简体">';
    translateBody(document.body, 2, 0);
    expect(document.querySelector('input').value).toBe('簡體');
  });

  it.each(['text', 'search', 'password', 'radio', 'checkbox'])(
    'leaves the value of %s inputs untouched',
    (type) => {
      document.body.innerHTML = `<input type="${type}" value="简体">`;
      translateBody(document.body, 2, 0);
      expect(document.querySelector('input').value).toBe('简体');
    }
  );

  it('leaves scripts, styles and editable text untouched', () => {
    const html = '<script type="text/plain">简体</script><style>/* 简体 */</style><div>简体</div>';
    document.body.innerHTML = html;
    // jsdom does not implement isContentEditable.
    Object.defineProperty(document.querySelector('div'), 'isContentEditable', { value: true });
    translateBody(document.body, 2, 0);
    expect(document.body.innerHTML).toBe(html);
  });

  it('converts the rest of the page after a form with a field named title', () => {
    document.body.innerHTML = '<form><input name="title"></form><p>简体</p>';
    // In browsers, form.title is then the field. jsdom does not implement that.
    const form = document.querySelector('form');
    Object.defineProperty(form, 'title', { value: form.elements.title });
    translateBody(document.body, 3, 0);
    expect(document.querySelector('p').textContent).toBe('Jiǎn Tǐ');
  });

  it('falls back to document.body when no node is supplied', () => {
    document.body.innerHTML = '<p>简体中文</p>';
    translateBody(undefined, 2, 0);
    expect(document.body.textContent).toBe('簡體中文');
  });

  it('leaves the contents of a textarea untouched', () => {
    document.body.innerHTML = '<textarea>简体</textarea>';
    translateBody(document.body, 2, 0);
    expect(document.querySelector('textarea').textContent).toBe('简体');
  });
});
