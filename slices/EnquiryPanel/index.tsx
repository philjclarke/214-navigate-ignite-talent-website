import type { FC } from "react";
import type { Content } from "@prismicio/client";
import { getPreviewRef } from "@prismicio/next";
import type { SliceComponentProps } from "@prismicio/react";
import { EnquirySection } from "@/components/EnquirySection";
import { getOffers } from "@/lib/get-catalogue";

export type EnquiryPanelProps = SliceComponentProps<Content.EnquiryPanelSlice>;

/** The enquiry form, to close a page. */
const EnquiryPanel: FC<EnquiryPanelProps> = async ({ slice }) => (
	<div data-slice-type={slice.slice_type} data-slice-variation={slice.variation}>
		<EnquirySection heading={slice.primary.heading} offers={await getOffers(await getPreviewRef())} />
	</div>
);

export default EnquiryPanel;
