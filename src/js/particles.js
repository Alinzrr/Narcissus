import { Points, BufferGeometry, Float32BufferAttribute, ShaderMaterial, AdditiveBlending } from "three";
import { shared } from "./materials.js";
import vertexShader from "./shaders/particles.vert.glsl?raw";
import fragmentShader from "./shaders/particles.frag.glsl?raw";

export const createParticles = (count) => {
	const seeds = new Float32Array(count * 4);
	for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
	const geometry = new BufferGeometry();
	geometry.setAttribute("position", new Float32BufferAttribute(new Float32Array(count * 3), 3));
	geometry.setAttribute("aSeed", new Float32BufferAttribute(seeds, 4));
	const material = new ShaderMaterial({
		uniforms: { uTime: shared.uTime, uSize: { value: 0.022 }, uVis: { value: 0 }, uPx: { value: 800 } },
		vertexShader,
		fragmentShader,
		transparent: true,
		depthWrite: false,
		blending: AdditiveBlending,
	});
	const points = new Points(geometry, material);
	points.frustumCulled = false;
	return {
		points,
		update: (tl) => {
			material.uniforms.uVis.value = 0.25 + 0.75 * tl.values.wind;
		},
		setScale: (px) => {
			material.uniforms.uPx.value = px;
		},
		dispose: () => {
			geometry.dispose();
			material.dispose();
		},
	};
};
