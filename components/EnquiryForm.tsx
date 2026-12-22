"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { submitEnquiry } from "@/app/contact/actions";
import { buttonPrimary, textLink } from "@/components/styles";
import { HELP, MARKET_OPTIONS, MARKETING_WORDING, type EnquiryState, type Offer } from "@/lib/enquiry/options";

/*
 * The enquiry form, on /contact and at the end of each product page. Market
 * and product start on what the buyer was looking at and can be changed.
 * Errors show in a summary that takes focus, and beside each field. Answers
 * stay in place whenever something goes wrong.
 */

const control =
	"mt-2 block w-full border-2 border-ink/50 bg-white px-4 py-3 text-base leading-6 focus-visible:border-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink aria-invalid:border-error";
const select = `${control} select-arrow`;
const ORDER = ["market", "product", "name", "email", "organisation"];

type Props = {
	offers: Offer[];
	market?: string;
	product?: string;
	/** Campaign components to send with the enquiry. */
	plan?: string;
};

export function EnquiryForm({ offers, market: startMarket, product: startProduct, plan }: Props) {
	const [state, action, pending] = useActionState<EnquiryState, FormData>(submitEnquiry, { status: "idle" });
	const values: Record<string, string> = "values" in state ? state.values : {};
	const errors = state.status === "invalid" ? state.errors : {};

	const startOffer = offers.find((offer) => offer.id === startProduct);
	const [market, setMarket] = useState(values.market ?? startOffer?.market ?? startMarket ?? "");
	const [product, setProduct] = useState(values.product ?? startOffer?.id ?? "");
	const offer = offers.find((o) => o.id === product);

	// One id for this visit to the form, so a double click or retry is the same enquiry.
	const id = useRef<string | null>(null);
	const message = useRef<HTMLDivElement>(null);
	useEffect(() => {
		if (state.status !== "idle") message.current?.focus();
	}, [state]);

	if (state.status === "sent") {
		return (
			<div ref={message} tabIndex={-1} role="status" className="border-2 border-ink bg-white p-6 focus:outline-none md:p-8">
				{state.test && (
					<p className="mb-5 border-b border-ink/15 pb-5">
						<strong>Test mode: nothing was sent.</strong> Once the form is live, buyers will see this:
					</p>
				)}
				<p className="type-subheading">
					Thanks. We’ve received your enquiry{state.product && ` about ${state.product}`}.
				</p>
				<p className="mt-3 wrap-anywhere">A member of the team will contact you at {state.email}.</p>
			</div>
		);
	}

	const field = (name: string, hint?: boolean) => ({
		id: name,
		name,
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
				data.set("enquiry_id", id.current);
				data.set("page", location.pathname + location.search);
				data.set("referrer", previousPage());
				startTransition(() => action(data));
			}}
			className="space-y-6"
		>
			{state.status === "failed" && (
				<div ref={message} tabIndex={-1} role="alert" className="border-2 border-error bg-white p-5 focus:outline-none">
					<p className="font-semibold">We couldn’t send your enquiry. Your answers are still here. Please try again.</p>
				</div>
			)}
			{state.status === "invalid" && (
				<div ref={message} tabIndex={-1} role="alert" className="border-2 border-error bg-white p-5 focus:outline-none">
					<p className="type-subheading">There is a problem</p>
					<ul className="mt-3 space-y-1">
						{ORDER.filter((name) => errors[name]).map((name) => (
							<li key={name}>
								<a href={`#${name}`} className={`${textLink} text-error`}>
									{errors[name]}
								</a>
							</li>
						))}
					</ul>
				</div>
			)}

			<div aria-hidden className="hidden">
				<label>
					Leave this empty
					<input type="text" name="website" tabIndex={-1} autoComplete="off" />
				</label>
			</div>

			{plan && <input type="hidden" name="plan" value={plan} />}

			<Field name="market" label="Market" error={errors.market}>
				<select
					{...field("market")}
					className={select}
					required
					value={market}
					onChange={(event) => {
						setMarket(event.target.value);
						// Keep the product only if it belongs to the new market.
						if (offer?.market && offer.market !== event.target.value) setProduct("");
					}}
				>
					<option value="" disabled>
						Choose one
					</option>
					{[...MARKET_OPTIONS, HELP].map((option) => (
						<option key={option.value} value={option.value}>
							{option.label}
						</option>
					))}
				</select>
			</Field>

			<Field name="product" label="Product" error={errors.product}>
				<select
					{...field("product")}
					className={select}
					required
					value={product}
					onChange={(event) => {
						setProduct(event.target.value);
						const chosen = offers.find((o) => o.id === event.target.value);
						if (chosen?.market) setMarket(chosen.market);
					}}
				>
					<option value="" disabled>
						Choose one
					</option>
					<option value={HELP.value}>{HELP.label}</option>
					{offers
						.filter((o) => o.market === null)
						.map((item) => (
							<option key={item.id} value={item.id}>
								{item.name}
							</option>
						))}
					{MARKET_OPTIONS.map((group) => {
						const items = offers.filter((o) => o.market === group.value);
						return items.length === 0 ? null : (
							<optgroup key={group.value} label={group.label}>
								{items.map((item) => (
									<option key={item.id} value={item.id}>
										{item.name}
									</option>
								))}
							</optgroup>
						);
					})}
				</select>
			</Field>

			<Field name="answer" label={offer?.question ?? "What would you like to achieve?"} optional hint="Please leave out student details.">
				<textarea {...field("answer", true)} rows={4} defaultValue={values.answer} />
			</Field>

			<Field name="timing" label="When do you need this?" optional>
				<input {...field("timing")} type="text" defaultValue={values.timing} />
			</Field>

			<Field name="name" label="Your name" error={errors.name}>
				<input {...field("name")} type="text" required autoComplete="name" defaultValue={values.name} />
			</Field>

			<Field name="email" label="Work email" error={errors.email}>
				<input {...field("email")} type="email" required autoComplete="email" spellCheck={false} defaultValue={values.email} />
			</Field>

			<Field name="organisation" label="Organisation" error={errors.organisation}>
				<input {...field("organisation")} type="text" required autoComplete="organization" defaultValue={values.organisation} />
			</Field>

			<label className="flex gap-3 border-t border-ink/15 pt-6">
				<input type="checkbox" name="marketing" value="yes" defaultChecked={values.marketing === "yes"} className="mt-1 size-5 shrink-0 accent-ink" />
				<span>
					{MARKETING_WORDING.text} <span className="text-ink/75">(optional)</span>
				</span>
			</label>

			<p className="type-caption">Test mode: this form doesn’t send anything yet.</p>

			<button type="submit" aria-disabled={pending} className={`${buttonPrimary} aria-disabled:opacity-60 max-md:w-full`}>
				{pending ? "Sending…" : "Request a proposal"}
			</button>
		</form>
	);
}

type FieldProps = { name: string; label: string; error?: string; optional?: boolean; hint?: string; children: ReactNode };

function Field({ name, label, error, optional, hint, children }: FieldProps) {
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
			{error && (
				<p id={`${name}-error`} className="mt-1 font-semibold text-error">
					{error}
				</p>
			)}
			{children}
		</div>
	);
}

/** The page that linked here: a path on this site, or another site's name. */
function previousPage() {
	try {
		const url = new URL(document.referrer);
		return url.origin === location.origin ? url.pathname : url.hostname;
	} catch {
		return "";
	}
}
