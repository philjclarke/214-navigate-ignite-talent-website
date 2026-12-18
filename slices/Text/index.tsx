import { FC } from "react";
import { Content } from "@prismicio/client";
import { PrismicRichText, SliceComponentProps } from "@prismicio/react";

export type TextProps = SliceComponentProps<Content.TextSlice>;

const Text: FC<TextProps> = ({ slice }) => {
	return (
		<section
			data-slice-type={slice.slice_type}
			data-slice-variation={slice.variation}
			className="prose-ignite mx-auto max-w-7xl px-6 py-12"
		>
			<div className="max-w-[68ch] space-y-5 text-lg">
				<PrismicRichText field={slice.primary.text} />
			</div>
		</section>
	);
};

export default Text;
