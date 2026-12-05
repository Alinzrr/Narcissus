import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute } from "three";

export const grid = (nu, nv, { v0 = 0, v1 = 1, copies = 1 } = {}) => {
	const cols = nv + 1;
	const per = (nu + 1) * cols;
	const count = per * copies;
	const uv = new Float32Array(count * 2);
	const id = new Float32Array(count);
	const index = new Uint32Array(nu * nv * 6 * copies);
	let k = 0;
	for (let c = 0; c < copies; c++) {
		const o = c * per;
		for (let i = 0; i <= nu; i++) {
			for (let j = 0; j <= nv; j++) {
				const n = o + i * cols + j;
				uv[n * 2] = i / nu;
				uv[n * 2 + 1] = v0 + ((v1 - v0) * j) / nv;
				id[n] = c;
			}
		}
		for (let i = 0; i < nu; i++) {
			for (let j = 0; j < nv; j++) {
				const a = o + i * cols + j;
				const d = a + cols;
				index.set([a, d, a + 1, a + 1, d, d + 1], k);
				k += 6;
			}
		}
	}
	const geometry = new BufferGeometry();
	geometry.setAttribute("position", new Float32BufferAttribute(new Float32Array(count * 3), 3));
	geometry.setAttribute("uv", new Float32BufferAttribute(uv, 2));
	geometry.setAttribute("aId", new Float32BufferAttribute(id, 1));
	geometry.setIndex(new Uint32BufferAttribute(index, 1));
	return geometry;
};

export const cubic = (p, u, out) => {
	const v = 1 - u;
	return out
		.set(0, 0, 0)
		.addScaledVector(p[0], v * v * v)
		.addScaledVector(p[1], 3 * v * v * u)
		.addScaledVector(p[2], 3 * v * u * u)
		.addScaledVector(p[3], u * u * u);
};

export const solveHeight = (p, y, out) => {
	let a = 0;
	let b = 1;
	for (let i = 0; i < 28; i++) {
		const m = (a + b) / 2;
		if (cubic(p, m, out).y < y) a = m;
		else b = m;
	}
	return a;
};
