"use client";

import { useRef, useState, useSyncExternalStore } from "react";

/** Wide screens only, and never for anyone who has asked for less motion or less data. */
const QUERY = "(min-width: 64rem) and (prefers-reduced-motion: no-preference)";

function subscribe(onChange: () => void) {
	const media = window.matchMedia(QUERY);
	media.addEventListener("change", onChange);
	return () => media.removeEventListener("change", onChange);
}

function isWanted() {
	const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
	return window.matchMedia(QUERY).matches && !connection?.saveData;
}

/**
 * A silent clip that loops over the photo beneath it, with a button to stop it.
 * The photo is the page's own, so it shows first and stays if the clip isn't
 * wanted, can't load or can't play. The clip isn't downloaded unless wanted.
 */
export function HeroVideo({ src }: { src: string | null }) {
	const wanted = useSyncExternalStore(subscribe, isWanted, () => false);
	const video = useRef<HTMLVideoElement>(null);
	const [started, setStarted] = useState(false);
	const [playing, setPlaying] = useState(false);
	if (!src || !wanted) return null;

	const toggle = () => (playing ? video.current?.pause() : video.current?.play().catch(() => {}));

	return (
		<>
			<video
				ref={video}
				src={src}
				autoPlay
				muted
				loop
				playsInline
				aria-hidden
				tabIndex={-1}
				onPlaying={() => {
					setStarted(true);
					setPlaying(true);
				}}
				onPause={() => setPlaying(false)}
				className={`absolute inset-0 size-full object-cover grayscale transition-opacity duration-500 ${started ? "" : "opacity-0"}`}
			/>
			{started && (
				<button
					type="button"
					onClick={toggle}
					aria-label={playing ? "Pause the video" : "Play the video"}
					className="absolute right-5 bottom-5 flex size-12 cursor-pointer items-center justify-center border-2 border-white bg-ink text-white hover:bg-ink-soft focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-white print:hidden"
				>
					<svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
						{playing ? <path d="M2 1h4v14H2zM10 1h4v14h-4z" /> : <path d="M3 1l11 7-11 7z" />}
					</svg>
				</button>
			)}
		</>
	);
}
