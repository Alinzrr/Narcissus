import { ShaderMaterial, DoubleSide } from "three";
import { lighting } from "./lighting.js";
import noise from "./shaders/noise.glsl?raw";
import common from "./shaders/common.glsl?raw";
import light from "./shaders/light.glsl?raw";
import stemV from "./shaders/stem.vert.glsl?raw";
import stemF from "./shaders/stem.frag.glsl?raw";
import leafV from "./shaders/leaf.vert.glsl?raw";
import leafF from "./shaders/leaf.frag.glsl?raw";
import spatheV from "./shaders/spathe.vert.glsl?raw";
import spatheF from "./shaders/spathe.frag.glsl?raw";
import petalV from "./shaders/petal.vert.glsl?raw";
import petalF from "./shaders/petal.frag.glsl?raw";
import coronaV from "./shaders/corona.vert.glsl?raw";
import coronaF from "./shaders/corona.frag.glsl?raw";
import antherV from "./shaders/anther.vert.glsl?raw";
import antherF from "./shaders/anther.frag.glsl?raw";

const kinds = {
	tube: [stemV, stemF],
	leaf: [leafV, leafF],
	spathe: [spatheV, spatheF],
	petal: [petalV, petalF],
	lathe: [coronaV, coronaF],
	blob: [antherV, antherF],
};

export const shared = {
	uTime: { value: 0 },
	uWind: { value: 0.35 },
	...lighting.uniforms,
};

export const wrap = (values) => Object.fromEntries(Object.entries(values).map(([k, value]) => [k, { value }]));

export const createMaterial = (kind, values) => {
	const [vert, frag] = kinds[kind];
	return new ShaderMaterial({
		uniforms: { ...shared, ...wrap(values) },
		vertexShader: `${noise}\n${common}\n${vert}`,
		fragmentShader: `${noise}\n${light}\n${frag}`,
		side: DoubleSide,
	});
};

export { noise };
