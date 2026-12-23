import { EnquiryForm } from "@/components/EnquiryForm";
import { section } from "@/components/styles";
import type { Offer } from "@/lib/enquiry/options";
import { isTestMode } from "@/lib/mailer";

type Props = {
	heading: string | null;
	offers: Offer[];
	/** What the buyer is looking at, which the form starts on. */
	market?: string;
	product?: string;
};

/** The enquiry form, to close a page. */
export function EnquirySection({ heading, offers, market, product }: Props) {
	return (
		<div className="bg-mist print:hidden">
			<section className={`${section} grid gap-10 lg:grid-cols-12 lg:gap-6`}>
				<h2 className="type-heading lg:col-span-5">{heading}</h2>
				<div className="lg:col-span-6 lg:col-start-7">
					<EnquiryForm key={`${market}:${product}`} offers={offers} test={isTestMode("enquiry")} market={market} product={product} />
				</div>
			</section>
		</div>
	);
}
