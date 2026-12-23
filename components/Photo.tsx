import { isFilled, type ImageFieldImage } from "@prismicio/client";
import { PrismicNextImage } from "@prismicio/next";

/*
 * The site's image shapes. Every image uses one of three:
 *   portrait   4:5  a student, beside a page's opening
 *   landscape  3:2  people and places, within a page
 *   artefact   4:3  something a student uses: a planner, activity or payslip
 * The home page's opening is the exception: its photo fills half the screen,
 * so its crop changes with the window. Keep the people near the middle.
 * Photographs are shown in black and white whatever is uploaded, so they
 * match. Artefacts keep their colour. Until an image is added, a labelled
 * placeholder holds its space and shows what is needed.
 */

export type Shape = "portrait" | "landscape" | "artefact" | "opening";

const shapes: Record<Shape, { aspect: string; ratio?: `${number}:${number}`; label: string }> = {
	portrait: { aspect: "aspect-[4/5]", ratio: "4:5", label: "Portrait to come" },
	landscape: { aspect: "aspect-[3/2]", ratio: "3:2", label: "Photo to come" },
	artefact: { aspect: "aspect-[4/3]", ratio: "4:3", label: "Student example to come" },
	opening: { aspect: "aspect-square md:aspect-[3/2] lg:aspect-auto lg:h-full", label: "Photo to come" },
};

type Props = {
	field?: ImageFieldImage | null;
	shape?: Shape;
	/** Describes the image needed. Shown until one is added. */
	brief?: string | null;
	/** Load early: for the first image on a page. */
	priority?: boolean;
	/** The image adds nothing a screen reader needs. Renders alt="". */
	decorative?: boolean;
	sizes?: string;
	className?: string;
};

export function Photo({ field, shape = "landscape", brief, priority = false, decorative = false, sizes = "(min-width: 1280px) 1232px, 100vw", className = "" }: Props) {
	const { aspect, ratio, label } = shapes[shape];

	if (field && isFilled.image(field)) {
		return (
			<div className={`relative overflow-hidden bg-mist ${aspect} ${className}`}>
				<PrismicNextImage
					field={field}
					// Without alt text in Prismic the image would have no alt attribute.
					{...(decorative ? { alt: "" as const } : { fallbackAlt: "" as const })}
					imgixParams={{ ...(ratio ? { ar: ratio, fit: "crop" } : {}), ...(shape === "artefact" ? {} : { sat: -100 }) }}
					fill
					sizes={sizes}
					priority={priority}
					className="object-cover"
				/>
			</div>
		);
	}

	return (
		<div className={`flex flex-col justify-between gap-4 p-5 type-caption ${shape === "opening" ? "bg-ink text-white" : "bg-mist"} ${aspect} ${className}`}>
			<p className="flex flex-wrap justify-between gap-x-3 font-semibold">
				{label} {ratio && <span className="font-normal text-ink/75">{ratio}</span>}
			</p>
			{brief && <p className="max-w-[40ch] opacity-75">{brief}</p>}
		</div>
	);
}
