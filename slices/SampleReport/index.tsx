import type { FC } from "react";
import type { Content } from "@prismicio/client";
import { PrismicRichText, type SliceComponentProps } from "@prismicio/react";
import { section } from "@/components/styles";

export type SampleReportProps = SliceComponentProps<Content.SampleReportSlice>;

const BLANK_ROWS = [1, 2, 3, 4];

/** The layout of a report, left blank so nothing reads as a result. */
const SampleReport: FC<SampleReportProps> = ({ slice }) => {
	const { heading, text, columns } = slice.primary;
	return (
		<div data-slice-type={slice.slice_type} data-slice-variation={slice.variation} className="border-t border-ink/15">
			<section className={section}>
				<h2 className="type-heading">{heading}</h2>
				<div className="mt-4 max-w-[56ch]">
					<PrismicRichText field={text} />
				</div>
				<div
					role="region"
					aria-label={heading ?? undefined}
					tabIndex={0}
					className="mt-8 overflow-x-auto focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink"
				>
					<table className="w-full min-w-xl table-fixed border-2 border-ink bg-white text-left">
						<thead>
							<tr className="border-b-2 border-ink">
								{columns.map(({ name }) => (
									<th key={name} scope="col" className="px-4 py-3 font-semibold">
										{name}
									</th>
								))}
							</tr>
						</thead>
						<tbody>
							{BLANK_ROWS.map((row) => (
								<tr key={row} className="border-b border-ink/15">
									{columns.map(({ name }) => (
										<td key={name} className="h-13 border-r border-ink/15 last:border-r-0" />
									))}
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</section>
		</div>
	);
};

export default SampleReport;
