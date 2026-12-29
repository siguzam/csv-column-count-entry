import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import { join, basename, extname } from 'node:path';

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

await mkdir(outputDir, { recursive: true });

const entries = await readdir(inputDir, { withFileTypes: true });
for (const entry of entries) {
  if (!entry.isFile() || extname(entry.name) !== '.in') continue;
  const inputPath = join(inputDir, entry.name);
  const outputPath = join(outputDir, `${basename(entry.name, '.in')}.out`);
  const input = await readFile(inputPath, 'utf8');
  const lines = input === '' ? [] : input.split('\n');
  if (lines.at(-1) === '') lines.pop();
  const outputLines = lines.map((line) => {
    let inQuotes = false;
    let commas = 0;
    for (let index = 0; index < line.length; index += 1) {
      const character = line[index];
      if (character === '"') {
        if (inQuotes && line[index + 1] === '"') {
          index += 1;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (character === ',' && !inQuotes) {
        commas += 1;
      }
    }
    return String(commas + 1);
  });
  const output = outputLines.length === 0 ? '' : `${outputLines.join('\n')}\n`;
  await writeFile(outputPath, output, 'utf8');
}
