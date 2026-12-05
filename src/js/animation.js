export const clamp01 = (x) => Math.min(1, Math.max(0, x));

const smooth = (t) => t * t * (3 - 2 * t);

export const ease = {
	smooth,
	sine: (t) => 0.5 - 0.5 * Math.cos(Math.PI * t),
	cubic: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
	botanic: (t) => 1 - (1 - smooth(t)) ** 1.7,
};

export const STAGES = [
	{ id: "stem", label: "Stem", start: 0.2, end: 3.6, ease: ease.botanic },
	{ id: "leaf", label: "Leaf", start: 2.8, end: 7.6, ease: ease.botanic, items: 5, span: 0.3 },
	{ id: "spathe", label: "Spathe", start: 6.4, end: 9.2, ease: ease.smooth },
	{ id: "scape", label: "Scape", start: 8.4, end: 12.4, ease: ease.sine },
	{ id: "petal", label: "Petal", start: 11.2, end: 16.4, ease: ease.botanic },
	{ id: "corona", label: "Corona", start: 15.0, end: 18.6, ease: ease.botanic },
	{ id: "tube", label: "Perianth Tube", start: 17.0, end: 19.8, ease: ease.sine },
	{ id: "stigma", label: "Stigma", start: 18.4, end: 20.6, ease: ease.smooth },
	{ id: "style", label: "Style", start: 19.4, end: 21.6, ease: ease.sine },
	{ id: "anther", label: "Anther", start: 20.6, end: 24.0, ease: ease.smooth, items: 6, span: 0.3 },
];

const range = (t, a, b) => clamp01((t - a) / (b - a));

export class Timeline {
	constructor(stages) {
		this.stages = stages;
		this.time = 0;
		this.label = "";
		this.end = Math.max(...stages.map((s) => s.end));
		this.values = Object.fromEntries(stages.map((s) => [s.id, s.items ? new Float32Array(s.items) : 0]));
		this.values.wind = 0;
		this.seek(0);
	}

	seek(t) {
		this.time = t;
		let label = "Dormant";
		for (const s of this.stages) {
			if (t >= s.start) label = s.label;
			if (s.items) {
				const d = (s.end - s.start) * s.span;
				const step = (s.end - s.start - d) / (s.items - 1);
				for (let i = 0; i < s.items; i++) {
					const a = s.start + i * step;
					this.values[s.id][i] = s.ease(range(t, a, a + d));
				}
			} else {
				this.values[s.id] = s.ease(range(t, s.start, s.end));
			}
		}
		this.values.wind = smooth(range(t, 0, this.end));
		this.label = t >= this.end ? "Full Bloom" : label;
	}

	update(dt) {
		this.seek(this.time + Math.min(dt, 0.1));
	}

	reset() {
		this.seek(0);
	}
}

export const sway = (y, t, wind, out) => {
	const a = (Math.max(y, 0) * 0.3) ** 2 * 0.07 * wind;
	return out.set(
		(Math.sin(t * 0.62 + y * 0.9) * 0.6 + Math.sin(t * 1.13 + 1.7) * 0.4) * a,
		0,
		(Math.sin(t * 0.48 + y * 0.7 + 1.3) * 0.6 + Math.sin(t * 0.97 + 0.4) * 0.4) * a,
	);
};
