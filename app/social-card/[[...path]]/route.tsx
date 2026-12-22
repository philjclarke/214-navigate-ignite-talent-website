import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getHeadline } from "@/lib/get-headline";

/*
 * The image shown when someone shares a page: its headline, the gradient line
 * and the logo. /social-card is the home page's, /social-card/employers that
 * page's. Colours follow app/globals.css, which images can't read.
 * The typeface is Figtree, because Adobe's licence doesn't cover using Area here.
 */

const asset = (...path: string[]) => readFile(join(process.cwd(), ...path));
const font = asset("assets", "Figtree-ExtraBold.ttf");
const logo = asset("public", "logo-white.svg").then((svg) => `data:image/svg+xml;base64,${svg.toString("base64")}`);

export async function GET(_request: Request, { params }: RouteContext<"/social-card/[[...path]]">) {
	const { path = [] } = await params;
	const headline = await getHeadline(`/${path.join("/")}`);
	if (!headline) return new Response("Not found", { status: 404 });

	return new ImageResponse(
		(
			<div
				style={{
					display: "flex",
					flexDirection: "column",
					justifyContent: "space-between",
					width: "100%",
					height: "100%",
					padding: "72px 80px",
					background: "#10152b",
					color: "#fff",
				}}
			>
				<div style={{ display: "flex", flexDirection: "column" }}>
					<div style={{ fontSize: headline.length > 48 ? 72 : 88, lineHeight: 1.04, letterSpacing: "-0.035em", textWrap: "balance" }}>
						{headline}
					</div>
					<div style={{ width: 128, height: 8, marginTop: 40, background: "linear-gradient(90deg, #aa26f6, #fd11c7, #f17718)" }} />
				</div>
				{/* eslint-disable-next-line @next/next/no-img-element -- drawn into an image, not a page */}
				<img src={await logo} alt="" width={184} height={130} />
			</div>
		),
		{
			width: 1200,
			height: 630,
			fonts: [{ name: "Figtree", data: await font, weight: 800 }],
			headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" },
		},
	);
}
