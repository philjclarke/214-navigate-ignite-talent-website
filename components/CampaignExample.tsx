import type { ProductDocument } from "@/prismicio-types";

/**
 * One campaign from start to finish, beside a product's opening: what the
 * student does at each step, then what the buyer gets.
 */
export function CampaignExample({ product }: { product: ProductDocument }) {
	const { campaign_title: title, campaign_steps: steps, campaign_result: result } = product.data;

	return (
		<section aria-labelledby="campaign-example" className="border-2 border-ink bg-white">
			<div className="p-6 md:p-8">
				<p className="type-caption font-semibold">Illustrative example</p>
				<h2 id="campaign-example" className="mt-1 type-subheading">
					{title}
				</h2>
				<ol className="mt-5 divide-y divide-ink/15 border-t border-ink/15">
					{steps.map((step, index) => (
						<li key={index} className="flex gap-4 py-4 last:pb-0">
							<span aria-hidden className="w-5 shrink-0 font-heading text-2xl leading-7 font-black">
								{index + 1}
							</span>
							<div>
								<h3 className="font-bold">{step.title}</h3>
								<p className="mt-0.5 text-base leading-6">{step.text}</p>
							</div>
						</li>
					))}
				</ol>
			</div>
			<div className="bg-ink px-6 py-5 text-white md:px-8">
				<h3 className="font-bold">What you see</h3>
				<p className="mt-0.5 text-base leading-6">{result}</p>
			</div>
		</section>
	);
}
