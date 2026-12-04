// Çıktı doğrulama betiği
const fs = require('fs');
const path = require('path');

console.log('🔍 Çıktı doğrulama testi başlatılıyor...');

const SAMPLES_DIR = path.join(__dirname, '..', 'samples');

// Test dosyalarını kontrol et
const testFiles = [
    'test_bookmarks_from_web.html',
    'bookmarks.html',
    'test_bookmarks.html',
    'test_bookmarks2.html'
].map(file => path.join(SAMPLES_DIR, file));

let validationResults = {
    totalFiles: 0,
    validFiles: 0,
    invalidFiles: 0,
    errors: [],
    warnings: []
};

function validateBookmarksFile(filePath) {
    console.log(`\n📁 Dosya kontrol ediliyor: ${filePath}`);
    
    try {
        if (!fs.existsSync(filePath)) {
            validationResults.errors.push(`Dosya bulunamadı: ${filePath}`);
            validationResults.invalidFiles++;
            return false;
        }
        
        validationResults.totalFiles++;
        
        const content = fs.readFileSync(filePath, 'utf8');
        const fileSize = content.length;
        
        console.log(`📊 Dosya boyutu: ${fileSize} bayt`);
        
        // Temel format doğrulamaları
        const validations = [
            {
                name: 'DOCTYPE kontrolü',
                test: () => content.includes('<!DOCTYPE NETSCAPE-Bookmark-file-1>'),
                error: 'DOCTYPE etiketi eksik'
            },
            {
                name: 'META etiketi kontrolü',
                test: () => content.includes('<META HTTP-EQUIV="Content-Type"'),
                error: 'META etiketi eksik'
            },
            {
                name: 'TITLE etiketi kontrolü',
                test: () => content.includes('<TITLE>') && content.includes('</TITLE>'),
                error: 'TITLE etiketi eksik'
            },
            {
                name: 'H1 etiketi kontrolü',
                test: () => content.includes('<H1>') && content.includes('</H1>'),
                error: 'H1 etiketi eksik'
            },
            {
                name: 'DL etiketi kontrolü',
                test: () => content.includes('<DL><p>'),
                error: 'DL etiketi eksik'
            }
        ];
        
        let isValid = true;
        let linkCount = 0;
        let categoryCount = 0;
        
        // Her bir doğrulama testini çalıştır
        for (const validation of validations) {
            if (!validation.test()) {
                validationResults.errors.push(`${filePath}: ${validation.error}`);
                isValid = false;
            }
        }
        
        // Link sayısını kontrol et
        const linkMatches = content.match(/<DT><A HREF="[^"]*"/g);
        linkCount = linkMatches ? linkMatches.length : 0;
        console.log(`🔗 Bulunan link sayısı: ${linkCount}`);
        
        // Kategori sayısını kontrol et
        const categoryMatches = content.match(/<DT><H3[^>]*>/g);
        categoryCount = categoryMatches ? categoryMatches.length : 0;
        console.log(`📂 Bulunan kategori sayısı: ${categoryCount}`);
        
        // İçerik uzunluğu kontrolü
        if (fileSize < 100) {
            validationResults.warnings.push(`${filePath}: Dosya çok küçük (${fileSize} bayt)`);
        }
        
        if (linkCount === 0) {
            validationResults.warnings.push(`${filePath}: Hiç link bulunamadı`);
        }
        
        if (categoryCount === 0) {
            validationResults.warnings.push(`${filePath}: Hiç kategori bulunamadı`);
        }

        if (!content.includes('This is an automatically generated file.')) {
            validationResults.warnings.push(`${filePath}: Üretilen dosya (DTD yorumu) işareti yok`);
        }
        
        // HTML yapısını kontrol et - DL aç/kapa dengesi (yuvalamalı kategoriler)
        const dlOpen = (content.match(/<DL><p>/g) || []).length;
        const dlClose = (content.match(/<\/DL><p>/g) || []).length;

        if (dlOpen !== dlClose) {
            validationResults.errors.push(`${filePath}: DL dengesi bozuk (${dlOpen} açık / ${dlClose} kapanış)`);
            isValid = false;
        }
        console.log(`🧱 DL dengesi: ${dlOpen}/${dlClose}`);

        // Netscape formatı saniye cinsinden Unix timestamp bekler (milisaniye değil)
        if (/ADD_DATE="\d{13,}"/.test(content)) {
            validationResults.errors.push(`${filePath}: ADD_DATE milisaniye cinsinden (Netscape saniye bekler)`);
            isValid = false;
        }
        
        // Netscape formatını kontrol et
        if (!content.includes('ADD_DATE=')) {
            validationResults.warnings.push(`${filePath}: ADD_DATE özniteliği bulunamadı`);
        }
        
        if (!content.includes('LAST_MODIFIED=')) {
            validationResults.warnings.push(`${filePath}: LAST_MODIFIED özniteliği bulunamadı`);
        }
        
        if (isValid) {
            validationResults.validFiles++;
            console.log(`✅ ${filePath}: Geçerli`);
        } else {
            validationResults.invalidFiles++;
            console.log(`❌ ${filePath}: Geçersiz`);
        }
        
        return isValid;
        
    } catch (error) {
        validationResults.errors.push(`${filePath}: ${error.message}`);
        validationResults.invalidFiles++;
        console.log(`❌ ${filePath}: Hata - ${error.message}`);
        return false;
    }
}

// Tüm test dosyalarını doğrula
testFiles.forEach(file => {
    validateBookmarksFile(file);
});

// Regresyon: converter.js çıktısı da aynı kapıdan geçmeli (örnekler yalnız Python'u kanıtlıyordu)
const jsSamplePath = path.join(SAMPLES_DIR, '..', 'tests', 'test_readme.md');
if (fs.existsSync(jsSamplePath)) {
    const converter = require('../converter.js');
    const jsHtml = converter.processReadmeToBookmarks(
        fs.readFileSync(jsSamplePath, 'utf8'), 'JS Gate', 'Root'
    );
    const jsTmp = path.join(require('os').tmpdir(), `mbc-js-gate-${process.pid}.html`);
    fs.writeFileSync(jsTmp, jsHtml, 'utf8');
    try {
        validateBookmarksFile(jsTmp);
    } finally {
        fs.rmSync(jsTmp, { force: true });
    }
}

// Sonuçları raporla
console.log('\n📊 DOĞRULAMA SONUÇLARI');
console.log('='.repeat(50));
console.log(`Toplam dosya sayısı: ${validationResults.totalFiles}`);
console.log(`Geçerli dosya sayısı: ${validationResults.validFiles}`);
console.log(`Geçersiz dosya sayısı: ${validationResults.invalidFiles}`);
console.log(`Hata sayısı: ${validationResults.errors.length}`);
console.log(`Uyarı sayısı: ${validationResults.warnings.length}`);

if (validationResults.errors.length > 0) {
    console.log('\n❌ HATALAR:');
    validationResults.errors.forEach(error => console.log(`  - ${error}`));
}

if (validationResults.warnings.length > 0) {
    console.log('\n⚠️  UYARILAR:');
    validationResults.warnings.forEach(warning => console.log(`  - ${warning}`));
}

// Genel değerlendirme
if (validationResults.invalidFiles === 0 && validationResults.errors.length === 0) {
    console.log('\n🎉 Tüm dosyalar başarıyla doğrulandı!');
    process.exit(0);
} else if (validationResults.validFiles > 0) {
    console.log('\n⚠️  Bazı dosyalar geçerli, bazıları geçersiz');
    process.exit(1);
} else {
    console.log('\n❌ Tüm dosyalar geçersiz');
    process.exit(2);
}