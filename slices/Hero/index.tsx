import type { FC } from "react";
import { isFilled, type Content } from "@prismicio/client";
import { getPreviewRef, PrismicNextLink } from "@prismicio/next";
import { PrismicRichText, PrismicText, type SliceComponentProps } from "@prismicio/react";
import { CardAction } from "@/components/CardAction";
import { Photo } from "@/components/Photo";
import { buttonPrimary, buttonSecondary, card, cardLink, container, gradientLine, openingSpace, section } from "@/components/styles";
import { getLivePaths, isLive } from "@/lib/get-site-nav";

export type HeroProps = SliceComponentProps<Content.HeroSlice>;
type Variation<Name> = { slice: Extract<HeroProps["slice"], { variation: Name }> };

const Hero: FC<HeroProps> = ({ slice }) =>
	slice.variation === "page" ? <PageHero slice={slice} /> : <HomeHero slice={slice} />;

export default Hero;

/** The opening of any page but the home page. */
function PageHero({ slice }: Variation<"page">) {
	return (
		<section
			data-slice-type={slice.slice_type}
			data-slice-variation={slice.variation}
			className={`${container} ${openingSpace}`}
		>
			<h1 className="max-w-[18ch] type-title">
				<PrismicText field={slice.primary.heading} />
			</h1>
			<span aria-hidden className={`mt-7 ${gradientLine}`} />
			{isFilled.richText(slice.primary.text) && (
				<p className="mt-8 max-w-[48ch] type-lead">
					<PrismicText field={slice.primary.text} />
				</p>
			)}
		</section>
	);
}

/**
 * The home page: the promise beside a portrait, then the buyer choices. On a
 * phone the choices come before the portrait. Anything that links to an
 * unpublished page is left out, and the second action then leads.
 */
async function HomeHero({ slice }: Variation<"default">) {
	const { eyebrow, heading, text, primary_action, secondary_action, image, image_brief, choices_heading, choices_text } =
		slice.primary;
	const live = await getLivePaths(await getPreviewRef());
	const actions = [primary_action, secondary_action].filter((action) => isLive(action, live));
	// A home page last saved before this field existed has no `choices` at all.
	const choices = (slice.primary.choices ?? []).filter(({ link }) => isLive(link, live));

	return (
		<div data-slice-type={slice.slice_type} data-slice-variation={slice.variation} className="flex flex-col">
			{/* On a phone this box dissolves, so the portrait can follow the choices. */}
			<section className="contents lg:mx-auto lg:grid lg:w-full lg:max-w-7xl lg:grid-cols-12 lg:gap-x-6 lg:px-6 lg:pt-8 lg:pb-28">
				<div className="px-5 pt-10 pb-16 md:px-6 md:pb-28 lg:col-span-7 lg:p-0">
					{isFilled.keyText(eyebrow) && <p className="mb-5 font-semibold">{eyebrow}</p>}
					<h1 className="type-display">
						<PrismicText field={heading} />
					</h1>
					<span aria-hidden className={`mt-6 ${gradientLine}`} />
					{isFilled.richText(text) && (
						<p className="mt-6 max-w-[40ch] type-lead">
							<PrismicText field={text} />
						</p>
					)}
					{actions.length > 0 && (
						<div className="mt-8 flex flex-wrap gap-4">
							{actions.map((action, index) => (
								<PrismicNextLink
									key={action.text}
									field={action}
									className={`${index === 0 ? buttonPrimary : buttonSecondary} max-md:w-full`}
								/>
							))}
						</div>
					)}
				</div>

				<div className="px-5 py-16 max-lg:order-last md:px-6 md:py-28 lg:col-span-5 lg:p-0">
					<Photo
						field={image}
						brief={image_brief}
						shape="portrait"
						priority
						sizes="(min-width: 1024px) 32rem, 100vw"
						className="lg:aspect-auto lg:h-full lg:min-h-96"
					/>
				</div>
			</section>

			{choices.length > 0 && (
				<div className="bg-mist">
					<section className={section}>
						<div className="grid gap-x-6 gap-y-4 lg:grid-cols-12 lg:items-end">
							<h2 className="type-heading lg:col-span-5">{choices_heading}</h2>
							<div className="max-w-[64ch] lg:col-span-7">
								<PrismicRichText field={choices_text} />
							</div>
						</div>
						<ul className="mt-10 grid gap-5 sm:grid-cols-2 md:mt-12 lg:grid-cols-4 lg:gap-6">
							{choices.map(({ link, text: description }) => (
								<li key={link.text} className={card}>
									<h3 className="type-subheading">
										<PrismicNextLink field={link} className={cardLink} />
									</h3>
									<p className="mt-3">{description}</p>
									<CardAction>See campaigns</CardAction>
								</li>
							))}
						</ul>
					</section>
				</div>
			)}
		</div>
	);
}
