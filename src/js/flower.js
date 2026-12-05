import { Group, Mesh, Vector2, Vector3, Quaternion, Matrix4, Color } from "three";
import { grid, cubic, solveHeight } from "./geometry.js";
import { createMaterial } from "./materials.js";
import { ease, sway, clamp01 } from "./animation.js";

const col = (hex) => new Color(hex);
const vec = (x, y, z) => new Vector3(x, y, z);
const REF = vec(0, 0, 1);
const AXIS_Z = vec(0, 0, 1);
const AXIS_X = vec(1, 0, 0);
const TUBE_Z0 = -0.22;
const TUBE_LEN = [0.16, 0.38];
const FINAL_TOP = TUBE_Z0 + TUBE_LEN[1];

const SPINE = [vec(0, 0, 0), vec(-0.04, 1.05, -0.05), vec(-0.02, 2.1, -0.03), vec(0, 2.75, 0)];
const CLOSED = [vec(-0.02, 2.1, -0.03), vec(0, 2.75, 0)];
const NODDED = [vec(-0.1, 2.78, -0.22), vec(0.12, 2.72, 0.12)];

const LEAVES = [
	{ psi: -2.09, len: 3.7, arch: 1, side: 0.28, twist: 0.6, wid: 0.1, by: 0.02, phase: 0 },
	{ psi: 2.86, len: 3.5, arch: 1.05, side: -0.24, twist: -0.5, wid: 0.095, by: 0.06, phase: 1.7 },
	{ psi: -0.7, len: 3.6, arch: 0.95, side: 0.22, twist: 0.55, wid: 0.1, by: 0.03, phase: 3.1 },
	{ psi: 1.83, len: 3.1, arch: 0.8, side: -0.2, twist: -0.4, wid: 0.088, by: 0.08, phase: 4.4 },
	{ psi: 0.44, len: 2.6, arch: 0.75, side: 0.18, twist: 0.45, wid: 0.082, by: 0.05, phase: 5.6 },
];

const CORONA_R = [0.072, 0.075, 0.088, 0.125, 0.2, 0.31];
const TUBE_R = [0.08, 0.105, 0.07, 0.055, 0.06, 0.08];

export const createFlower = () => {
	const root = new Group();
	const flower = new Group();
	const geometries = {
		tube: grid(96, 20),
		thin: grid(32, 8),
		leaf: grid(80, 10, { v0: -1, v1: 1 }),
		spathe: grid(56, 48),
		petal: grid(56, 28, { v0: -1, v1: 1, copies: 6 }),
		lathe: grid(48, 64),
		blob: grid(20, 16),
	};
	const materials = [];
	const mesh = (parent, geometry, kind, values) => {
		const material = createMaterial(kind, values);
		const m = new Mesh(geometry, material);
		m.frustumCulled = false;
		m.visible = false;
		materials.push(material);
		parent.add(m);
		return m;
	};

	const scratch = new Vector3();
	const stemTop = solveHeight(SPINE, 1.45, scratch);

	const spineValues = {
		uP0: SPINE[0],
		uP1: SPINE[1],
		uP2: SPINE[2],
		uP3: SPINE[3],
		uRef: REF,
		uWindK: 1,
		uWob: 0,
		uS: 0,
	};
	const stem = mesh(root, geometries.tube, "tube", {
		...spineValues,
		uRad: new Vector2(0.078, 0.062),
		uCap: 0.06,
		uColA: col("#4b7528"),
		uColB: col("#86a94a"),
		uSheen: 1,
		uTrans: 0.35,
		uFade: 1,
	});
	const scape = mesh(root, geometries.tube, "tube", {
		...spineValues,
		uRad: new Vector2(0.04, 0.03),
		uCap: 0.03,
		uColA: col("#5d8a32"),
		uColB: col("#a2bb62"),
		uSheen: 1,
		uTrans: 0.4,
		uFade: 1,
	});

	const leaves = LEAVES.map((l) =>
		mesh(root, geometries.leaf, "leaf", {
			uGrow: 0,
			uPsi: l.psi,
			uLen: l.len,
			uArch: l.arch,
			uSide: l.side,
			uPhase: l.phase,
			uTwist: l.twist,
			uWid: l.wid,
			uWindK: 2.2,
			uBase: vec(Math.cos(l.psi) * 0.085, l.by, Math.sin(l.psi) * 0.085),
			uColA: col("#a9bd6e"),
			uColB: col("#2d6a26"),
			uColC: col("#3f7d4d"),
		}),
	);

	const spathe = mesh(flower, geometries.spathe, "spathe", { uGrow: 0, uOpen: 0, uDry: 0, uInner: 0 });
	const tube = mesh(flower, geometries.lathe, "lathe", {
		uZ0: TUBE_Z0,
		uLen: TUBE_LEN[0],
		uGrow: 1,
		uR: TUBE_R,
		uFlare: 0,
		uFrill: 0,
		uSeed: 1.3,
		uCapB: 14,
		uCA: col("#5a8a2c"),
		uCB: col("#a9bd4a"),
		uCC: col("#d8d06a"),
		uGlow: 0,
		uTransl: 0.3,
		uRough: 0.55,
	});
	const petals = mesh(flower, geometries.petal, "petal", {
		uOpen: 0,
		uTop: TUBE_Z0 + TUBE_LEN[0],
		uColA: col("#f6f0da"),
		uColB: col("#d4d886"),
	});
	const corona = mesh(flower, geometries.lathe, "lathe", {
		uZ0: 0,
		uLen: 0.85,
		uGrow: 0,
		uR: CORONA_R,
		uFlare: 0,
		uFrill: 0.1,
		uSeed: 4.2,
		uCapB: 0,
		uCA: col("#b9a21f"),
		uCB: col("#f0b214"),
		uCC: col("#f8cb3c"),
		uGlow: 0.6,
		uTransl: 0.6,
		uRough: 0.45,
	});

	const styleCurve = [vec(0, 0, -0.12), vec(0.012, 0, 0.12), vec(-0.01, 0, 0.4), vec(0, 0, 0.62)];
	const style = mesh(flower, geometries.thin, "tube", {
		uP0: styleCurve[0],
		uP1: styleCurve[1],
		uP2: styleCurve[2],
		uP3: styleCurve[3],
		uRef: vec(0, 1, 0),
		uWindK: 0,
		uWob: 0,
		uS: 0,
		uRad: new Vector2(0.011, 0.008),
		uCap: 0.02,
		uColA: col("#b5c262"),
		uColB: col("#d8dc82"),
		uSheen: 0.6,
		uTrans: 0.4,
		uFade: 0,
	});
	const stigma = mesh(flower, geometries.blob, "blob", {
		uGrow: 0,
		uLen: 0.07,
		uRad: 0.026,
		uLobe: 0.28,
		uLobeN: 3,
		uClub: 0.7,
		uCol: col("#c3cc6a"),
		uCol2: col("#ebe896"),
	});
	stigma.position.copy(styleCurve[3]);

	const stamens = Array.from({ length: 6 }, (_, i) => {
		const long = i % 2 === 0;
		const psi = (i * Math.PI) / 3 + 0.2;
		const za = long ? 0.48 : 0.36;
		const dz = za - FINAL_TOP;
		const dir = vec(Math.cos(psi), Math.sin(psi), 0);
		const at = (r, z) => dir.clone().multiplyScalar(r).setZ(z);
		const pts = [
			at(0.04, FINAL_TOP - 0.02),
			at(0.044, FINAL_TOP + dz * 0.4),
			at(0.05, za - dz * 0.3),
			at(0.052, za),
		];
		const filament = mesh(flower, geometries.thin, "tube", {
			uP0: pts[0],
			uP1: pts[1],
			uP2: pts[2],
			uP3: pts[3],
			uRef: vec(0, 1, 0),
			uWindK: 0,
			uWob: 0,
			uS: 0,
			uRad: new Vector2(0.006, 0.0045),
			uCap: 0.15,
			uColA: col("#c8cf66"),
			uColB: col("#e4da7a"),
			uSheen: 0.6,
			uTrans: 0.4,
			uFade: 0,
		});
		const anther = mesh(flower, geometries.blob, "blob", {
			uGrow: 0,
			uLen: 0.11,
			uRad: 0.024,
			uLobe: 0.14,
			uLobeN: 2,
			uClub: 0,
			uCol: col("#e3a00c"),
			uCol2: col("#ffd24a"),
		});
		anther.position.copy(pts[3]);
		anther.quaternion.setFromUnitVectors(AXIS_Z, pts[3].clone().sub(pts[2]).normalize());
		return { filament, anther };
	});

	root.add(flower);
	flower.visible = false;

	const tip = new Vector3();
	const prev = new Vector3();
	const offset = new Vector3();
	const bx = new Vector3();
	const by = new Vector3();
	const bz = new Vector3();
	const basis = new Matrix4();
	const bob = new Quaternion();

	const update = (tl, t, wind) => {
		const v = tl.values;
		const nod = ease.smooth(clamp01((v.petal - 0.12) / 0.88));
		SPINE[2].lerpVectors(CLOSED[0], NODDED[0], nod);
		SPINE[3].lerpVectors(CLOSED[1], NODDED[1], nod);

		const sTip = stemTop * v.stem + (1 - stemTop) * v.scape;
		stem.visible = scape.visible = v.stem > 0.001;
		stem.material.uniforms.uS.value = stemTop * v.stem;
		stem.material.uniforms.uWob.value = Math.sin(Math.PI * v.stem);
		scape.material.uniforms.uS.value = sTip;

		leaves.forEach((leaf, i) => {
			const g = v.leaf[i];
			leaf.visible = g > 0.002;
			leaf.material.uniforms.uGrow.value = g;
		});

		flower.visible = v.spathe > 0.001;
		if (!flower.visible) return;

		cubic(SPINE, sTip, tip);
		tip.add(sway(tip.y, t, wind, offset));
		cubic(SPINE, Math.max(sTip - 0.03, 0), prev);
		prev.add(sway(prev.y, t, wind, offset));
		bz.subVectors(tip, prev).normalize();
		bx.crossVectors(REF, bz).normalize();
		by.crossVectors(bz, bx);
		basis.makeBasis(bx, by, bz);
		flower.quaternion.setFromRotationMatrix(basis);
		flower.quaternion.multiply(bob.setFromAxisAngle(AXIS_X, 0.025 * Math.sin(t * 0.63) * wind));
		flower.position.copy(tip);
		flower.scale.setScalar(0.3 + 0.2 * v.spathe + 0.2 * v.scape + 0.3 * ease.smooth(v.petal));

		const spatheG = ease.smooth(clamp01(v.spathe / 0.8));
		const open = ease.smooth(clamp01(v.petal / 0.55));
		const su = spathe.material.uniforms;
		spathe.visible = true;
		su.uGrow.value = spatheG;
		su.uOpen.value = open;
		su.uDry.value = open;
		su.uInner.value = v.spathe * (1 - open);

		const budVisible = v.spathe > 0.8;
		const len = TUBE_LEN[0] + (TUBE_LEN[1] - TUBE_LEN[0]) * v.tube;
		const top = TUBE_Z0 + len;
		tube.visible = petals.visible = budVisible;
		tube.material.uniforms.uLen.value = len;
		petals.material.uniforms.uTop.value = top;
		petals.material.uniforms.uOpen.value = v.petal;

		const cu = corona.material.uniforms;
		corona.visible = v.corona > 0.001;
		cu.uGrow.value = v.corona;
		cu.uZ0.value = top - 0.03;
		cu.uFlare.value = 0.06 * v.corona * v.corona;

		stigma.visible = v.stigma > 0.001;
		stigma.material.uniforms.uGrow.value = v.stigma;
		style.visible = v.style > 0.001;
		style.material.uniforms.uS.value = v.style;

		stamens.forEach(({ filament, anther }, i) => {
			const g = v.anther[i];
			filament.visible = g > 0.001;
			filament.material.uniforms.uS.value = g;
			anther.visible = g > 0.78;
			anther.material.uniforms.uGrow.value = clamp01((g - 0.75) / 0.25);
		});
	};

	const dispose = () => {
		Object.values(geometries).forEach((g) => g.dispose());
		materials.forEach((m) => m.dispose());
	};

	return { root, update, dispose };
};
