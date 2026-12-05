import { Color, Vector3 } from "three";

const base = [new Vector3(0.45, 0.7, 0.75), new Vector3(-0.6, 0.35, -0.8), new Vector3(-0.7, 0.1, 0.55)].map((v) =>
	v.normalize(),
);

const tint = [
	new Color(1.65, 1.32, 1.05), // Warm golden key light
	new Color(0.72, 0.88, 1.2), // Soft blue fill light
	new Color(0.42, 0.62, 0.58), // Botanical rim light
];

const dirs = base.map((v) => v.clone());
const cols = tint.map((c) => c.clone());

export const lighting = {
	uniforms: {
		uLDir: { value: dirs },
		uLCol: { value: cols },
		uAmb: {
			value: new Color(0.075, 0.085, 0.075),
		},
	},

	update(t) {
		// Slow, organic light movement
		const a = Math.sin(t * 0.16) * 0.12;

		dirs[0]
			.set(
				base[0].x * Math.cos(a) + base[0].z * Math.sin(a),
				base[0].y + 0.055 * Math.sin(t * 0.2),
				base[0].z * Math.cos(a) - base[0].x * Math.sin(a),
			)
			.normalize();

		dirs[1]
			.set(base[1].x + 0.035 * Math.sin(t * 0.13), base[1].y, base[1].z + 0.035 * Math.cos(t * 0.13))
			.normalize();

		// Warm golden light breathing
		cols[0].copy(tint[0]).multiplyScalar(1 + 0.045 * Math.sin(t * 0.38) + 0.018 * Math.sin(t * 0.85));

		// Cool fill light
		cols[1].copy(tint[1]).multiplyScalar(1 + 0.055 * Math.sin(t * 0.26 + 1.2));

		// Subtle botanical rim light
		cols[2].copy(tint[2]).multiplyScalar(1 + 0.035 * Math.sin(t * 0.32 + 2.1));
	},
};
