import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const dir = 'public';

for (const file of fs.readdirSync(dir)) {
  if (!/\.jpe?g$/i.test(file)) continue;

  const input = path.join(dir, file);
  const output = path.join(dir, file.replace(/\.jpe?g$/i, '.webp'));

  await sharp(input)
    .rotate() // respects phone camera orientation
    .webp({ quality: 80 })
    .toFile(output);

  const before = fs.statSync(input).size;
  const after = fs.statSync(output).size;
  console.log(`${file} -> ${path.basename(output)}  (${(before / 1024).toFixed(0)} KB -> ${(after / 1024).toFixed(0)} KB)`);
}