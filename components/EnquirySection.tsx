import { EnquiryForm } from "@/components/EnquiryForm";
import { EnquiryIntro } from "@/components/EnquiryIntro";
import { section } from "@/components/styles";
import type { Offer } from "@/lib/enquiry/options";
import { isTestMode } from "@/lib/mailer";

type Props = {
	heading: string | null;
	offers: Offer[];
	/** What the buyer is looking at, which the form starts on. */
	market?: string;
	product?: string;
	/** The product is a package with a set price. */
	priced?: boolean;
};

/** The enquiry form, to close a page. */
export function EnquirySection({ heading, offers, market, product, priced }: Props) {
	return (
		<div className="bg-mist print:hidden">
			<section className={`${section} grid gap-10 lg:grid-cols-12 lg:gap-6`}>
				<div className="lg:col-span-5">
					<h2 className="type-heading">{heading}</h2>
					<EnquiryIntro lead={!product} priced={priced} />
				</div>
				<div className="lg:col-span-6 lg:col-start-7">
					<EnquiryForm key={`${market}:${product}`} offers={offers} test={isTestMode("enquiry")} market={market} product={product} />
				</div>
			</section>
		</div>
	);
}
