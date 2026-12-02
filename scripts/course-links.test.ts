import { readFileSync, readdirSync } from 'node:fs';
import { expect, test } from 'vitest';

test('교재의 절 번호 링크가 목적지의 같은 번호 제목을 연다', () => {
  const directory = new URL('../docs/ccar-f-course/', import.meta.url);
  const chapters = readdirSync(directory).filter((name) => /^\d{2}-(ko|ja)\.md$/.test(name));
  const anchors = new Map<string, string>();
  const manuscripts = chapters.map((name) => {
    const text = readFileSync(new URL(name, directory), 'utf8');
    for (const [, anchor, section] of text.matchAll(
      /<a id="([\w-]+)"><\/a>\s*## (\d{2}\.\d{2}) /g,
    )) {
      anchors.set(`${name}#${anchor}`, section!);
    }
    return { name, text };
  });

  for (const { name, text } of manuscripts) {
    const links = text.matchAll(/\[(\d{2}\.\d{2})[^\]]*\]\(((?:\d{2}-(?:ko|ja)\.md)?)#([\w-]+)\)/g);
    for (const [link, section, file, anchor] of links) {
      expect(anchors.get(`${file || name}#${anchor}`), `${name}: ${link}`).toBe(section);
    }
  }
});
