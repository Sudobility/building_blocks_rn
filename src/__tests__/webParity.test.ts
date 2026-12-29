/**
 * @fileoverview Parity with the web package's data, and the styling rules
 * the components follow (the web's classes, the theme's colours).
 *
 * The web checks read `@sudobility/building_blocks`' source from the sibling
 * checkout (`../building_blocks`). Where it is not there — CI, a lone clone —
 * they are skipped rather than failed.
 */
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_LANGUAGES,
  RTL_LANGUAGES,
  isRTL,
} from '../constants/languages';

const srcDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const webSrcDir = resolve(srcDir, '../../building_blocks/src');
const hasWeb = existsSync(join(webSrcDir, 'constants/languages.ts'));

describe('languages', () => {
  it('lists the 15 default languages and no RTL language', () => {
    expect(DEFAULT_LANGUAGES.map(language => language.code)).toEqual([
      'en',
      'de',
      'es',
      'fr',
      'it',
      'ja',
      'ko',
      'pt',
      'ru',
      'sv',
      'th',
      'uk',
      'vi',
      'zh',
      'zh-hant',
    ]);
    expect(RTL_LANGUAGES).toEqual([]);
    expect(isRTL('en')).toBe(false);
  });

  it.skipIf(!hasWeb)("is the web package's list, entry for entry", () => {
    const web = readFileSync(join(webSrcDir, 'constants/languages.ts'), 'utf8');
    const entries = [
      ...web.matchAll(
        /\{\s*code:\s*'([^']+)',\s*name:\s*'([^']+)',\s*flag:\s*'([^']+)'\s*\}/g
      ),
    ].map(([, code, name, flag]) => ({ code, name, flag }));
    expect(entries.length).toBeGreaterThan(0);
    expect(DEFAULT_LANGUAGES).toEqual(entries);
    expect(web).toMatch(/RTL_LANGUAGES: string\[\] = \[\]/);
  });
});

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap(entry => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      return entry === '__tests__' ? [] : sourceFiles(path);
    }
    return /\.tsx$/.test(entry) && !/\.test\.tsx$/.test(entry) ? [path] : [];
  });
}

const componentFiles = sourceFiles(join(srcDir, 'components'));

describe('styling: components take className, as on the web', () => {
  /*
    Metro reads this package's source, so NativeWind styles its JSX and the
    components carry the web's Tailwind classes. Colours come only from the
    theme's semantic classes, which resolve against the host's variables (its
    palette and its dark mode) — never from a computed style or a palette.
  */
  it('finds the components', () => {
    expect(componentFiles.length).toBeGreaterThan(10);
  });

  it('no component styles with createThemedStyles', () => {
    const offenders = componentFiles.filter(file =>
      /\bcreateThemedStyles\b/.test(readFileSync(file, 'utf8'))
    );
    expect(offenders).toEqual([]);
  });

  it('no component uses a literal palette colour class', () => {
    const palette =
      /\b(?:text|bg|border)-(?:gray|slate|zinc|neutral|blue|red|green|yellow|white|black)-?/;
    const offenders = componentFiles.flatMap(file =>
      readFileSync(file, 'utf8')
        .split('\n')
        .map((line, index) => ({ line, index }))
        .filter(({ line }) => palette.test(line))
        .map(({ line, index }) => `${file}:${index + 1}: ${line.trim()}`)
    );
    expect(offenders).toEqual([]);
  });
});
