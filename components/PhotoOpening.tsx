import type { ReactNode } from "react";
import type { ImageFieldImage } from "@prismicio/client";
import { PrismicNextImage } from "@prismicio/next";
import type { MarketDocumentData } from "@/prismicio-types";
import { container } from "@/components/styles";

/*
 * Where the photo is held when its sides are cropped. Written out in full so
 * Tailwind finds them. Faces are usually in the top half, so the crop favours it.
 */
const focus: Record<NonNullable<MarketDocumentData["photo_focus"]>, string> = {
	Left: "object-[0%_30%]",
	"Left of centre": "object-[25%_30%]",
	Centre: "object-[50%_30%]",
	"Right of centre": "object-[75%_30%]",
	Right: "object-[100%_30%]",
};

type Props = {
	name: string | null;
	headline: string | null;
	photo: ImageFieldImage;
	keep: MarketDocumentData["photo_focus"];
	/** Sits inside, so the photo can run right up to the menu. */
	breadcrumbs: ReactNode;
	children: ReactNode;
};

/**
 * The opening of a market page that has a photo. An ordinary rectangular photo
 * runs to the edge of the screen, cut at the angle of the logo's arrow, with a
 * shard of the gradient beside it. On a phone it sits under the words.
 */
export function PhotoOpening({ name, headline, photo, keep, breadcrumbs, children }: Props) {
	return (
		<div data-photo-opening className="relative overflow-hidden lg:min-h-[42rem]">
			<div className="relative z-10">{breadcrumbs}</div>
			<div className={`${container} relative z-10 pt-10 pb-10 md:pt-14 lg:pb-28`}>
				<div data-words className="lg:max-w-[26rem] xl:max-w-[36rem]">
					<h1 className="type-title">{name}</h1>
					<p className="mt-6 max-w-[24ch] type-heading font-medium!">{headline}</p>
					<div className="mt-5 max-w-[40ch] type-lead">{children}</div>
				</div>
			</div>
			<div className="relative h-80 sm:h-[28rem] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[54%] print:hidden">
				<div
					aria-hidden
					className="absolute inset-0 bg-[linear-gradient(160deg,var(--color-brand-violet),var(--color-brand-pink)_45%,var(--color-brand-orange))] [clip-path:polygon(0_22%,100%_0,100%_100%,0_100%)] lg:[clip-path:polygon(40%_0,100%_0,100%_100%,0_100%)]"
				/>
				<div className="absolute inset-0 [clip-path:polygon(0_34%,100%_3%,100%_100%,0_100%)] lg:[clip-path:polygon(43%_0,100%_0,100%_100%,17%_100%)]">
					<PrismicNextImage
						field={photo}
						// Without alt text in Prismic the image would have no alt attribute.
						fallbackAlt=""
						imgixParams={{ sat: -100 }}
						fill
						priority
						sizes="(min-width: 1024px) 60vw, 100vw"
						className={`object-cover contrast-115 ${focus[keep ?? "Centre"]}`}
					/>
				</div>
			</div>
		</div>
	);
}
