import { Suspense, type FC } from "react";
import type { Content } from "@prismicio/client";
import { getPreviewRef } from "@prismicio/next";
import type { SliceComponentProps } from "@prismicio/react";
import { StoryPlayer, StoryPlayerForProduct } from "@/components/StoryPlayer";
import { section } from "@/components/styles";
import { getOffers, getStories } from "@/lib/get-catalogue";

export type StudentStoriesProps = SliceComponentProps<Content.StudentStoriesSlice>;

/** The clickable stories. ?product= in the address opens the one for that product. */
const StudentStories: FC<StudentStoriesProps> = async ({ slice }) => {
	const ref = await getPreviewRef();
	const [stories, offers] = await Promise.all([getStories(ref), getOffers(ref)]);
	if (stories.length === 0) return null;
	const products = offers.flatMap(({ id, market, name }) => (market ? [{ id, market, name }] : []));

	return (
		<div data-slice-type={slice.slice_type} data-slice-variation={slice.variation} className={`${section} pt-0! md:pt-0!`}>
			{slice.primary.heading && <h2 className="mb-8 type-heading">{slice.primary.heading}</h2>}
			<Suspense fallback={<StoryPlayer stories={stories} />}>
				<StoryPlayerForProduct stories={stories} products={products} />
			</Suspense>
		</div>
	);
};

export default StudentStories;
