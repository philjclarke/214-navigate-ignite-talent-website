import { FC } from "react";
import { Content, isFilled } from "@prismicio/client";
import { PrismicText, SliceComponentProps } from "@prismicio/react";
import { PrismicNextLink } from "@prismicio/next";
import { buttonPrimary, buttonSecondary, container, gradientLine, section } from "@/components/styles";

export type HeroProps = SliceComponentProps<Content.HeroSlice>;

const Hero: FC<HeroProps> = ({ slice }) => {
	if (slice.variation === "page") {
		return (
			<section
				data-slice-type={slice.slice_type}
				data-slice-variation={slice.variation}
				className={`${container} pt-10 pb-14 md:pt-14 md:pb-20`}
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

	const { eyebrow, heading, text, primary_action, secondary_action } =
		slice.primary;

	return (
		<section
			data-slice-type={slice.slice_type}
			data-slice-variation={slice.variation}
			className={section}
		>
			{isFilled.keyText(eyebrow) && <p className="mb-5 font-semibold">{eyebrow}</p>}
			<h1 className="max-w-[14ch] type-display">
				<PrismicText field={heading} />
			</h1>
			<span aria-hidden className={`mt-8 ${gradientLine}`} />
			{isFilled.richText(text) && (
				<p className="mt-8 max-w-[40ch] type-lead">
					<PrismicText field={text} />
				</p>
			)}
			{(isFilled.link(primary_action) || isFilled.link(secondary_action)) && (
				<div className="mt-10 flex flex-wrap gap-4">
					{isFilled.link(primary_action) && (
						<PrismicNextLink field={primary_action} className={buttonPrimary} />
					)}
					{isFilled.link(secondary_action) && (
						<PrismicNextLink field={secondary_action} className={buttonSecondary} />
					)}
				</div>
			)}
		</section>
	);
};

export default Hero;
