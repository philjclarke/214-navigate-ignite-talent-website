"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import { BotCheck, control, ErrorSummary, Field, FieldError, FormAlert, FormDone } from "@/components/FormParts";
import { buttonPrimary } from "@/components/styles";
import { subscribe } from "@/lib/subscribe/actions";
import { SUBSCRIBE_WORDING, TOPICS, type SubscribeState } from "@/lib/subscribe/options";

/** Sign up to hear about chosen topics. Separate from an enquiry and its marketing permission. */
export function SubscribeForm({ test }: { test: boolean }) {
	const [state, action, pending] = useActionState<SubscribeState, FormData>(subscribe, { status: "idle" });
	const errors = state.status === "invalid" ? state.errors : {};

	// One id for this visit to the form, so a double click or retry is the same sign-up.
	const id = useRef<string | null>(null);
	const message = useRef<HTMLDivElement>(null);
	useEffect(() => {
		if (state.status !== "idle") message.current?.focus();
	}, [state]);

	if (state.status === "sent") {
		return (
			<FormDone ref={message} test={state.test} audience="visitors">
				<p className="type-subheading">Thanks. You’re subscribed.</p>
				<p className="mt-3 wrap-anywhere">
					We’ll email {state.email} about: {state.topics.join(", ")}.
				</p>
			</FormDone>
		);
	}

	return (
		<form
			action={action}
			noValidate
			onSubmit={(event) => {
				// Sent this way, React doesn't clear the form, so answers survive an error.
				event.preventDefault();
				if (pending) return;
				const data = new FormData(event.currentTarget);
				id.current ??= crypto.randomUUID();
				data.set("form_id", id.current);
				data.set("page", location.pathname);
				startTransition(() => action(data));
			}}
			className="space-y-6"
		>
			{state.status === "failed" && (
				<FormAlert ref={message}>
					<p className="font-semibold">We couldn’t subscribe you. Your answers are still here. Please try again.</p>
				</FormAlert>
			)}
			{state.status === "invalid" && <ErrorSummary ref={message} errors={errors} order={["email", "topics"]} />}
			<BotCheck />

			<Field name="email" label="Email" error={errors.email}>
				<input
					id="email"
					name="email"
					type="email"
					required
					autoComplete="email"
					spellCheck={false}
					aria-invalid={errors.email ? true : undefined}
					aria-describedby={errors.email ? "email-error" : undefined}
					className={control}
				/>
			</Field>

			<fieldset aria-describedby={errors.topics ? "topics-error" : undefined}>
				<legend className="font-semibold">Topics</legend>
				<FieldError name="topics" error={errors.topics} />
				<div className="mt-2 grid gap-x-6 sm:grid-cols-2">
					{TOPICS.map(({ value, label }, index) => (
						<label key={value} className="flex min-h-11 cursor-pointer items-center gap-3">
							{/* The error summary links to the first one. */}
							<input
								id={index === 0 ? "topics" : undefined}
								type="checkbox"
								name="topics"
								value={value}
								className="size-5 shrink-0 accent-ink focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink"
							/>
							{label}
						</label>
					))}
				</div>
			</fieldset>

			<p className="border-t border-ink/15 pt-6">{SUBSCRIBE_WORDING.text}</p>
			{test && <p className="type-caption">Test mode: this form doesn’t send anything yet.</p>}

			<button type="submit" aria-disabled={pending} className={`${buttonPrimary} aria-disabled:opacity-60 max-md:w-full`}>
				{pending ? "Subscribing…" : "Subscribe"}
			</button>
		</form>
	);
}
