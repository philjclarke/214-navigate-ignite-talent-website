import type { FC } from "react";
import type { Content } from "@prismicio/client";
import { getPreviewRef } from "@prismicio/next";
import type { SliceComponentProps } from "@prismicio/react";
import { EnquiryForm } from "@/components/EnquiryForm";
import { section } from "@/components/styles";
import { getOffers } from "@/lib/get-catalogue";
import { isTestMode } from "@/lib/mailer";

export type EnquiryPanelProps = SliceComponentProps<Content.EnquiryPanelSlice>;

/** The enquiry form, to close a page. */
const EnquiryPanel: FC<EnquiryPanelProps> = async ({ slice }) => (
	<div data-slice-type={slice.slice_type} data-slice-variation={slice.variation} className="bg-mist print:hidden">
		<section className={`${section} grid gap-10 lg:grid-cols-12 lg:gap-6`}>
			<h2 className="type-heading lg:col-span-5">{slice.primary.heading}</h2>
			<div className="lg:col-span-6 lg:col-start-7">
				<EnquiryForm offers={await getOffers(await getPreviewRef())} test={isTestMode("enquiry")} />
			</div>
		</section>
	</div>
);

export default EnquiryPanel;
