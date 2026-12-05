import musicUrl from "../audio/unspoken-love.wav";

const audio = document.getElementById("background-music");
const events = ["pointerdown", "keydown"];

let started = false;
let disposed = false;
let pending = false;

function removeListeners() {
	events.forEach((event) => window.removeEventListener(event, startMusic));
}

async function startMusic() {
	if (!audio || started || pending || disposed) return;

	pending = true;

	try {
		await audio.play();
		started = true;
		removeListeners();
	} catch (error) {
		if (error.name !== "NotAllowedError") {
			console.error("[Music]", error);
		}
	} finally {
		pending = false;
	}
}

export function initMusic() {
	if (!audio || disposed) return;

	audio.src = musicUrl;
	audio.loop = false;
	audio.volume = 0.15;

	events.forEach((event) => window.addEventListener(event, startMusic, { passive: true }));

	startMusic();
}

export function disposeMusic() {
	if (disposed) return;

	disposed = true;
	removeListeners();
	audio?.pause();
}
