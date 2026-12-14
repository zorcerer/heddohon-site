// heddohon.app: artwork colour, theme switch, screenshot tabs and copy button.

const root = document.documentElement;

/*
 * The colour of an image, as `client/artwork.ts` in the app takes it: a 32x32
 * draw, bucketed by hue, weighted toward saturated pixels at mid lightness,
 * and averaged as vectors rather than as degrees. An image with no usable
 * hue gives null, and the page keeps its neutral ground.
 */
function sample(img) {
	const size = 32;
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = size;
	const ctx = canvas.getContext('2d', { willReadFrequently: true });
	if (!ctx) return null;
	ctx.drawImage(img, 0, 0, size, size);
	let data;
	try {
		data = ctx.getImageData(0, 0, size, size).data;
	} catch {
		return null;
	}

	const buckets = Array.from({ length: 12 }, () => ({ w: 0, x: 0, y: 0, s: 0, l: 0 }));
	for (let i = 0; i < data.length; i += 4) {
		const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255;
		const max = Math.max(r, g, b), min = Math.min(r, g, b);
		const l = (max + min) / 2;
		const d = max - min;
		if (d < 0.06) continue;
		const s = d / (1 - Math.abs(2 * l - 1));
		let h;
		if (max === r) h = ((g - b) / d) % 6;
		else if (max === g) h = (b - r) / d + 2;
		else h = (r - g) / d + 4;
		h = (h * 60 + 360) % 360;
		const w = s * s * (1 - Math.abs(l - 0.5) * 2);
		const bucket = buckets[Math.floor(h / 30) % 12];
		const rad = (h * Math.PI) / 180;
		bucket.w += w;
		bucket.x += Math.cos(rad) * w;
		bucket.y += Math.sin(rad) * w;
		bucket.s += s * w;
		bucket.l += l * w;
	}

	const best = buckets.reduce((a, b) => (b.w > a.w ? b : a));
	if (best.w < 1.5) return null;
	const h = ((Math.atan2(best.y, best.x) * 180) / Math.PI + 360) % 360;
	// Clamped as in the app: saturation 18 to 38 percent, lightness 38 to 62.
	const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
	return {
		h: Math.round(h),
		s: Math.round(clamp((best.s / best.w) * 100, 18, 38)),
		l: Math.round(clamp((best.l / best.w) * 100, 38, 62))
	};
}

const NEUTRAL = { h: 218, s: 16, l: 54 };

function tint(colour = NEUTRAL) {
	root.style.setProperty('--art-h', String(colour.h));
	root.style.setProperty('--art-s', `${colour.s}%`);
	root.style.setProperty('--art-l', `${colour.l}%`);
}

/*
 * The figure taking up the most of the viewport sets the colour. With none on
 * screen the page keeps the last one. The frame of screens is one figure, and
 * its colour is that of the capture it is showing.
 */
const colours = new Map();
const ratios = new Map();
const figures = [...document.querySelectorAll('[data-tint]')];
const imageOf = (figure) => {
	const scope = figure.querySelector('.slide.on') ?? figure;
	return scope.querySelector(`img[data-for="${root.dataset.theme}"]`) ?? scope.querySelector('img');
};

function whenLoaded(img) {
	return img.complete && img.naturalWidth ? Promise.resolve() : new Promise((resolve) => img.addEventListener('load', resolve, { once: true }));
}

let current = null;
function pick() {
	let top = null;
	let best = 0.15;
	for (const [figure, ratio] of ratios) {
		if (ratio > best) {
			best = ratio;
			top = figure;
		}
	}
	const img = top && imageOf(top);
	if (!img || img === current) return;
	whenLoaded(img).then(() => {
		if (!colours.has(img)) colours.set(img, sample(img));
		current = img;
		tint(colours.get(img) ?? NEUTRAL);
	});
}

if ('IntersectionObserver' in window) {
	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) ratios.set(entry.target, entry.intersectionRatio);
			pick();
		},
		{ threshold: [0, 0.15, 0.3, 0.5, 0.7, 0.9, 1] }
	);
	figures.forEach((figure) => observer.observe(figure));
}

/* ── Theme ─────────────────────────────────────────────────────────────── */
const GROUND = { terminal: '#08090a', dark: '#0b0c0f', light: '#f0e7d5' };
const NEXT = { terminal: 'dark', dark: 'light', light: 'terminal' };
const KEPT = { terminal: 'terminal', dark: 'liquid', light: 'light' };
const themeColour = document.querySelector('meta[name="theme-color"]');

function applyTheme(theme) {
	root.dataset.theme = theme;
	themeColour?.setAttribute('content', GROUND[theme] ?? GROUND.terminal);
	pick();
}

document.querySelector('.theme')?.addEventListener('click', () => {
	const next = NEXT[root.dataset.theme] ?? 'terminal';
	try {
		localStorage.setItem('hh-theme', KEPT[next]);
	} catch {}
	applyTheme(next);
});

/* ── Screens ───────────────────────────────────────────────────────────── */
for (const viewer of document.querySelectorAll('[data-viewer]')) {
	const tabs = [...viewer.querySelectorAll('[role="tab"]')];
	const slides = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
	let at = 0;

	const show = (index) => {
		at = (index + tabs.length) % tabs.length;
		tabs.forEach((tab, i) => {
			tab.setAttribute('aria-selected', String(i === at));
			tab.tabIndex = i === at ? 0 : -1;
			slides[i]?.classList.toggle('on', i === at);
		});
		pick();
	};

	tabs.forEach((tab, index) => {
		tab.addEventListener('click', () => show(index));
		tab.addEventListener('keydown', (event) => {
			const move = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
			if (!move) return;
			event.preventDefault();
			show(at + move);
			tabs[at].focus();
		});
	});
}

/* ── Copy ──────────────────────────────────────────────────────────────── */
for (const button of document.querySelectorAll('[data-copy]')) {
	const label = button.querySelector('span') ?? button;
	let timer = null;
	button.addEventListener('click', async () => {
		const id = button.dataset.copy;
		const text = document.getElementById(id)?.textContent ?? '';
		try {
			await navigator.clipboard.writeText(text);
			label.textContent = 'Copied';
			button.classList.add('done');
		} catch {
			label.textContent = 'Select and copy';
		}
		clearTimeout(timer);
		timer = setTimeout(() => {
			label.textContent = 'Copy';
			button.classList.remove('done');
		}, 1600);
	});
}
