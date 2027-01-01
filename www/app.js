{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], view = $('#view'), layer = $('#layer');
// პროტოტიპის გარეშე, რომ მისამართში ან მეხსიერებაში ჩაწერილმა „constructor“-მა ვერაფერი გააფუჭოს
const dict = l => Object.assign(Object.create(null), Object.fromEntries(l)), ING = dict(INGS.map(i => [i[0], i])), DISH = dict(DISHES.map(d => [d.id, d]));
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem('rm-' + k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem('rm-' + k, JSON.stringify(v)); } catch {} };
// მეხსიერებიდან წაკითხულს არ ვენდობით: მხოლოდ ნაცნობი პროდუქტები და მოკლე ტექსტი რჩება
const known = (k, d) => { const l = load(k, []); return Array.isArray(l) ? [...new Set(l.filter(i => typeof i === 'string' && d[i]))] : []; };
let have = known('have', ING), favs = known('favs', DISH), buy = load('buy', []);
buy = (Array.isArray(buy) ? buy : []).filter(b => b && (typeof b.id === 'string' && ING[b.id] || typeof b.n === 'string')).slice(0, 200).map(b => ({ ...(ING[b.id] ? { id: b.id } : { n: b.n.slice(0, 60) }), done: !!b.done }));
let cat = '', q = '', kind = '', fast = false; const portions = {};
const embedded = window.self !== window.top || !!self.claude; // claude.ai-ს გვერდზე YouTube-ის ჩასმა აკრძალულია
// სუსტ ტელეფონზე (ცოტა მეხსიერება ან ნელი ანიმაცია) მძიმე ეფექტები ითიშება
const lite = navigator.deviceMemory <= 2 || Date.now() - load('lite', 0) < 6048e5;
const calm = lite || matchMedia('(prefers-reduced-motion:reduce)').matches;
if (lite) document.documentElement.classList.add('lite');

const I = p => `<svg viewBox="0 0 24 24" class="ico" aria-hidden="true">${p}</svg>`;
const IC = { share: '<path d="M12 15V3M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>', pot: '<path d="M4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM2 10h20M9 6V3M15 6V3M12 6V4"/>', dish: '<path d="M7 3v7a2.500 2.500 0 0 1-5 0V3M4.500 3v18M20 21V3c-4 1-5 6-5 10h5"/>', heart: '<path d="M12 20S3.500 15 3.500 8.800A4.600 4.600 0 0 1 12 6.300a4.600 4.600 0 0 1 8.500 2.500C20.500 15 12 20 12 20z"/>', list: '<path d="M5 8h14l-1.200 12H6.200zM9 8a3 3 0 0 1 6 0"/>', find: '<circle cx="11" cy="11" r="7"/><path d="M16.500 16.500L21 21"/>', back: '<path d="M15 5l-7 7 7 7"/>', tick: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', go: '<path d="M5 12h14M13 6l6 6-6 6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', dice: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9h.01M15 15h.01M15 9h.01M9 15h.01" stroke-width="3"/>', clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.500 2M9 2h6"/>' };
const TABS = [['', 'პროდუქტები', 'pot'], ['kerdzebi', 'კერძები', 'dish'], ['shenaxuli', 'შენახული', 'heart'], ['siebi', 'საყიდლები', 'list']];
const LEVEL = ['', 'მარტივი', 'საშუალო', 'რთული'], HERO = ['khinkali', 'shakshuka', 'adjaruli', 'salmon', 'pizza', 'chakhokhbili'];
const pic = (id, s = '') => `photo/${id}${s}.webp`, ing = id => `<img src="ing/${id}.webp" alt="" draggable="false">`;
const tick = `<span class="tick">${I(IC.tick)}</span>`;

const miss = d => d.i.map(x => x[0]).filter(x => !have.includes(x)), used = d => [...d.i, ...d.o].filter(x => have.includes(x[0])).length;
const ranked = () => DISHES.map(d => ({ d, m: miss(d), u: used(d) })).filter(x => x.d.i.length > x.m.length).sort((a, b) => a.m.length - b.m.length || b.u - a.u || a.d.t - b.d.t);
const num = x => x < 10 ? String(Math.round(x * 4) / 4 || .25).replace('.25', '¼').replace('.5', '½').replace('.75', '¾').replace(/^0(?=[¼½¾])/, '') : String(x < 50 ? Math.round(x) : Math.round(x / 5) * 5);
const amount = (d, [, n, u]) => `${num(n * (portions[d.id] || d.p) / d.p)} ${u}`;

let tt; function toast(text, label, fn) {
  const t = $('#toast'); t.textContent = text; clearTimeout(tt);
  if (label) { const b = document.createElement('button'); b.textContent = label; b.onclick = e => { e.stopPropagation(); t.classList.remove('show'); fn(); }; t.append(b); }
  t.classList.add('show'); tt = setTimeout(() => t.classList.remove('show'), 4200);
}

/* ---------- ეკრანები ---------- */
function ingList() {
  const t = q.trim().toLowerCase(); let n = 0;
  $('#list').innerHTML = CATS.filter(c => t || !cat || c[0] === cat).map(c => { const l = INGS.filter(i => i[2] === c[0] && i[1].includes(t)); return l.length ? `<h2>${c[1]}</h2><div class="ings">${l.map(i => `<button class="ing" style="--i:${n++}" data-ing="${i[0]}" aria-pressed="${have.includes(i[0])}">${ing(i[0])}<span>${i[1]}</span>${tick}</button>`).join('')}</div>` : ''; }).join('') || '<div class="none"><b class="big">ვერ ვიპოვე</b><p>სცადე სხვა სიტყვა, მაგალითად „ყველი“.</p></div>';
}
let slide = 0, slider;
function home() {
  view.innerHTML = `<div class="split"><header class="hero">${HERO.map((h, i) => `<div class="sl ${i === slide ? 'on' : ''}"><img ${i === slide ? `src="${pic(h)}"` : ''} alt=""></div>`).join('')}<a class="now" href="#dish-${HERO[slide]}"></a><div class="txt"><h1><span><i>რა</i></span> <span><i>მოვამზადო?</i></span></h1><p>აირჩიე, რა გაქვს სახლში, და ნახე, რა გამოვა</p></div></header>
  <div class="sheet"><div class="pad"><div class="stick"><label class="search">${I(IC.find)}<input id="q" type="search" placeholder="მოძებნე პროდუქტი" aria-label="მოძებნე პროდუქტი" autocomplete="off" value="${esc(q)}"></label>
  <div class="chips">${[['', 'ყველა'], ...CATS].map(c => `<button data-cat="${c[0]}" aria-pressed="${c[0] === cat}">${c[1]}</button>`).join('')}</div></div><div id="list"></div>
  <p class="note">მარილი, პილპილი, შაქარი, ზეთი, ძმარი, სოდა და სანელებლები ისედაც ნაგულისხმევია.<br>${embedded || window.Capacitor ? '' : '<a href="kerdzi/">ყველა რეცეპტი</a> · '}<a href="#avtorebi">ფოტოების ავტორები</a></p></div></div></div>`;
  ingList(); label(); clearInterval(slider);
  slider = setInterval(() => { const s = $$('.hero .sl'); if (!s.length) return clearInterval(slider); const n = (slide + 1) % HERO.length, im = $('img', s[n]);
    // მეხსიერებაში ერთდროულად მხოლოდ ორი დიდი ფოტოა
    s.forEach((x, i) => { x.classList.remove('was'); if (i !== slide && i !== n) $('img', x).removeAttribute('src'); });
    const go = () => { if (!im.isConnected || slide === n) return; s[slide].classList.replace('on', 'was'); slide = n; s[n].classList.add('on'); label(); };
    if (!im.getAttribute('src')) im.src = pic(HERO[n]); im.decode().then(go, () => {}); }, 5200);
}
const label = () => { const n = $('.now'), d = DISH[HERO[slide]]; n.href = '#dish-' + d.id; n.innerHTML = `${d.n}${I('<path d="M9 6l6 6-6 6"/>')}`; };
const favBtn = id => `<button class="fav" data-fav="${id}" aria-pressed="${favs.includes(id)}" aria-label="შენახვა">${I(IC.heart)}</button>`;
const met = d => `<span class="met"><span>${d.t} წთ</span><span>${LEVEL[d.d]}</span></span>`;
const lackText = m => m.length === 1 ? `აკლია ${ING[m[0]][1]}` : `აკლია ${m.length} პროდუქტი`;
const cover = d => { const m = miss(d); return `<a class="cover" href="#dish-${d.id}" data-d="${d.id}"><img src="${pic(d.id)}" alt="">${favBtn(d.id)}<span class="in">${have.length && m.length < d.i.length ? `<span class="have ${m.length ? 'no' : ''}">${m.length ? lackText(m) : I(IC.tick) + 'ყველაფერი გაქვს'}</span>` : ''}<span class="big">${d.n}</span>${met(d)}</span></a>`; };
const photo = (d, i) => { const m = miss(d); return `<a class="photo" style="--i:${i}" href="#dish-${d.id}" data-d="${d.id}"><img src="${pic(d.id, '-s')}" alt="" loading="lazy">${have.length && m.length < d.i.length ? `<span class="lack" role="img" aria-label="${m.length ? lackText(m) : 'ყველაფერი გაქვს'}">${m.slice(0, 3).map(ing).join('')}</span>` : ''}${favBtn(d.id)}<span class="in"><span class="big">${d.n}</span>${have.length && m.length && m.length < d.i.length ? `<span class="met">${lackText(m)}</span>` : met(d)}</span></a>`; };
function dishes() {
  const f = x => (!kind || x.k.includes(kind)) && (!fast || x.t <= 30), sec = (t, l) => l.length ? `<h2>${t}<small>${l.length}</small></h2><div class="grid">${l.map(photo).join('')}</div>` : '', deck = (t, l) => l.length ? `<h2>${t}<small>${l.length}</small></h2><div class="deck" tabindex="0" aria-label="${t}">${l.map(cover).join('')}</div>` : '';
  let b;
  if (have.length) { const r = ranked().filter(x => f(x.d)), g = (a, z) => r.filter(x => x.m.length >= a && x.m.length <= z).map(x => x.d); const a = g(0, 0); b = a.length ? deck('ახლავე გამოგივა', a) + sec('ცოტა აკლია', g(1, 2)) + sec('სხვა იდეები', g(3, 9)) : deck('ცოტა აკლია', g(1, 2)) + sec('სხვა იდეები', g(3, 9)); }
  else { const l = DISHES.filter(f); b = l.length > 6 ? deck('დღის იდეები', [...l].sort((x, y) => HERO.includes(y.id) - HERO.includes(x.id)).slice(0, 7)).replace(/<small>\d+<\/small>/, '') + sec('ყველა კერძი', l) : sec('ყველა კერძი', l); }
  view.innerHTML = `<div class="pad"><header class="head"><div class="bar"><h1>კერძები</h1><button class="dice" id="dice">${I(IC.dice)}გამაოცე</button></div><p>${have.length ? `შენს სამზარეულოში ${have.length} პროდუქტია` : 'აირჩიე პროდუქტები და გაჩვენებ, რა გამოვა'}</p></header>
  <div class="stick"><div class="chips">${[['', 'ყველა'], ...KINDS].map(k => `<button data-kind="${k[0]}" aria-pressed="${k[0] === kind}">${k[1]}</button>`).join('')}<button data-fast aria-pressed="${fast}">30 წუთამდე</button></div></div>${b || `<div class="none"><img src="${pic('salad', '-s')}" alt=""><b class="big">აქ ცარიელია</b><p>მოხსენი ფილტრი ან დაამატე კიდევ ერთი პროდუქტი.</p><a class="btn" href="#">პროდუქტების არჩევა</a></div>`}</div>`;
  const d = $('.deck'); if (d) { const go = () => requestAnimationFrame(() => tilt(d)); d.addEventListener('scroll', go, { passive: true }); tilt(d); d.onkeydown = e => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) { e.preventDefault(); d.scrollBy({ left: s * d.firstChild.offsetWidth, behavior: 'smooth' }); } }; }
}
// ბარათები ცენტრისკენ იზრდება, ფოტო კი ოდნავ ჩამორჩება (პარალაქსი)
function tilt(d) {
  const c = d.scrollLeft + d.clientWidth / 2;
  for (const e of d.children) { const x = Math.max(-2, Math.min(2, (e.offsetLeft - d.offsetLeft + e.offsetWidth / 2 - c) / e.offsetWidth)), a = Math.abs(x); e.style.transform = calm || innerWidth >= 900 ? '' : `perspective(900px) translateX(${-x * 5}%) rotateY(${-x * 13}deg) scale(${1 - a * .09})`; e.firstChild.style.transform = calm ? '' : `scale(1.16) translateX(${x * 6}%)`; }
}
function saved() {
  view.innerHTML = `<div class="pad"><header class="head"><h1>შენახული</h1><p>შენი საყვარელი რეცეპტები</p></header>${favs.length ? `<div class="grid" style="margin-top:22px">${favs.map((i, n) => photo(DISH[i], n)).join('')}</div>` : `<div class="none"><img src="${pic('adjaruli', '-s')}" alt=""><b class="big">ჯერ არაფერი შეგინახავს</b><p>ფოტოზე გულს შეეხე და რეცეპტი აქ გაჩნდება.</p><a class="btn" href="#kerdzebi">ნახე კერძები</a></div>`}</div>`;
}
function shop() {
  view.innerHTML = `<div class="pad" style="max-width:760px"><header class="head"><h1>საყიდლები</h1><p>${buy.length ? `დარჩა ${buy.filter(b => !b.done).length} პროდუქტი` : 'სია ცარიელია'}</p></header>
  <form class="add"><label class="search"><input id="new" placeholder="რა ვიყიდოთ?" aria-label="დაამატე პროდუქტი" autocomplete="off" maxlength="60"></label><button class="btn">დამატება</button></form>
  ${buy.map((b, i) => `<button class="buy" style="--i:${i}" data-buy="${i}" aria-pressed="${!!b.done}">${ING[b.id] ? ing(b.id) : ''}<span><u>${esc(ING[b.id] ? ING[b.id][1] : b.n)}</u></span><i class="bx">${tick}</i></button>`).join('')}
  ${buy.length ? `<div class="acts"><button class="btn" id="stock" ${buy.some(b => b.done) ? '' : 'hidden'}>ნაყიდი ჩემს პროდუქტებში დაამატე</button><button class="btn soft" id="wipe">სიის გასუფთავება</button></div>` : `<div class="none"><img src="${pic('greek', '-s')}" alt=""><p>რეცეპტიდან ერთი შეხებით დაამატებ იმას, რაც გაკლია.</p></div>`}</div>`;
}
const needs = d => [...d.i.map(x => [x, 0]), ...d.o.map(x => [x, 1])].map(([x, o]) => { const h = have.includes(x[0]); return `<li class="${h ? '' : 'miss'}">${ing(x[0])}<b>${amount(d, x)}</b>${ING[x[0]][1]}<small class="${h ? 'g' : o ? '' : 'r'}">${h ? 'გაქვს' : o ? 'სურვილით' : 'გაკლია'}</small></li>`; }).join('');
function dish(d) {
  const m = miss(d), url = `https://www.youtube.com/watch?v=${d.v}`, inner = `<img src="${embedded ? pic(d.id) : `https://i.ytimg.com/vi/${d.v}/hqdefault.jpg`}" alt=""><span class="play"><svg viewBox="0 0 24 24"><path d="M6 3.500v17l15-8.500z"/></svg></span>`;
  view.innerHTML = `<div class="split"><header class="shot"><img class="ph" src="${pic(d.id)}" alt="${d.n}" style="view-transition-name:shot"><div class="tl"><button class="rnd" id="back" aria-label="უკან">${I(IC.back)}</button><span class="acts">${embedded ? '' : `<button class="rnd" id="share" aria-label="გაზიარება">${I(IC.share)}</button>`}${favBtn(d.id)}</span></div><div class="txt"><h1>${d.n}</h1><p>${d.b}</p></div></header>
  <div class="sheet"><div class="pad"><div class="facts"><div><strong>${d.t} წთ</strong>დრო</div><div><strong>${LEVEL[d.d]}</strong>სირთულე</div><div><strong class="por"><button data-por="-1" aria-label="ნაკლები პორცია">−</button><span id="por">${portions[d.id] || d.p}</span><button data-por="1" aria-label="მეტი პორცია">+</button></strong>პორცია</div></div>
  <h2>ინგრედიენტები</h2><ul class="need">${needs(d)}</ul>${m.length ? `<button class="btn soft wide" id="need" style="margin-top:14px">${m.length === 1 ? ING[m[0]][1] : `${m.length} პროდუქტი`} საყიდლებში დაამატე</button>` : ''}
  <h2>ვიდეო</h2>${embedded ? `<a class="vid" href="${url}" target="_blank" rel="noopener" aria-label="ნახე ვიდეო YouTube-ზე">${inner}</a>` : `<button class="vid" id="vid" aria-label="ჩართე ვიდეო">${inner}</button>`}<div class="cap"><span>${esc(d.vt)} (${{ ka: 'ქართულად', en: 'ინგლისურად', ru: 'რუსულად' }[d.l]})</span><a href="${url}" target="_blank" rel="noopener">YouTube</a></div>
  <h2>მომზადება</h2><ol class="steps">${d.s.map((s, i) => `<li><b>${i + 1}</b><span>${s}</span></li>`).join('')}</ol><p class="note">ს/კ სუფრის კოვზია, ჩ/კ ჩაის კოვზი.</p></div></div></div><div class="cta"><a class="btn" href="#cook-${d.id}">დაიწყე მომზადება${I(IC.go)}</a></div>`;
  const im = $('.vid img'); im.onerror = () => { im.onerror = null; im.src = pic(d.id); };
}
function authors() {
  const n = id => DISH[id]?.n || ING[id]?.[1] || id;
  view.innerHTML = `<div class="pad"><header class="head"><h1>ფოტოების ავტორები</h1><p>ფოტოები მოჭრილი და დამუშავებულია.</p></header><ul class="cr" style="margin-top:20px">${CREDITS.map(c => `<li><b>${n(c[0])}</b>: ${/^Pexels/.test(c[1]) ? '' : esc(c[1]) + ', '}${esc(c[2].replace(' License', ''))}, <a href="${esc(c[3])}" target="_blank" rel="noopener">წყარო</a></li>`).join('')}</ul></div>`;
}

/* ---------- მზარების რეჟიმი ---------- */
const STEM = { tomato: 'პომიდ', onion: 'ხახვ', garlic: 'ნიორ|ნივრ', potato: 'კარტოფილ', cucumber: 'კიტრ', eggplant: 'ბადრიჯ', pepper: 'ბულგარულ', carrot: 'სტაფილ', herbs: 'მწვანილ|რეჰან|ქინძ(?!ის თესლ)', mushroom: 'სოკო', spinach: 'ისპანახ', cabbage: 'კომბოსტ', beet: 'ჭარხ', lettuce: 'სალათის ფურც', chili: 'წიწაკ', olive: 'ზეთისხილ', chicken: 'ქათ|წიწილ', beef: 'ხორც', pork: 'ხორც', mince: 'ფარშ', bacon: 'ბეკონ', salmon: 'თევზ|ორაგულ', egg: 'კვერცხ', cheese: 'ყველ(?!ა)', milk: 'რძ', butter: 'კარაქ', sourcream: 'არაჟ', yogurt: 'მაწ', cottage: 'ხაჭო', cream: 'ნაღებ', parmesan: 'პარმეზან', mozzarella: 'მოცარელ', feta: 'ფეტა', flour: 'ფქვილ', bread: 'პურ', rice: 'ბრინჯ', pasta: 'პასტ', beans: 'ლობიო', walnut: 'ნიგ', cornflour: 'სიმინდ', yeast: 'საფუარ', tomatopaste: 'ტომატ', tkemali: 'ტყემ', soy: 'სოიო', honey: 'თაფლ', grapeleaf: 'ფოთ', lemon: 'ლიმონ', banana: 'ბანან' };
const inStep = (d, s) => [...d.i, ...d.o].filter(x => new RegExp(STEM[x[0]]).test(s.replace(/ხმელი ქინძ/g, '')));
const minutes = s => { const m = s.match(/(\d+(?:\.\d+)?)(?:-\d+(?:\.\d+)?)?\s*(წუთ|საათ)/); return m ? +m[1] * (m[2] === 'საათ' ? 60 : 1) : 0; };
const mmss = s => { s = Math.max(0, Math.ceil(s)); return `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; };
let ck = null, lock;
function cook(d) {
  if (ck) endCook(); ck = { d, n: 0, tm: {} };
  document.body.style.overflow = 'hidden';
  layer.innerHTML = `<section class="cook" role="dialog" aria-modal="true" aria-label="${d.n}"><img class="bgp" src="${pic(d.id)}" alt=""><header><div class="segs">${d.s.map(() => '<i></i>').join('')}</div><div class="tl"><span>${d.n}</span><button class="run" hidden></button><button class="rnd" id="quit" aria-label="დახურვა">${I(IC.x)}</button></div></header><div class="stage" aria-live="polite"></div><footer><button class="btn prev" id="prev" aria-label="წინა ნაბიჯი">${I(IC.back)}</button><button class="btn" id="next"></button></footer></section>`;
  step(0); ck.iv = setInterval(tickTimers, 250);
  navigator.wakeLock?.request('screen').then(l => ck ? lock = l : l.release()).catch(() => {});
  let x0 = null, y0; const c = $('.cook'); c.onpointerdown = e => { x0 = e.clientX; y0 = e.clientY; }; c.onpointerup = e => { if (x0 === null) return; const dx = e.clientX - x0; if (Math.abs(dx) > 60 && Math.abs(e.clientY - y0) < 70) step(dx < 0 ? 1 : -1); x0 = null; };
  $('#next').focus({ preventScroll: true });
}
function endCook() { clearInterval(ck.iv); ck = null; lock?.release().catch(() => {}); lock = null; layer.innerHTML = ''; document.body.style.overflow = ''; }
function step(dir) {
  const { d } = ck, n = ck.n + dir; if (n < 0 || $('.fin')) return;
  if (n >= d.s.length) { $('.cook').insertAdjacentHTML('beforeend', `<div class="fin"><img src="${pic(d.id)}" alt=""><b class="big">გემრიელად მიირთვი!</b><button class="btn" id="quit2">დასრულება</button></div>`); navigator.vibrate?.(60); burst(innerWidth / 2, innerHeight * .62, 34, 320); $('#quit2').focus(); return; }
  ck.n = n; const s = d.s[n], u = inStep(d, s), m = minutes(s), st = $('.stage');
  st.className = 'stage'; st.innerHTML = `<p class="n">ნაბიჯი ${n + 1} / ${d.s.length}</p><p class="t">${s}</p>${u.length ? `<ul class="use">${u.map(x => `<li>${ing(x[0])}<span>${ING[x[0]][1]}<b>${amount(d, x)}</b></span></li>`).join('')}</ul>` : ''}${m ? `<button class="tim" id="tim"><span class="ring"><svg viewBox="0 0 92 92"><circle cx="46" cy="46" r="41"/><circle cx="46" cy="46" r="41" pathLength="100" stroke-dasharray="100" stroke-dashoffset="0"/></svg><span></span></span><span><strong></strong><small></small></span></button>` : ''}`;
  st.scrollTop = 0; void st.offsetWidth; st.classList.add(dir < 0 ? 'bk' : 'fw');
  $$('.segs i').forEach((e, i) => e.classList.toggle('on', i <= n)); $('#prev').disabled = !n; $('#next').innerHTML = n === d.s.length - 1 ? 'მზადაა' + I(IC.tick) : 'შემდეგი' + I(IC.go);
  if (m && !ck.tm[n]) ck.tm[n] = { all: m * 60, left: m * 60, end: 0 }; tickTimers();
}
function tickTimers() {
  if (!ck) return; let other;
  for (const [k, t] of Object.entries(ck.tm)) { if (t.end) { t.left = (t.end - Date.now()) / 1000; if (t.left <= 0) { t.left = 0; t.end = 0; t.done = 1; ring(); toast(`დრო გავიდა: ნაბიჯი ${+k + 1}`); } else if (+k !== ck.n && (!other || t.left < other[1].left)) other = [k, t]; } }
  const r = $('.run'); r.hidden = !other; if (other) { r.textContent = mmss(other[1].left); r.dataset.to = other[0]; r.setAttribute('aria-label', `ტაიმერი, ნაბიჯი ${+other[0] + 1}`); }
  const t = ck.tm[ck.n], b = $('#tim'); if (!t || !b) return;
  $('.ring>span', b).textContent = mmss(t.left); $('circle+circle', b).style.strokeDashoffset = 100 - t.left / t.all * 100; $('strong', b).textContent = t.done ? 'დრო გავიდა' : t.end ? 'შეაჩერე' : t.left < t.all ? 'გააგრძელე' : 'ჩართე ტაიმერი'; $('small', b).textContent = t.done ? 'შეეხე თავიდან დასაწყებად' : 'შეგიძლია შემდეგ ნაბიჯზე გადახვიდე';
}
let au; function ring() { navigator.vibrate?.([200, 100, 200, 100, 400]); try { for (let i = 0; i < 4; i++) { const o = au.createOscillator(), g = au.createGain(), t = au.currentTime + i * .32; o.frequency.value = i % 2 ? 880 : 660; g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + .28); o.connect(g).connect(au.destination); o.start(t); o.stop(t + .3); } } catch {} }

/* ---------- ანიმაციები ---------- */
function fly(btn) {
  const tr = $('#tray'), im = $('img', btn); if (calm || tr.hidden) return; const a = im.getBoundingClientRect(), b = $('.st', tr).getBoundingClientRect(), dx = b.left + 22 - a.left - a.width / 2, dy = (innerWidth >= 900 ? innerHeight - 60 : innerHeight - 118) - a.top - a.height / 2, e = document.createElement('div');
  e.className = 'fly'; e.style.cssText = `width:${a.width}px;height:${a.height}px;left:${a.left}px;top:${a.top}px`; e.innerHTML = `<img src="${im.src}" alt="">`; document.body.append(e); const o = { duration: 620, fill: 'forwards' };
  e.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${dx}px)` }], { ...o, easing: 'cubic-bezier(.4,0,.7,1)' });
  e.firstChild.animate([{ transform: 'none', easing: 'cubic-bezier(.2,.7,.5,1)' }, { transform: `translateY(${Math.min(-70, dy * .1 - 60)}px) scale(1.25) rotate(20deg)`, offset: .35, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: `translateY(${dy}px) scale(.42) rotate(200deg)` }], o).onfinish = () => { e.remove(); tr.classList.remove('bump'); void tr.offsetWidth; tr.classList.add('bump'); };
}
function burst(x, y, n = 12, R = 60) {
  if (calm) return; for (let i = 0; i < n; i++) { const s = document.createElement('i'), a = i / n * 6.283 + Math.random() * .4, r = R * (.5 + Math.random() * .6); s.className = 'spark'; s.style.cssText = `left:${x}px;top:${y}px;background:${['#ff4b33', '#ffc53d', '#fff', '#3fb950'][i % 4]}`; document.body.append(s); s.animate([{ transform: 'scale(.4)' }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) scale(1.2)`, opacity: 1, offset: .6 }, { transform: `translate(${Math.cos(a) * r * 1.1}px,${Math.sin(a) * r + R * .5}px) scale(0)`, opacity: 0 }], { duration: 650 + R * 2, easing: 'cubic-bezier(.1,.8,.3,1)' }).onfinish = () => s.remove(); }
}
function surprise() {
  const r = ranked().filter(x => x.m.length < 3).map(x => x.d), l = r.length > 2 ? r : DISHES, win = l[Math.random() * l.length | 0]; if (calm) return void (location.hash = 'dish-' + win.id);
  const seq = Array.from({ length: 15 }, () => DISHES[Math.random() * DISHES.length | 0]); seq.push(win);
  layer.innerHTML = `<div class="slot"><b class="big"></b></div>`; const s = $('.slot'), b = $('.big', s); let i = 0;
  (function go() { if (!s.isConnected) return; const d = seq[i], last = i === seq.length - 1, im = new Image(); im.src = pic(d.id, last ? '' : '-s'); im.alt = ''; s.prepend(im); const old = $$('img', s).slice(1), t = 70 + i * i * 1.5; b.textContent = d.n; im.animate([{ transform: 'translateY(-100%)' }, { transform: 'none' }], { duration: last ? 520 : t, easing: last ? 'cubic-bezier(.2,1.3,.4,1)' : 'linear' }); old.forEach(o => o.animate([{ transform: 'none' }, { transform: 'translateY(100%)' }], { duration: t, fill: 'forwards' }).onfinish = () => o.remove()); i++; if (!last) setTimeout(go, t); else { burst(innerWidth / 2, innerHeight * .7, 26, 240); setTimeout(() => { location.hash = 'dish-' + win.id; setTimeout(() => s.remove(), 60); }, 1100); } })();
}

/* ---------- ნავიგაცია ---------- */
const route = () => location.hash.slice(1), pos = {}; let cur = null, depth = 0, lastY = 0, going = 0;
function bars() {
  const r = route(), ok = have.length ? ranked() : [], n = ok.filter(x => !x.m.length).length, a = ok.filter(x => x.m.length && x.m.length < 3).length, left = buy.filter(b => !b.done).length;
  $('#tabs').innerHTML = TABS.map(t => `<a href="#${t[0]}" ${t[0] === r || (/^(dish|cook)-/.test(r) && t[0] === 'kerdzebi') ? 'aria-current="page"' : ''}>${I(IC[t[2]])}${t[1]}${t[0] === 'kerdzebi' && n ? `<b>${n}</b>` : t[0] === 'siebi' && left ? `<b>${left}</b>` : ''}</a>`).join('');
  const t = $('#tray'); t.hidden = r !== '' || !have.length;
  const key = n ? `<span class="roll">${n}</span> კერძი გამოგივა` : a ? `<span class="roll">${a}</span> კერძს ცოტა აკლია` : 'დაამატე კიდევ პროდუქტი';
  t.innerHTML = `<span class="st">${have.slice(-3).reverse().map(ing).join('')}</span><span class="tx">${key}<small>არჩეულია ${have.length}</small></span><span class="go">${I(IC.go)}</span>`;
}
function render() {
  $('#toast').classList.remove('show');
  const r = route(), from = cur, ck2 = r.startsWith('cook-') && DISH[r.slice(5)], id = r.startsWith('dish-') && r.slice(5);
  if (ck2) { if (from === null || !from.endsWith(ck2.id)) dish(ck2); cook(ck2); if (from !== null) depth++; cur = r; bars(); return; }
  if (ck) { endCook(); if (from === 'cook-' + id) { cur = r; bars(); return; } }
  if (from !== null) { pos[from] = lastY; if (from !== r) depth++; } going = 1;
  const paint = () => { clearInterval(slider); id && DISH[id] ? dish(DISH[id]) : r === 'kerdzebi' ? dishes() : r === 'shenaxuli' ? saved() : r === 'siebi' ? shop() : r === 'avtorebi' ? authors() : home(); cur = r; bars(); scrollTo(0, id ? 0 : pos[r] || 0); lastY = scrollY; going = 0;
    if (from?.startsWith('dish-') && !id) { const c = $$(`[data-d="${from.slice(5)}"]>img`).find(e => { const b = e.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight && b.right > 0 && b.left < innerWidth; }); if (c) c.style.viewTransitionName = 'shot'; } };
  if (from === null || from === r || calm || !document.startViewTransition) return paint();
  if (id) { const c = tapped?.dataset.d === id && tapped.firstElementChild; if (c && c.isConnected) c.style.viewTransitionName = 'shot'; }
  const v = document.startViewTransition(paint); v.ready.catch(() => {}); v.finished.then(() => $$('.cover>img,.photo>img').forEach(e => e.style.viewTransitionName = '')).catch(() => {}); tapped = null;
}
let tapped = null;
addEventListener('scroll', () => { if (route() === cur && !going) lastY = scrollY; const p = $('.shot .ph'); if (p && !calm && innerWidth < 900) p.style.transform = `translateY(${Math.min(0, -scrollY * .12)}px) scale(${1 + Math.min(scrollY, 600) / 5000})`; }, { passive: true });
addEventListener('hashchange', render);
const setHave = v => { have = v; save('have', have); };
function redraw() { const y = scrollY; lastY = y; render(); scrollTo(0, y); }
const keepChips = (t, f) => { const x = t.parentNode.scrollLeft; f(); pos[cur] = 0; $('.chips').scrollLeft = x; };

document.addEventListener('click', e => {
  const t = e.target.closest('button,a'); if (!t) return; const D = t.dataset, d = DISH[(route().match(/^(?:dish|cook)-(.+)/) || [])[1]]; if (D.d) tapped = t;
  if (D.ing) { const on = !have.includes(D.ing); setHave(on ? [...have, D.ing] : have.filter(x => x !== D.ing)); t.setAttribute('aria-pressed', on); bars(); navigator.vibrate?.(12); if (on) fly(t); }
  else if ('cat' in D) { cat = D.cat; q = $('#q').value = ''; $$('[data-cat]').forEach(b => b.setAttribute('aria-pressed', b === t)); ingList(); t.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); const s = $('.sheet').offsetTop; if (innerWidth < 900 ? scrollY > s : scrollY) scrollTo(0, innerWidth < 900 ? s + 20 : 0); }
  else if ('kind' in D) keepChips(t, () => { kind = D.kind; redraw(); });
  else if ('fast' in D) keepChips(t, () => { fast = !fast; redraw(); });
  else if (D.fav) { e.preventDefault(); tapped = null; const on = !favs.includes(D.fav); favs = on ? [D.fav, ...favs] : favs.filter(x => x !== D.fav); save('favs', favs); $$(`[data-fav="${D.fav}"]`).forEach(b => b.setAttribute('aria-pressed', on)); if (on) { const b = t.getBoundingClientRect(); burst(b.left + b.width / 2, b.top + b.height / 2); } if (route() === 'shenaxuli') redraw(); }
  else if (t.id === 'dice') surprise();
  else if (t.id === 'back') { if (depth > 0) { depth -= 2; history.back(); } else location.hash = 'kerdzebi'; }
  else if (D.por) { portions[d.id] = Math.min(20, Math.max(1, (portions[d.id] || d.p) + +D.por)); const p = $('#por'); p.textContent = portions[d.id]; if (!calm) p.animate([{ transform: `translateY(${-14 * D.por}px)`, opacity: 0 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); $('.need').innerHTML = needs(d); }
  else if (t.id === 'share') { const d = DISH[route().slice(5)], url = `https://saulkaikaci.github.io/ra-movamzado/kerdzi/${d.id}/`; if (navigator.share) navigator.share({ title: d.n, url }).catch(() => {}); else if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => toast('ლინკი დაკოპირდა')).catch(() => toast('ვერ დაკოპირდა')); }
  else if (t.id === 'vid') { const f = document.createElement('div'); f.className = 'vid live'; f.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${d.v}?autoplay=1&playsinline=1&rel=0" title="${esc(d.vt)}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" sandbox="allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`; t.replaceWith(f); }
  else if (t.id === 'need') { const add = miss(d).filter(i => !buy.some(b => b.id === i && !b.done)); buy = [...buy.filter(b => !add.includes(b.id)), ...add.map(id => ({ id }))]; save('buy', buy); bars(); toast(add.length ? 'დაემატა საყიდლებს' : 'უკვე სიაშია', 'სიის ნახვა', () => location.hash = 'siebi'); }
  else if (D.buy) { const b = buy[D.buy]; b.done = !b.done; save('buy', buy); t.setAttribute('aria-pressed', b.done); $('#stock').hidden = !buy.some(x => x.done); $('.head p').textContent = `დარჩა ${buy.filter(x => !x.done).length} პროდუქტი`; bars(); }
  else if (t.id === 'wipe') { const old = buy; buy = []; save('buy', buy); redraw(); toast('სია გასუფთავდა', 'დაბრუნება', () => { buy = old; save('buy', buy); render(); }); }
  else if (t.id === 'stock') { const got = buy.filter(b => b.done); setHave([...new Set([...have, ...got.map(b => b.id).filter(i => ING[i])])]); buy = buy.filter(b => !b.done); save('buy', buy); redraw(); toast('დაემატა შენს პროდუქტებს'); }
  else if (t.id === 'next') step(1); else if (t.id === 'prev') step(-1);
  else if (t.id === 'quit' || t.id === 'quit2') { if (depth > 0) { depth--; history.back(); } else location.hash = 'dish-' + d.id; }
  else if (t.id === 'tim') { const k = ck.tm[ck.n]; try { au = au || new AudioContext(); au.resume(); } catch {} if (k.done) { k.done = 0; k.left = k.all; } if (k.end) { k.left = (k.end - Date.now()) / 1000; k.end = 0; } else k.end = Date.now() + k.left * 1000; tickTimers(); }
  else if (D.to) { ck.n = +D.to; step(0); }
});
document.addEventListener('keydown', e => { if (!ck) return; if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'Escape') ($('#quit2') || $('#quit')).click(); });
document.addEventListener('input', e => { if (e.target.id === 'q') { q = e.target.value; ingList(); } });
document.addEventListener('submit', e => { e.preventDefault(); const n = $('#new').value.trim(); if (!n) return; const k = INGS.find(i => i[1] === n.toLowerCase()); if (!(k && buy.some(b => b.id === k[0] && !b.done))) buy.push(k ? { id: k[0] } : { n }); save('buy', buy); redraw(); $('#new').focus(); });

function intro() { const s = document.createElement('div'); s.className = 'intro'; s.innerHTML = `${['salad', 'khinkali', HERO[0] === 'khinkali' ? 'shakshuka' : HERO[0]].map((x, i) => `<img src="${pic(x)}" alt="" style="--i:${i}">`).join('')}<b class="big"><span><i>რა</i></span><span><i>მოვამზადო?</i></span></b>`; document.body.append(s); setTimeout(() => s.remove(), 2500);
  let n = 0, hid = document.hidden; const t0 = performance.now(), tick = t => { n++; hid = hid || document.hidden; if (t - t0 < 2300) return requestAnimationFrame(tick); if (!hid && n < 46) { save('lite', Date.now()); document.documentElement.classList.add('lite'); } }; requestAnimationFrame(tick);
}
// ჯერ გვერდი, მერე ანიმაცია. თუ რამე გაფუჭდა, ცარიელი ეკრანის ნაცვლად რეცეპტების ბმული ჩანს
try { const first = !route(); render(); if (first && !calm) intro(); }
catch (e) { $('.intro')?.remove(); view.innerHTML = `<div class="none" style="padding:80px 24px"><b class="big">ვერ ჩაიტვირთა</b><p>განაახლე გვერდი ან ნახე <a href="kerdzi/" style="text-decoration:underline">ყველა რეცეპტი</a>.</p><p style="margin-top:20px;font-size:13px">${esc(e && e.message)}</p></div>`; }
const App = self.Capacitor?.Plugins?.App; // Android-ის „უკან“ ღილაკი
App?.addListener('backButton', ({ canGoBack }) => canGoBack ? history.back() : App.exitApp());
if ('serviceWorker' in navigator && !embedded && location.protocol.startsWith('http') && !self.Capacitor) navigator.serviceWorker.register('sw.js').catch(() => {});
}
