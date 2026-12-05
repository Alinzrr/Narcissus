import "./css/style.css";
import { Group } from "three";
import { createStage } from "./js/scene.js";
import { createFlower } from "./js/flower.js";
import { createParticles } from "./js/particles.js";
import { lighting } from "./js/lighting.js";
import { shared } from "./js/materials.js";
import { Timeline, STAGES } from "./js/animation.js";

const container = document.getElementById("scene");
const label = document.getElementById("stateLabel");

const audio = document.getElementById("background-music");
audio.src = `${import.meta.env.BASE_URL}assets/unspoken%20love-Du-37knt.wav`;

const stage = createStage(container);
const timeline = new Timeline(STAGES);
const flower = createFlower();
const particles = createParticles(matchMedia("(pointer: coarse)").matches ? 110 : 240);
const plant = new Group();
plant.add(flower.root);
stage.scene.add(plant, particles.points);
stage.setScaleListener(particles.setScale);
stage.resize();

const pointer = { x: 0, y: 0 };
let clock = 0;
let last = performance.now();
let frameId = 0;
let lost = false;
let shown = "";

const onMove = (e) => {
	pointer.x = (e.clientX / innerWidth) * 2 - 1;
	pointer.y = (e.clientY / innerHeight) * 2 - 1;
};
const onKey = (e) => {
	if (e.key === "r" || e.key === "R") timeline.reset();
};
const onReplay = () => timeline.reset();
const onLost = (e) => {
	e.preventDefault();
	lost = true;
};
const onRestored = () => {
	lost = false;
	last = performance.now();
};

const canvas = stage.renderer.domElement;
addEventListener("pointermove", onMove, { passive: true });
addEventListener("keydown", onKey);
canvas.addEventListener("dblclick", onReplay);
canvas.addEventListener("webglcontextlost", onLost);
canvas.addEventListener("webglcontextrestored", onRestored);

const tick = (now) => {
	frameId = requestAnimationFrame(tick);
	if (lost) return;
	const dtMs = Math.min(now - last, 100);
	const dt = dtMs / 1000;
	last = now;
	clock += dt;
	timeline.update(dt);
	shared.uTime.value = clock;
	shared.uWind.value = 0.35 + 0.65 * timeline.values.wind;
	lighting.update(clock);
	flower.update(timeline, clock, shared.uWind.value);
	particles.update(timeline);
	const k = Math.min(1, dt * 2);
	plant.rotation.y += (pointer.x * 0.07 - plant.rotation.y) * k;
	plant.rotation.x += (pointer.y * 0.025 - plant.rotation.x) * k;
	if (timeline.label !== shown) {
		shown = timeline.label;
		label.textContent = shown;
	}
	stage.render(dtMs);
};

frameId = requestAnimationFrame(tick);

const dispose = () => {
	cancelAnimationFrame(frameId);
	removeEventListener("pointermove", onMove);
	removeEventListener("keydown", onKey);
	canvas.removeEventListener("dblclick", onReplay);
	canvas.removeEventListener("webglcontextlost", onLost);
	canvas.removeEventListener("webglcontextrestored", onRestored);
	flower.dispose();
	particles.dispose();
	stage.dispose();
};

if (import.meta.hot) import.meta.hot.dispose(dispose);
