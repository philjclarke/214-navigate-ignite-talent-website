import type { FC } from "react";
import type { Content } from "@prismicio/client";
import type { SliceComponentProps } from "@prismicio/react";
import { SubscribeForm } from "@/components/SubscribeForm";
import { section } from "@/components/styles";
import { isTestMode } from "@/lib/mailer";

export type SubscribeProps = SliceComponentProps<Content.SubscribeSlice>;

/** The Observatory sign-up form, to close a page. */
const Subscribe: FC<SubscribeProps> = ({ slice }) => (
	<div data-slice-type={slice.slice_type} data-slice-variation={slice.variation} className="bg-mist print:hidden">
		<section className={`${section} grid gap-10 lg:grid-cols-12 lg:gap-6`}>
			<h2 className="type-heading lg:col-span-5">{slice.primary.heading}</h2>
			<div className="lg:col-span-6 lg:col-start-7">
				<SubscribeForm test={isTestMode("subscribe")} />
			</div>
		</section>
	</div>
);

export default Subscribe;
