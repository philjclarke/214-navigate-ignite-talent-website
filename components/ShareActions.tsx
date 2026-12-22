"use client";

import { useState } from "react";
import { textLink } from "@/components/styles";

/** Copies this page's address, or prints it as a summary. */
export function ShareActions() {
	const [message, setMessage] = useState("");

	async function copy() {
		// The canonical path, without campaign tags or a preview's query.
		const address = location.origin + location.pathname;
		try {
			await navigator.clipboard.writeText(address);
			setMessage("Link copied");
		} catch {
			setMessage(`Copy this link: ${address}`);
		}
	}

	return (
		<div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-base print:hidden">
			<button type="button" onClick={copy} className={`${textLink} min-h-11 cursor-pointer`}>
				Copy link
			</button>
			<button type="button" onClick={() => window.print()} className={`${textLink} min-h-11 cursor-pointer`}>
				Print a summary
			</button>
			<span role="status" className="wrap-anywhere">
				{message}
			</span>
		</div>
	);
}
