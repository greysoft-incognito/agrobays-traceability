import { writeFile } from 'node:fs/promises';
import openapiTS, { astToString } from 'openapi-typescript';

const source =
  process.env.OPENAPI_SPEC ??
  'https://raw.githubusercontent.com/greysoft-incognito/agrobays-traceability-api/main/docs/openapi.json';
const target = new URL('../src/generated/openapi.ts', import.meta.url);

const spec = source.startsWith('http')
  ? new URL(source)
  : new URL(source, `file://${process.cwd()}/`);
const ast = await openapiTS(spec);

// The spec can carry schema quirks (such as self-referencing collections) that tsc rejects, so the file is not type-checked itself.
const header = [
  '/**',
  ' * Generated from the Agrobays API OpenAPI spec by `pnpm generate`. Do not edit by hand.',
  ` * Source: ${source}`,
  ' */',
  '// @ts-nocheck',
  '',
].join('\n');

await writeFile(target, header + astToString(ast));

console.log(`Wrote ${target.pathname}`);
