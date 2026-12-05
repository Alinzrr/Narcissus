import { PerspectiveCamera, Vector3, TOUCH } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export const FOV = 35;
const TARGET = new Vector3(0, 2, 0);

export const createCamera = (dom) => {
	const camera = new PerspectiveCamera(FOV, 1, 0.1, 80);
	const controls = new OrbitControls(camera, dom);
	Object.assign(controls, {
		enablePan: false,

		enableDamping: true,
		dampingFactor: 0.07,

		rotateSpeed: 0.5,
		zoomSpeed: 0.6,

		// Vertical rotation
		minPolarAngle: 1.15,
		maxPolarAngle: 1.65,

		// Horizontal rotation
		minAzimuthAngle: 0.15,
		maxAzimuthAngle: 1.05,
	});
	controls.touches = { ONE: TOUCH.ROTATE, TWO: TOUCH.DOLLY_ROTATE };
	controls.target.copy(TARGET);

	let fit = 0;
	const frame = (aspect) => {
		const t = Math.tan((FOV * Math.PI) / 360);
		const next = Math.max(2.3 / t, 1.75 / (t * aspect));
		camera.aspect = aspect;
		camera.updateProjectionMatrix();
		if (fit)
			camera.position
				.sub(TARGET)
				.multiplyScalar(next / fit)
				.add(TARGET);
		else camera.position.setFromSphericalCoords(next, 1.35, 0).add(TARGET);
		fit = next;
		controls.minDistance = next * 0.42;
		controls.maxDistance = next * 1.18;
		controls.update();
	};

	return { camera, controls, frame };
};
