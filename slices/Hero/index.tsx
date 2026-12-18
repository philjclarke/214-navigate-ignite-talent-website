import { FC } from "react";
import { Content, isFilled } from "@prismicio/client";
import { PrismicText, SliceComponentProps } from "@prismicio/react";
import { PrismicNextLink } from "@prismicio/next";

export type HeroProps = SliceComponentProps<Content.HeroSlice>;

const Hero: FC<HeroProps> = ({ slice }) => {
	const { eyebrow, heading, text, primary_action, secondary_action } =
		slice.primary;

	return (
		<section
			data-slice-type={slice.slice_type}
			data-slice-variation={slice.variation}
			className="mx-auto max-w-7xl px-6 py-16 md:py-28"
		>
			{isFilled.keyText(eyebrow) && (
				<p className="mb-6 flex items-center gap-4 text-sm font-semibold tracking-[0.2em] uppercase">
					{eyebrow}
					<span aria-hidden className="h-0.5 w-16 bg-brand-gradient" />
				</p>
			)}
			<h1 className="max-w-[14ch] text-5xl leading-[0.95] font-black tracking-tight text-balance md:text-7xl lg:text-8xl">
				<PrismicText field={heading} />
			</h1>
			{isFilled.richText(text) && (
				<p className="mt-8 max-w-[40ch] text-xl text-ink/80 md:text-2xl">
					<PrismicText field={text} />
				</p>
			)}
			{(isFilled.link(primary_action) || isFilled.link(secondary_action)) && (
				<div className="mt-10 flex flex-wrap gap-4">
					{isFilled.link(primary_action) && (
						<PrismicNextLink
							field={primary_action}
							className="inline-flex items-center bg-ink px-6 py-4 font-semibold text-white focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink"
						/>
					)}
					{isFilled.link(secondary_action) && (
						<PrismicNextLink
							field={secondary_action}
							className="inline-flex items-center border-2 border-ink px-6 py-4 font-semibold focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink"
						/>
					)}
				</div>
			)}
		</section>
	);
};

export default Hero;
