import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CardAction } from "@/components/CardAction";
import { Photo } from "@/components/Photo";
import {
	buttonOnInk,
	buttonPrimary,
	buttonSecondary,
	card,
	cardLink,
	container,
	gradientLine,
	section,
	textLink,
} from "@/components/styles";

/*
 * The design basics every page is built from. Lives in code, not Prismic,
 * and is kept out of search engines. It uses the shared styles themselves, so
 * it always shows what the site does.
 */

export const metadata: Metadata = {
	title: "Design basics | Ignite Talent",
	robots: { index: false, follow: false },
};

export default function BrandPage() {
	return (
		<>
			<header className={`${container} pt-14 md:pt-20`}>
				<h1 className="type-title">Design basics</h1>
				<span aria-hidden className={`mt-7 ${gradientLine}`} />
				<p className="mt-7 max-w-[48ch] type-lead">
					The headings, cards, buttons and images every Ignite Talent page is built from. The gradient comes from the
					logo. Headings are in Area, the logo’s typeface, and everything else is in Figtree. The navy is a placeholder until the brand’s own is confirmed.
				</p>
			</header>

			<Section id="headings" title="Headings" intro="Each size grows smoothly from phone to desktop.">
				<div className="divide-y divide-ink/15 border-y border-ink/15">
					<TypeRow name="Display" size="42 to 96px" use="The home page">
						<p className="max-w-[14ch] type-display">Talent is everywhere. Opportunity isn’t.</p>
					</TypeRow>
					<TypeRow name="Title" size="34 to 72px" use="The main heading on every other page">
						<p className="type-title">Apprenticeship Candidate Recruitment</p>
					</TypeRow>
					<TypeRow name="Heading" size="30 to 48px" use="Sections within a page">
						<p className="type-heading">Which option fits your vacancy?</p>
					</TypeRow>
					<TypeRow name="Subheading" size="22 to 24px" use="Cards and smaller sections">
						<p className="type-subheading">Course & Department Recruitment</p>
					</TypeRow>
					<TypeRow name="Lead" size="20 to 24px" use="The introduction under a main heading">
						<p className="max-w-[48ch] type-lead">
							Help students check their options quickly, understand what they need and speak to the right admissions team.
						</p>
					</TypeRow>
					<TypeRow name="Body" size="18px" use="Everything else, up to 65 characters a line">
						<p className="max-w-[65ch]">
							Students use Navigate at college to explore careers and prepare for life after education. Ignite Talent gives
							you a way to help them make a decision, practise a skill or take the next step towards a real opportunity.
						</p>
					</TypeRow>
					<TypeRow name="Caption" size="14px" use="Labels, sources and notes">
						<p className="type-caption">Illustrative example</p>
					</TypeRow>
				</div>
			</Section>

			<Section
				id="cards"
				title="Cards"
				intro="One card for markets, products and examples. The whole card is the link, and its last line says where it goes. Information that isn’t a link never uses this style. The gradient runs along the top when a card is hovered, focused or chosen (the second card here)."
				band
			>
				<ul className="grid gap-5 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
					{cards.map((item) => (
						<li key={item.name} className={card} data-selected={item.selected || undefined}>
							<h3 className="type-subheading">
								<a href="#cards" className={cardLink}>
									{item.name}
								</a>
							</h3>
							<p className="mt-3">{item.outcome}</p>
							<div className="mt-6">
								<p className="type-caption font-semibold">Illustrative example</p>
								<p className="mt-1 type-caption">{item.example}</p>
							</div>
							<CardAction>View campaign</CardAction>
						</li>
					))}
				</ul>
			</Section>

			<Section id="buttons" title="Buttons" intro="Dark and solid, with a clear focus outline. One main action in each section.">
				<div className="grid gap-5 md:grid-cols-2 md:gap-6">
					<Example label="Main action, with an alternative beside it">
						<div className="flex flex-wrap gap-4">
							<a href="#buttons" className={buttonPrimary}>
								Build Your Audience
							</a>
							<a href="#buttons" className={buttonSecondary}>
								Explore Our Solutions
							</a>
						</div>
					</Example>
					<Example label="On an ink panel" ink>
						<a href="#buttons" className={buttonOnInk}>
							Request a proposal
						</a>
					</Example>
					<Example label="Keyboard focus">
						<span className={`${buttonPrimary} outline-3 outline-offset-3 outline-ink`}>Request a proposal</span>
					</Example>
					<Example label="A link in text">
						<p>
							Small, specialist or local provider?{" "}
							<a href="#buttons" className={textLink}>
								Request a tailored price
							</a>
						</p>
					</Example>
				</div>
			</Section>

			<Section
				id="images"
				title="Images"
				intro="Three shapes. Photographs always appear in black and white. Until one is supplied, its space shows what’s needed."
			>
				<div className="grid gap-8 md:grid-cols-12 md:gap-6">
					<figure className="md:col-span-4">
						<Photo shape="portrait" brief="A college student in a real working environment" />
						<figcaption className="mt-3 type-caption">Portrait, beside a page’s opening</figcaption>
					</figure>
					<figure className="md:col-span-4">
						<Photo shape="landscape" brief="A tutor and students in a college workshop" />
						<figcaption className="mt-3 type-caption">Landscape, within a page</figcaption>
					</figure>
					<figure className="md:col-span-4">
						<Photo shape="artefact" brief="An open day visit planner, with fictional details" />
						<figcaption className="mt-3 type-caption">Student example, in colour</figcaption>
					</figure>
				</div>
			</Section>

			<Section
				id="colour"
				title="Colour and the gradient"
				intro="Mostly ink on paper. The gradient is for one purposeful line, a progress marker or an active selection, and never for text, buttons or backgrounds."
			>
				<ul className="grid gap-5 sm:grid-cols-3 md:gap-6">
					{colours.map((colour) => (
						<li key={colour.name}>
							<div className={`h-28 border border-ink/15 ${colour.className}`} />
							<p className="mt-3 font-semibold">{colour.name}</p>
							<p className="type-caption">{colour.use}</p>
						</li>
					))}
				</ul>
				<div className="mt-12 grid gap-10 md:grid-cols-2 md:gap-6">
					<div>
						<span aria-hidden className={gradientLine} />
						<p className="mt-4 type-caption">A line under the main heading, once on a page</p>
					</div>
					<div>
						<div aria-hidden className="h-1 bg-ink/15">
							<div className="h-1 w-3/5 bg-brand-gradient" />
						</div>
						<p className="mt-4 type-caption">Progress: step 3 of 5</p>
					</div>
				</div>
			</Section>
		</>
	);
}

/* The names, outcomes and examples are the brief's. */
const cards = [
	{
		name: "Open Day Recruitment",
		outcome: "Give students a reason to make the journey.",
		example:
			"For a Saturday nursing open day, let students build an itinerary around a simulation lab visit and a conversation with a current student.",
	},
	{
		name: "Course & Department Recruitment",
		outcome: "Let students try the subject before they apply.",
		example:
			"A psychology department asks students to spot a flaw in an experiment. A lecturer explains the answer and invites them to a taster session.",
		selected: true,
	},
	{
		name: "Apprenticeship Candidate Recruitment",
		outcome: "Bring your employer clients candidates who understand the role.",
		example:
			"Three employers need digital support apprentices. Students try a helpdesk task, compare workplace locations and choose which vacancy to apply for.",
	},
];

const colours = [
	{ name: "Ink", use: "Text, buttons and dark panels", className: "bg-ink" },
	{ name: "Paper", use: "The page background", className: "bg-paper" },
	{ name: "Mist", use: "Bands that hold white cards", className: "bg-mist" },
];

function Section({ id, title, intro, band = false, children }: { id: string; title: string; intro: string; band?: boolean; children: ReactNode }) {
	return (
		<section id={id} aria-labelledby={`${id}-title`} className={band ? "bg-mist" : undefined}>
			<div className={section}>
				<h2 id={`${id}-title`} className="type-heading">
					{title}
				</h2>
				<p className="mt-4 mb-10 max-w-[65ch] md:mb-12">{intro}</p>
				{children}
			</div>
		</section>
	);
}

function TypeRow({ name, size, use, children }: { name: string; size: string; use: string; children: ReactNode }) {
	return (
		<div className="grid gap-4 py-8 md:grid-cols-12 md:gap-6">
			<div className="type-caption md:col-span-3">
				<p className="font-semibold">{name}</p>
				<p>{size}</p>
				<p>{use}</p>
			</div>
			<div className="min-w-0 md:col-span-9">{children}</div>
		</div>
	);
}

function Example({ label, ink = false, children }: { label: string; ink?: boolean; children: ReactNode }) {
	return (
		<figure className="flex flex-col">
			<div className={`flex min-h-44 flex-1 items-center p-6 md:p-8 ${ink ? "bg-ink text-white" : "border border-ink/15 bg-white"}`}>
				{children}
			</div>
			<figcaption className="mt-3 type-caption">{label}</figcaption>
		</figure>
	);
}
