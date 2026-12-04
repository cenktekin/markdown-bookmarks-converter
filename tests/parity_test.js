#!/usr/bin/env node
/**
 * Python CLI ile converter.js arasındaki pariteyi doğrular.
 * Regresyon: h4–h6 başlıklar, kod bloğu içindeki başlıklar, UTF-8 BOM.
 */
const assert = require('node:assert');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const converter = require('../converter.js');

const CLI = path.join(__dirname, '..', 'tools', 'convert_to_bookmarks.py');
const FENCE = '`'.repeat(3);

const FIXTURES = [
    {
        name: 'deep-headings',
        content: ['# L1', '- [a](https://a.example)', '## L2', '- [b](https://b.example)',
            '### L3', '- [c](https://c.example)', '#### L4', '- [d](https://d.example)',
            '##### L5', '- [e](https://e.example)', '###### L6', '- [f](https://f.example)',
            '## L2b', '- [g](https://g.example)', '# L1b', '- [h](https://h.example)', ''].join('\n'),
        headings: ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L2b', 'L1b']
    },
    {
        name: 'code-fence',
        content: ['# Real', '- [a](https://a.example)', FENCE, '## InsideCode',
            '- [fake](https://fake.example)', FENCE, '## Real2', '- [b](https://b.example)', ''].join('\n'),
        headings: ['Real', 'Real2']
    },
    {
        name: 'utf8-bom',
        content: '\ufeff' + ['# Real', '- [a](https://a.example)', '## R2', '- [b](https://b.example)', ''].join('\n'),
        headings: ['Real', 'R2']
    }
];

function headingsOf(html) {
    return [...html.matchAll(/<H3[^>]*>([^<]*)<\/H3>/g)]
        .map(m => m[1])
        .filter(h => h && !h.startsWith('Free for Dev'));
}

function linkCount(html) {
    return (html.match(/<DT><A /g) || []).length;
}

function assertBalanced(html, label) {
    const open = (html.match(/<DL><p>/g) || []).length;
    const close = (html.match(/<\/DL><p>/g) || []).length;
    assert.strictEqual(open, close, `${label}: DL dengesi bozuk (${open}/${close})`);
}

function resolvePython() {
    for (const candidate of ['python', 'python3']) {
        try {
            execFileSync(candidate, ['--version'], { stdio: 'pipe' });
            return candidate;
        } catch {
            // sonraki adaya geç
        }
    }
    return null;
}

const PYTHON = resolvePython();
if (!PYTHON) {
    console.log('⚠️  python bulunamadı — parite testi atlandı (Python CLI opsiyoneldir)');
    process.exit(0);
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mbc-parity-'));

try {
    for (const fixture of FIXTURES) {
        const input = path.join(tmpDir, `${fixture.name}.md`);
        const output = path.join(tmpDir, `${fixture.name}.html`);
        fs.writeFileSync(input, fixture.content, 'utf8');

        execFileSync(PYTHON, [CLI, '-i', input, '-o', output], { stdio: 'pipe' });
        const pyHtml = fs.readFileSync(output, 'utf8');
        const jsHtml = converter.processReadmeToBookmarks(fixture.content, 'Parity', 'Free for Dev');

        const pyHeadings = headingsOf(pyHtml);
        const jsHeadings = headingsOf(jsHtml);

        assert.deepStrictEqual(pyHeadings, fixture.headings,
            `${fixture.name}: Python başlıkları beklenenden farklı → ${pyHeadings.join(',')}`);
        assert.deepStrictEqual(jsHeadings, fixture.headings,
            `${fixture.name}: JS başlıkları beklenenden farklı → ${jsHeadings.join(',')}`);
        assert.strictEqual(linkCount(pyHtml), linkCount(jsHtml),
            `${fixture.name}: link sayısı farklı (PY ${linkCount(pyHtml)} / JS ${linkCount(jsHtml)})`);
        assertBalanced(pyHtml, `Python/${fixture.name}`);
        assertBalanced(jsHtml, `JS/${fixture.name}`);

        console.log(`  ✅ ${fixture.name}: ${pyHeadings.length} başlık, ${linkCount(pyHtml)} link — parite tamam`);
    }
} finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
}

console.log('\n🎉 Python ↔ JS parite testleri başarılı');
