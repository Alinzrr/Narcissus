import {
	WebGLRenderer,
	WebGLRenderTarget,
	Scene,
	Mesh,
	PlaneGeometry,
	ShaderMaterial,
	Vector2,
	HalfFloatType,
	ACESFilmicToneMapping,
} from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { createCamera, FOV } from "./camera.js";
import { noise } from "./materials.js";
import backdropFrag from "./shaders/backdrop.frag.glsl?raw";

export const createStage = (container) => {
	const coarse = matchMedia("(pointer: coarse)").matches;
	const renderer = new WebGLRenderer({ antialias: false, powerPreference: "high-performance", stencil: false });
	renderer.toneMapping = ACESFilmicToneMapping;
	renderer.toneMappingExposure = 0.95;
	container.appendChild(renderer.domElement);

	const scene = new Scene();
	const { camera, controls, frame } = createCamera(renderer.domElement);

	const backdrop = new Mesh(
		new PlaneGeometry(2, 2),
		new ShaderMaterial({
			uniforms: { uAspect: { value: 1 } },
			vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,1.,1.);}",
			fragmentShader: `${noise}\n${backdropFrag}`,
			depthTest: false,
			depthWrite: false,
		}),
	);
	backdrop.frustumCulled = false;
	backdrop.renderOrder = -1000;
	scene.add(backdrop);

	const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: coarse ? 0 : 4 });
	const composer = new EffectComposer(renderer, target);
	const bloom = new UnrealBloomPass(new Vector2(1, 1), 0.34, 0.7, 0.88);
	composer.addPass(new RenderPass(scene, camera));
	composer.addPass(bloom);
	composer.addPass(new OutputPass());

	const maxRatio = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2);
	let ratio = maxRatio;
	let onScale = () => {};

	const resize = () => {
		const w = Math.max(container.clientWidth, 1);
		const h = Math.max(container.clientHeight, 1);
		renderer.setPixelRatio(ratio);
		renderer.setSize(w, h, false);
		composer.setPixelRatio(ratio);
		composer.setSize(w, h);
		frame(w / h);
		backdrop.material.uniforms.uAspect.value = w / h;
		onScale((h * ratio) / (2 * Math.tan((FOV * Math.PI) / 360)));
	};

	const observer = new ResizeObserver(resize);
	observer.observe(container);

	let ema = 16;
	let frames = 0;
	const tune = (dtMs) => {
		ema += (dtMs - ema) * 0.05;
		if (++frames % 90) return;
		if (ema > 22 && ratio > 0.75) ratio = Math.max(0.75, ratio - 0.15);
		else if (ema < 11 && ratio < maxRatio) ratio = Math.min(maxRatio, ratio + 0.1);
		else return;
		resize();
	};

	return {
		renderer,
		scene,
		camera,
		controls,
		resize,
		setScaleListener: (fn) => {
			onScale = fn;
		},
		render: (dtMs) => {
			controls.update();
			composer.render();
			tune(dtMs);
		},
		dispose: () => {
			observer.disconnect();
			controls.dispose();
			backdrop.geometry.dispose();
			backdrop.material.dispose();
			composer.dispose();
			target.dispose();
			renderer.dispose();
			renderer.domElement.remove();
		},
	};
};
