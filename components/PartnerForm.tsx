"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import { BotCheck, control, ErrorSummary, Field, FormAlert, FormDone } from "@/components/FormParts";
import { buttonPrimary } from "@/components/styles";
import { applyToPartner } from "@/lib/partner/actions";
import { PARTNER_FIELDS, type PartnerField, type PartnerState } from "@/lib/partner/options";

/** Apply to become a strategic partner. A person reviews it: the form never promises a place. */
export function PartnerForm({ test }: { test: boolean }) {
	const [state, action, pending] = useActionState<PartnerState, FormData>(applyToPartner, { status: "idle" });
	const errors = state.status === "invalid" ? state.errors : {};

	// One id for this visit to the form, so a double click or retry is the same application.
	const id = useRef<string | null>(null);
	const message = useRef<HTMLDivElement>(null);
	useEffect(() => {
		if (state.status !== "idle") message.current?.focus();
	}, [state]);

	if (state.status === "sent") {
		return (
			<FormDone ref={message} test={state.test} audience="applicants">
				<p className="type-subheading wrap-anywhere">Thanks. We’ve received the application from {state.organisation}.</p>
				<p className="mt-3 wrap-anywhere">
					We’ll review it and reply to {state.email}. Applying doesn’t guarantee a place.
				</p>
			</FormDone>
		);
	}

	const field = (name: PartnerField, hint?: boolean) => ({
		id: name,
		name,
		required: true,
		maxLength: PARTNER_FIELDS[name].max,
		"aria-invalid": errors[name] ? true : undefined,
		"aria-describedby": [errors[name] && `${name}-error`, hint && `${name}-hint`].filter(Boolean).join(" ") || undefined,
		className: control,
	});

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
				startTransition(() => action(data));
			}}
			className="space-y-6"
		>
			{state.status === "failed" && (
				<FormAlert ref={message}>
					<p className="font-semibold">We couldn’t send your application. Your answers are still here. Please try again.</p>
				</FormAlert>
			)}
			{state.status === "invalid" && <ErrorSummary ref={message} errors={errors} order={Object.keys(PARTNER_FIELDS)} />}
			<BotCheck />

			<Field name="organisation" label="Organisation" error={errors.organisation}>
				<input {...field("organisation")} type="text" autoComplete="organization" />
			</Field>
			<Field name="sector" label="Sector" error={errors.sector}>
				<input {...field("sector")} type="text" />
			</Field>
			<Field name="name" label="Your name" error={errors.name}>
				<input {...field("name")} type="text" autoComplete="name" />
			</Field>
			<Field name="email" label="Work email" error={errors.email}>
				<input {...field("email")} type="email" autoComplete="email" spellCheck={false} />
			</Field>
			<Field name="benefit" label="How would students benefit?" error={errors.benefit} hint="Please leave out student details.">
				<textarea {...field("benefit", true)} rows={4} />
			</Field>
			<Field name="contribution" label="What would you contribute?" error={errors.contribution}>
				<textarea {...field("contribution")} rows={4} />
			</Field>

			{test && <p className="type-caption">Test mode: this form doesn’t send anything yet.</p>}

			<button type="submit" aria-disabled={pending} className={`${buttonPrimary} aria-disabled:opacity-60 max-md:w-full`}>
				{pending ? "Sending…" : "Send application"}
			</button>
		</form>
	);
}
