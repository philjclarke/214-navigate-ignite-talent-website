import type { FC } from "react";
import { asText, type Content } from "@prismicio/client";
import { getPreviewRef } from "@prismicio/next";
import type { SliceComponentProps } from "@prismicio/react";
import { ExampleFilter } from "@/components/ExampleFilter";
import { section } from "@/components/styles";
import { getCatalogue } from "@/lib/get-catalogue";

export type ExampleLibraryProps = SliceComponentProps<Content.ExampleLibrarySlice>;

/** Every published product's worked example, taken from the product itself. */
const ExampleLibrary: FC<ExampleLibraryProps> = async ({ slice }) => {
	const groups = await getCatalogue(await getPreviewRef());
	const examples = groups.flatMap((group) =>
		group.products.map(({ url, data }) => ({
			href: url ?? "/",
			market: group.name,
			product: data.name ?? "",
			text: asText(data.example),
		})),
	);

	return (
		<div data-slice-type={slice.slice_type} data-slice-variation={slice.variation} className="bg-mist">
			<section className={section}>
				<h2 className={slice.primary.heading ? "mb-8 type-heading" : "sr-only"}>{slice.primary.heading || "Examples"}</h2>
				<ExampleFilter examples={examples} markets={groups.map((group) => group.name)} />
			</section>
		</div>
	);
};

export default ExampleLibrary;
