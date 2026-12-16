// Копирует three.js и шрифты из node_modules в папку www, чтобы игра работала без интернета.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const www = path.join(root, 'www');
const nm = path.join(root, 'node_modules');

function copy(src, dst) {
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
}

// three.js
const three = path.join(nm, 'three', 'build', 'three.min.js');
if (!fs.existsSync(three)) {
  throw new Error('Не найден three/build/three.min.js. Сначала выполните: npm install');
}
copy(three, path.join(www, 'vendor', 'three.min.js'));
console.log('three.min.js скопирован');

// Шрифты
const RANGES = {
  cyrillic: 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116',
  latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
};
const FAMILIES = [
  { pkg: 'fira-sans-extra-condensed', css: 'Fira Sans Extra Condensed', weights: [500, 600, 700] },
  { pkg: 'fira-sans', css: 'Fira Sans', weights: [400, 500, 600] }
];

let css = '';
let count = 0;
for (const fam of FAMILIES) {
  for (const weight of fam.weights) {
    for (const subset of Object.keys(RANGES)) {
      const file = `${fam.pkg}-${subset}-${weight}-normal.woff2`;
      const src = path.join(nm, '@fontsource', fam.pkg, 'files', file);
      if (!fs.existsSync(src)) {
        console.warn('Нет файла шрифта: ' + file);
        continue;
      }
      copy(src, path.join(www, 'fonts', file));
      css += `@font-face{font-family:'${fam.css}';font-style:normal;font-weight:${weight};font-display:swap;` +
             `src:url(fonts/${file}) format('woff2');unicode-range:${RANGES[subset]}}\n`;
      count++;
    }
  }
}
fs.writeFileSync(path.join(www, 'fonts.css'), css);
console.log('Шрифтов подключено: ' + count);
