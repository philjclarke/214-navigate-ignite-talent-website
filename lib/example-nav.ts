import type { NavLink, SiteNav } from "@/lib/site-nav";

/*
 * The full Phase 1 navigation, for the example at /brand/frame, where the
 * header can be seen and tested before the pages it links to are published.
 * The real header reads the Settings document in Prismic instead. Each link
 * stays on the page (#/universities).
 */
const link = (href: string, label: string, extra: Partial<NavLink> = {}): NavLink => ({ href: `#${href}`, label, ...extra });
const feature = (href: string, label: string, text: string) => ({ ...link(href, label), text });

export const exampleNav: SiteNav = {
	menus: [
		{
			label: "Who We Help",
			links: [
				link("/universities", "Universities", { description: "Understand student choices, fill open days and recruit for specific courses." }),
				link("/employers", "Employers", { description: "Learn what candidates want or recruit for your own vacancies." }),
				link("/apprenticeship-providers", "Apprenticeship Providers", { description: "Find candidates for vacancies across your employer clients." }),
				link("/corporate-social-value", "Corporate Social Value", { description: "Share practical learning with young people and measure what they take away." }),
			],
			feature: feature("/universities/open-day-recruitment", "Open Day Recruitment", "Give students a reason to make the journey."),
		},
		{
			label: "Solutions",
			links: [
				link("/universities/student-decision-research", "Student Decision Research", { heading: "Universities" }),
				link("/universities/open-day-recruitment", "Open Day Recruitment", { heading: "Universities" }),
				link("/universities/clearing-recruitment", "Clearing Recruitment", { heading: "Universities" }),
				link("/universities/course-department-recruitment", "Course & Department Recruitment", { heading: "Universities" }),
				link("/employers/early-careers-research", "Early Careers Research", { heading: "Employers" }),
				link("/employers/apprentice-recruitment", "Apprentice Recruitment", { heading: "Employers" }),
				link("/employers/entry-level-job-recruitment", "Entry-Level Job Recruitment", { heading: "Employers" }),
				link("/apprenticeship-providers/apprenticeship-candidate-recruitment", "Apprenticeship Candidate Recruitment", { heading: "Apprenticeship Providers" }),
				link("/corporate-social-value/social-value-campaigns", "Social Value Campaigns", { heading: "Corporate Social Value" }),
				link("/network-access", "Network Access Package", { heading: "How to buy" }),
				link("/strategic-partners", "The Ignite Talent 40", { heading: "How to buy" }),
			],
			feature: feature("/universities/clearing-recruitment", "Clearing Recruitment", "Which courses still have places today?"),
		},
		{
			label: "Our Network",
			links: [link("/network/colleges", "Colleges"), link("/network/student-experience", "Experience it as a student")],
			feature: feature("/apprenticeship-providers/apprenticeship-candidate-recruitment", "Apprenticeship Candidate Recruitment", "Bring your employer clients candidates who understand the role."),
		},
		{
			label: "How It Works",
			links: [link("/how-it-works", "What a student sees"), link("/how-it-works/campaigns", "Campaigns"), link("/examples", "Examples")],
			feature: feature("/universities/course-department-recruitment", "Course & Department Recruitment", "Let students try the subject before they apply."),
		},
		{
			label: "Our Mission",
			links: [link("/mission", "Our mission"), link("/mission/neet", "NEET"), link("/mission/milburn", "The Milburn review"), link("/mission/impact", "Impact")],
			feature: feature("/corporate-social-value/social-value-campaigns", "Social Value Campaigns", "What will a young person be able to do afterwards?"),
		},
		{
			label: "Observatory",
			links: [link("/observatory", "The Observatory"), link("/observatory/youth-index", "Youth Index")],
			feature: feature("/universities/student-decision-research", "Student Decision Research", "What makes a student cross you off their shortlist?"),
		},
		{
			label: "About Us",
			links: [link("/about", "About us"), link("/trust", "Student information"), link("/contact", "Contact")],
			feature: feature("/employers/early-careers-research", "Early Careers Research", "What would put a young person off applying?"),
		},
	],
	primary: link("/build-your-audience", "Build Your Audience"),
	secondary: link("/contact", "Talk to Us"),
	login: null,
	footer: [
		link("/privacy", "Privacy"),
		link("/cookies", "Cookies"),
		link("/accessibility", "Accessibility"),
		link("/trust", "Trust"),
		link("/contact", "Contact"),
	],
	company: [],
};
