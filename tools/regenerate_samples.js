#!/usr/bin/env node
/**
 * samples/ altındaki Netscape çıktılarını kaynak markdown'dan yeniden üretir.
 * Amaç: bayat/bozuk örnek dosyaların bir daha sızmasını engellemek.
 *
 * Kullanım: node tools/regenerate_samples.js
 */
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const CLI = path.join(ROOT, 'tools', 'convert_to_bookmarks.py');

const RECIPES = [
    { input: 'samples/README.md', output: 'samples/bookmarks.html', title: 'Bookmarks', root: 'Free for Dev' },
    { input: 'samples/README.md', output: 'samples/bookmarks-latest.html', title: 'Bookmarks', root: 'Free for Dev' },
    { input: 'tests/test_from_web.md', output: 'samples/test_bookmarks_from_web.html', title: 'Test Bookmarks', root: 'Test Kategori' }
];

for (const recipe of RECIPES) {
    const args = [
        CLI,
        '-i', path.join(ROOT, recipe.input),
        '-o', path.join(ROOT, recipe.output),
        '-t', recipe.title,
        '-r', recipe.root
    ];
    execFileSync('python', args, { cwd: ROOT, stdio: 'pipe' });

    const html = fs.readFileSync(path.join(ROOT, recipe.output), 'utf8');
    const open = (html.match(/<DL><p>/g) || []).length;
    const close = (html.match(/<\/DL><p>/g) || []).length;
    if (open !== close) {
        console.error(`❌ ${recipe.output}: DL dengesi bozuk (${open}/${close})`);
        process.exit(1);
    }
    console.log(`  ✅ ${recipe.output} — ${open}/${close} DL, ${(html.match(/<DT><A /g) || []).length} link`);
}

console.log('\n🎉 Örnekler kaynaktan yeniden üretildi');
