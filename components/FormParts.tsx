import type { ReactNode, Ref } from "react";
import { textLink } from "@/components/styles";

/* The parts every form shares: its fields, its messages and the hidden bot check. */

export const control =
	"mt-2 block w-full border-2 border-ink/50 bg-white px-4 py-3 text-base leading-6 focus-visible:border-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink aria-invalid:border-error";

type FieldProps = { name: string; label: string; error?: string; optional?: boolean; hint?: string; children: ReactNode };

export function Field({ name, label, error, optional, hint, children }: FieldProps) {
	return (
		<div>
			<label htmlFor={name} className="block font-semibold">
				{label} {optional && <span className="font-normal text-ink/75">(optional)</span>}
			</label>
			{hint && (
				<p id={`${name}-hint`} className="mt-1 text-base leading-6 text-ink/75">
					{hint}
				</p>
			)}
			<FieldError name={name} error={error} />
			{children}
		</div>
	);
}

export function FieldError({ name, error }: { name: string; error?: string }) {
	if (!error) return null;
	return (
		<p id={`${name}-error`} className="mt-1 font-semibold text-error">
			{error}
		</p>
	);
}

type Message = { ref: Ref<HTMLDivElement>; children: ReactNode };

/** Something went wrong. Takes focus through `ref`. */
export function FormAlert({ ref, children }: Message) {
	return (
		<div ref={ref} tabIndex={-1} role="alert" className="border-2 border-error bg-white p-5 focus:outline-none">
			{children}
		</div>
	);
}

/** Every error, in the order of the fields, each linked to its field. */
export function ErrorSummary({ ref, errors, order }: { ref: Ref<HTMLDivElement>; errors: Partial<Record<string, string>>; order: string[] }) {
	return (
		<FormAlert ref={ref}>
			<p className="type-subheading">There is a problem</p>
			<ul className="mt-3 space-y-1">
				{order
					.filter((name) => errors[name])
					.map((name) => (
						<li key={name}>
							<a href={`#${name}`} className={`${textLink} text-error`}>
								{errors[name]}
							</a>
						</li>
					))}
			</ul>
		</FormAlert>
	);
}

/** The form was accepted. Takes focus through `ref`. */
export function FormDone({ ref, test, audience, children }: Message & { test: boolean; audience: string }) {
	return (
		<div ref={ref} tabIndex={-1} role="status" className="border-2 border-ink bg-white p-6 focus:outline-none md:p-8">
			{test && (
				<p className="mb-5 border-b border-ink/15 pb-5">
					<strong>Test mode: nothing was sent.</strong> Once the form is live, {audience} will see this:
				</p>
			)}
			{children}
		</div>
	);
}

/** A field people can't see. Anything in it came from a bot. */
export function BotCheck() {
	return (
		<div aria-hidden className="hidden">
			<label>
				Leave this empty
				<input type="text" name="website" tabIndex={-1} autoComplete="off" />
			</label>
		</div>
	);
}
