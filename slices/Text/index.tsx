import { FC } from "react";
import { Content } from "@prismicio/client";
import { PrismicRichText, SliceComponentProps } from "@prismicio/react";
import { divider, section } from "@/components/styles";

export type TextProps = SliceComponentProps<Content.TextSlice>;

const Text: FC<TextProps> = ({ slice }) => {
	return (
		<div data-slice-type={slice.slice_type} data-slice-variation={slice.variation} className={divider}>
			<section className={`prose-ignite ${section}`}>
				<div className="max-w-[65ch] space-y-5">
					<PrismicRichText field={slice.primary.text} />
				</div>
			</section>
		</div>
	);
};

export default Text;
