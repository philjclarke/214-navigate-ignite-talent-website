import type { FC } from "react";
import type { Content } from "@prismicio/client";
import { getPreviewRef } from "@prismicio/next";
import type { SliceComponentProps } from "@prismicio/react";
import { CampaignPicker } from "@/components/CampaignPicker";
import { getOffers } from "@/lib/get-catalogue";
import { isTestMode } from "@/lib/mailer";

export type CampaignPlannerProps = SliceComponentProps<Content.CampaignPlannerSlice>;

/** Campaign components to choose from, then an enquiry that carries the plan. */
const CampaignPlanner: FC<CampaignPlannerProps> = async ({ slice }) => {
	const { groups, checks_heading, checks, enquiry_heading } = slice.primary;
	return (
		<div data-slice-type={slice.slice_type} data-slice-variation={slice.variation}>
			<CampaignPicker
				groups={groups.map(({ name, note, components }) => ({
					name: name ?? "",
					note,
					components: components.flatMap((component) => component.name ?? []),
				}))}
				checksHeading={checks_heading}
				checks={checks.flatMap(({ text }) => text ?? [])}
				enquiryHeading={enquiry_heading}
				offers={await getOffers(await getPreviewRef())}
				test={isTestMode("enquiry")}
			/>
		</div>
	);
};

export default CampaignPlanner;
