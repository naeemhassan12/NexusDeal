const fs = require('fs');
const content = fs.readFileSync('e:/MyProjects/olx-store/products.js', 'utf8');

// Mock window object for the script
const window = {};
let products;

// Execute the file content in a sandbox or just eval it since it's a simple list
try {
    eval(content);
    // After eval, 'products' and 'window.nexusProducts' should be defined
    const list = products || window.nexusProducts;

    if (!list) {
        console.error('FAILED: products array not found');
        process.exit(1);
    }

    console.log(`Checking ${list.length} products...`);

    let missingImages = 0;
    let brokenUrls = 0;

    list.forEach(p => {
        if (!p.image) {
            console.error(`Product ID ${p.id} (${p.title}) is missing the 'image' property`);
            missingImages++;
        } else if (!p.image.startsWith('http')) {
            console.error(`Product ID ${p.id} (${p.title}) has a non-URL image: ${p.image}`);
            brokenUrls++;
        }
    });

    if (missingImages > 0 || brokenUrls > 0) {
        console.error(`SUMMARY: ${missingImages} missing, ${brokenUrls} broken`);
    } else {
        console.log('SUCCESS: All products have valid image URLs');
    }
} catch (e) {
    console.error('EVAL ERROR: ', e.message);
    process.exit(1);
}
