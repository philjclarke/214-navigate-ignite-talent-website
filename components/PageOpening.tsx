import type { ReactNode } from "react";
import { container, gradientLine, openingSpace } from "@/components/styles";

type Props = { name: string | null; headline: string | null; children: ReactNode; aside?: ReactNode };

/** The opening of a market or product page: its name, its question, an introduction, and room for a student example. */
export function PageOpening({ name, headline, children, aside }: Props) {
	return (
		<div className={`${container} grid gap-x-6 gap-y-12 ${openingSpace} lg:grid-cols-12`}>
			<div className={aside ? "lg:col-span-7" : "lg:col-span-10"}>
				<h1 className="type-title">{name}</h1>
				<span aria-hidden className={`mt-7 ${gradientLine}`} />
				<p className="mt-8 max-w-[24ch] type-heading font-medium!">{headline}</p>
				<div className="mt-5 max-w-[48ch] type-lead">{children}</div>
			</div>
			{aside && <div className="lg:col-span-5 lg:pt-3">{aside}</div>}
		</div>
	);
}
