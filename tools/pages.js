// ქმნის გვერდებს Google-ისთვის: www/kerdzi/ID/, სია www/kerdzi/ და www/sitemap.xml.
// data.js-ის შეცვლის მერე გაუშვი: node tools/pages.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const W = path.join(__dirname, '../www/'), SITE = 'https://saulkaikaci.github.io/ra-movamzado/';
const { DISHES, INGS, KINDS, CREDITS } = vm.runInNewContext(['data.js', 'credits.js'].map(f => fs.readFileSync(W + f, 'utf8')).join('\n') + '\n;({ DISHES, INGS, KINDS, CREDITS })');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ING = Object.fromEntries(INGS.map(i => [i[0], i[1]])), KIND = Object.fromEntries(KINDS), LEVEL = ['', 'მარტივი', 'საშუალო', 'რთული'];
const num = n => { const w = Math.floor(n), f = { 0.25: '¼', 0.5: '½', 0.75: '¾' }[n - w]; return f ? (w || '') + f : String(n); };
const amt = x => `${num(x[1])} ${x[2]}`;
const head = (title, desc, url, img, up, extra = '') => `<!DOCTYPE html>
<html lang="ka">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'; upgrade-insecure-requests">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#101113">
<meta name="referrer" content="strict-origin-when-cross-origin">
<link rel="canonical" href="${url}">
<meta property="og:type" content="${extra ? 'article' : 'website'}">
<meta property="og:site_name" content="რა მოვამზადო">
<meta property="og:locale" content="ka_GE">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1080">
<meta property="og:image:height" content="567">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${up}icons/icon-192.png">
<link rel="apple-touch-icon" href="${up}icons/icon-192.png">
<link rel="stylesheet" href="${up}app.css">
<style>body{padding:0 0 60px}.pg .cta{position:static;width:auto;padding:0;margin:22px 0 0;pointer-events:auto}.pg .cta .btn{max-width:none}@media(min-width:900px){.shot .txt{padding-bottom:0}}.grid .photo{animation:none}</style>
${extra}</head>
<body class="pg">
`;
const card = (d, up) => `<a class="photo" href="${up}kerdzi/${d.id}/"><img src="${up}photo/${d.id}-s.webp" alt="${esc(d.n)}" loading="lazy" width="480" height="600"><span class="in"><span class="big">${d.n}</span><span class="met">${d.t} წთ, ${LEVEL[d.d]}</span></span></a>`;
const put = (f, s) => { fs.mkdirSync(path.dirname(W + f), { recursive: true }); fs.writeFileSync(W + f, s); };

fs.rmSync(W + 'kerdzi', { recursive: true, force: true });
for (const d of DISHES) {
  const url = `${SITE}kerdzi/${d.id}/`, img = `${SITE}og/${d.id}.jpg`, all = [...d.i, ...d.o], cr = CREDITS.find(c => c[0] === d.id);
  const near = DISHES.filter(x => x !== d).map(x => [x, x.k.filter(k => d.k.includes(k)).length * 2 + x.i.filter(i => d.i.some(j => j[0] === i[0])).length]).sort((a, b) => b[1] - a[1]).slice(0, 6).map(x => x[0]);
  const ld = { '@context': 'https://schema.org', '@type': 'Recipe', name: d.n, description: d.b, image: [img, `${SITE}photo/${d.id}.webp`], url, inLanguage: 'ka', author: { '@type': 'Organization', name: 'რა მოვამზადო', url: SITE }, totalTime: `PT${d.t}M`, recipeYield: `${d.p} პორცია`, recipeCategory: d.k.filter(k => k !== 'geo').map(k => KIND[k]).join(', ') || undefined, recipeCuisine: d.k.includes('geo') ? 'ქართული' : undefined, recipeIngredient: all.map(x => `${amt(x)} ${ING[x[0]]}`), recipeInstructions: d.s.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, text: s })) };
  put(`kerdzi/${d.id}/index.html`, head(`${d.n}: რეცეპტი, ინგრედიენტები და ვიდეო`, `${d.b} ${d.t} წუთი, ${d.p} პორცია. საჭიროა: ${d.i.map(x => ING[x[0]]).join(', ')}.`, url, img, '../../', `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>\n`) + `<main class="split"><header class="shot"><img class="ph" src="../../photo/${d.id}.webp" alt="${esc(d.n)}"><div class="txt"><h1>${d.n}</h1><p>${d.b}</p></div></header>
<div class="sheet"><div class="pad"><div class="facts"><div><strong>${d.t} წთ</strong>დრო</div><div><strong>${LEVEL[d.d]}</strong>სირთულე</div><div><strong>${d.p}</strong>პორცია</div></div>
<div class="cta"><a class="btn" href="../../#dish-${d.id}">გახსენი აპში ვიდეოთი</a></div>
<h2>ინგრედიენტები</h2><ul class="need">${all.map((x, i) => `<li><img src="../../ing/${x[0]}.webp" alt=""><b>${amt(x)}</b>${ING[x[0]]}${i < d.i.length ? '' : '<small>სურვილით</small>'}</li>`).join('')}</ul>
<h2>მომზადება</h2><ol class="steps">${d.s.map((s, i) => `<li><b>${i + 1}</b><span>${s}</span></li>`).join('')}</ol>
<p class="note">ს/კ სუფრის კოვზია, ჩ/კ ჩაის კოვზი.${cr ? `<br>ფოტო: ${/^Pexels/.test(cr[1]) ? '' : esc(cr[1]) + ', '}${esc(cr[2].replace(' License', ''))}, <a href="${esc(cr[3])}" rel="noopener">წყარო</a>. მოჭრილი და დამუშავებულია.` : ''}</p>
<h2>კიდევ მოამზადე</h2><div class="grid">${near.map(x => card(x, '../../')).join('')}</div>
<div class="cta"><a class="btn soft" href="../">ყველა რეცეპტი</a></div></div></div></main>
</body>
</html>
`);
}
const homeDesc = 'აირჩიე პროდუქტები, რაც სახლში გაქვს, და ნახე, რა კერძი გამოგივა. 39 რეცეპტი ქართულად: ვიდეო, რაოდენობები და ნაბიჯები ტაიმერით.'.replace('39', DISHES.length);
put('kerdzi/index.html', head('ყველა რეცეპტი ფოტოებითა და ვიდეოთი | რა მოვამზადო', `${DISHES.length} ქართული და უცხოური კერძის რეცეპტი: ${DISHES.slice(0, 8).map(d => d.n.toLowerCase()).join(', ')} და სხვა.`, SITE + 'kerdzi/', SITE + 'og/home.jpg', '../') + `<main class="pad"><header class="head"><h1>ყველა რეცეპტი</h1><p>${DISHES.length} კერძი</p></header><div class="cta"><a class="btn" href="../">აირჩიე პროდუქტებით</a></div>
${KINDS.map(([k, n]) => `<h2>${n}</h2><div class="grid">${DISHES.filter(d => d.k.find(x => KINDS.some(y => y[0] === x)) === k).map(d => card(d, '../')).join('')}</div>`).join('\n')}</main>
</body>
</html>
`);
put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', 'kerdzi/', ...DISHES.map(d => `kerdzi/${d.id}/`)].map(u => `<url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
// მთავარი გვერდის სათაური და გაზიარების სურათი
const h = fs.readFileSync(W + 'index.html', 'utf8'), title = 'რა მოვამზადო? რეცეპტები იმით, რაც სახლში გაქვს';
const tags = `<!--seo-->\n<title>${title}</title>\n<meta name="description" content="${homeDesc}">\n<link rel="canonical" href="${SITE}">\n<meta property="og:type" content="website">\n<meta property="og:site_name" content="რა მოვამზადო">\n<meta property="og:locale" content="ka_GE">\n<meta property="og:title" content="${title}">\n<meta property="og:description" content="${homeDesc}">\n<meta property="og:url" content="${SITE}">\n<meta property="og:image" content="${SITE}og/home.jpg">\n<meta property="og:image:width" content="1080">\n<meta property="og:image:height" content="567">\n<meta name="twitter:card" content="summary_large_image">\n<!--/seo-->`;
fs.writeFileSync(W + 'index.html', h.replace(/<!--seo-->[\s\S]*<!--\/seo-->|<title>.*<\/title>/, () => tags));
const miss = DISHES.filter(d => !fs.existsSync(`${W}og/${d.id}.jpg`)).map(d => d.id);
console.log(DISHES.length + ' გვერდი', miss.length ? 'აკლია og: ' + miss : '');
