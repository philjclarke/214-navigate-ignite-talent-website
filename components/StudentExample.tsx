import { isFilled } from "@prismicio/client";
import { PrismicRichText } from "@prismicio/react";
import type { ProductDocument } from "@/prismicio-types";
import { Photo } from "@/components/Photo";

/**
 * Something a student would use, beside a product's opening: a list to tick
 * or choose from, which works, or an approved screenshot. Always labelled
 * illustrative.
 */
export function StudentExample({ product }: { product: ProductDocument }) {
	const { example, example_kind, example_title, example_items, example_image } = product.data;
	const items = example_items.flatMap((item) => item.text ?? []);
	const showList = !isFilled.image(example_image) && items.length > 0;

	return (
		<figure>
			{showList ? (
				<fieldset className="border-2 border-ink bg-white p-6 md:p-8">
					<legend className="sr-only">{example_title}</legend>
					<p aria-hidden className="type-subheading">
						{example_title}
					</p>
					<div className="mt-5 divide-y divide-ink/15 border-t border-ink/15">
						{items.map((item) => (
							<label key={item} className="flex cursor-pointer items-center gap-4 py-3.5">
								<input
									type={example_kind === "Choice" ? "radio" : "checkbox"}
									name={`example-${product.uid}`}
									className="size-6 shrink-0 accent-ink focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink"
								/>
								{item}
							</label>
						))}
					</div>
				</fieldset>
			) : (
				<Photo field={example_image} shape="artefact" sizes="(min-width: 1024px) 32rem, 100vw" />
			)}
			<figcaption className="mt-4">
				<p className="type-caption font-semibold">Illustrative example</p>
				<div className="mt-1 max-w-[56ch] text-base leading-6">
					<PrismicRichText field={example} />
				</div>
			</figcaption>
		</figure>
	);
}
