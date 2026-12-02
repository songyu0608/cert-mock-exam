import { defineConfig, type Plugin } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';

// 목차에는 원고의 첫 제목만 넣고, 본문은 선택한 단원·언어를 열 때 로드한다.
function courseManuscripts(): Plugin {
  return {
    name: 'course-manuscripts',
    enforce: 'pre',
    async load(id) {
      const [file, query] = id.split('?');
      if (!file?.endsWith('.md') || !new URLSearchParams(query).has('course-manuscript')) return;
      this.addWatchFile(file);
      const raw = await readFile(file, 'utf8');
      const title = /^# ([^\r\n]+)/.exec(raw)?.[1];
      if (!title) this.error(`교재 원고에 첫 제목이 없습니다: ${file}`);
      const body = JSON.stringify(`./${basename(file)}?raw`);
      return `export default { title: ${JSON.stringify(title)}, load: () => import(${body}).then(m => m.default) };`;
    },
  };
}

// 파일의 실제 치수를 이미지가 로드되기 전에도 사용할 수 있도록 URL과 함께 내보낸다.
function courseFigures(): Plugin {
  return {
    name: 'course-figures',
    enforce: 'pre',
    async load(id) {
      const [file, query] = id.split('?');
      if (!file?.endsWith('.svg') || !new URLSearchParams(query).has('course-figure')) return;
      this.addWatchFile(file);
      const svg = await readFile(file, 'utf8');
      const size = /<svg\b[^>]*\bviewBox="0 0 (\d+) (\d+)"/.exec(svg);
      if (!size) this.error(`교재 삽화의 viewBox를 확인하세요: ${file}`);
      const asset = JSON.stringify(`./${basename(file)}?url&no-inline`);
      return `import src from ${asset}; export default { src, width: ${Number(size[1])}, height: ${Number(size[2])} };`;
    },
  };
}

// e2e 견본 시험의 가이드 HTML(?url 자산)은 코드에서 빠져도 파일은 내보내진다. 일반 빌드에서는 지운다.
function dropFixtureAssets(mode: string): Plugin {
  return {
    name: 'drop-fixture-assets',
    apply: 'build',
    generateBundle(_, bundle) {
      if (mode === 'e2e') return;
      for (const [file, out] of Object.entries(bundle)) {
        if (out.type !== 'asset') continue;
        const from = [...(out.originalFileNames ?? [])];
        if (from.some((f) => f.includes('tests/fixtures/'))) delete bundle[file];
      }
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), courseManuscripts(), courseFigures(), dropFixtureAssets(mode)],
  // react-dom, 마크다운, zod(형식 검사)를 합친 기본 번들이 500kB를 조금 넘는다(gzip 약 160kB).
  build: {
    chunkSizeWarningLimit: 600,
    // 이론 노트(.md)는 작은 파일도 data: URL로 코드에 넣지 않고 따로 내보낸다.
    assetsInlineLimit: (file: string) => (file.endsWith('.md') ? false : undefined),
  },
  test: {
    include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
  },
}));
