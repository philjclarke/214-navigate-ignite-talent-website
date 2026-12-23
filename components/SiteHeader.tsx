"use client";

import { useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import { usePathname } from "next/navigation";
import { CardAction } from "@/components/CardAction";
import { NavItem } from "@/components/NavItem";
import { Photo } from "@/components/Photo";
import { SiteName } from "@/components/SiteName";
import { card, cardLink } from "@/components/styles";
import { pathOf, type NavLink, type NavMenu, type SiteNav } from "@/lib/site-nav";

/*
 * The header on every page. On desktop: the name and the two actions, then a
 * row of menus. On smaller screens the two actions stay in view under the
 * name, and the menus become an accordion. A menu is a disclosure: click or
 * Enter opens it; Escape, a click elsewhere or tabbing out closes it, and
 * Escape returns focus to its button.
 */

const focusRing = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink";
const action = "flex items-center justify-center border-2 border-ink px-2.5 py-2 text-center text-[0.9375rem] leading-6 font-semibold lg:px-5";
const primaryAction = `${action} bg-ink text-white hover:border-ink-soft hover:bg-ink-soft ${focusRing}`;
const secondaryAction = `${action} hover:bg-ink/10 ${focusRing}`;

export function SiteHeader({ nav }: { nav: SiteNav }) {
	const pathname = usePathname();
	const [openMenu, setOpenMenu] = useState<string | null>(null);
	const [mobileOpen, setMobileOpen] = useState(false);
	const mobileId = useId();
	const headerRef = useRef<HTMLElement>(null);
	const mobileButton = useRef<HTMLButtonElement>(null);

	// A click anywhere outside the header closes an open menu.
	useEffect(() => {
		if (!openMenu) return;
		const close = (event: PointerEvent) => {
			if (!headerRef.current?.contains(event.target as Node)) setOpenMenu(null);
		};
		document.addEventListener("pointerdown", close);
		return () => document.removeEventListener("pointerdown", close);
	}, [openMenu]);

	const onKeyDown = (event: KeyboardEvent) => {
		if (event.key !== "Escape" || !mobileOpen) return;
		setMobileOpen(false);
		mobileButton.current?.focus();
	};

	const { menus, primary, secondary, login } = nav;
	// The menu holding this page. One that links straight to it wins over one
	// that links to a page above it.
	const current =
		menus.find((menu) => menu.links.some((link) => pathOf(link.href) === pathname)) ??
		menus.find((menu) => menu.links.some((link) => isWithin(pathname, link.href)));

	return (
		<header ref={headerRef} onKeyDown={onKeyDown} className="relative z-40 border-b border-ink/15 bg-white text-ink">
			<div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-4 md:px-6">
				<SiteName />
				<div className="flex items-center gap-3">
					{login && <NavItem link={login} className={`mr-3 hidden text-base hover:underline lg:block ${focusRing}`} />}
					{secondary && <NavItem link={secondary} className={`${secondaryAction} max-lg:hidden`} />}
					{primary && <NavItem link={primary} className={`${primaryAction} max-lg:hidden`} />}
					{menus.length > 0 && (
						<button
							ref={mobileButton}
							type="button"
							aria-expanded={mobileOpen}
							aria-controls={mobileId}
							onClick={() => setMobileOpen(!mobileOpen)}
							className={`flex items-center gap-2 py-2 font-semibold lg:hidden ${focusRing}`}
						>
							<MenuIcon open={mobileOpen} />
							Menu
						</button>
					)}
				</div>
			</div>

			{(primary || secondary) && (
				<div className="mx-auto flex max-w-7xl gap-2 px-5 pb-4 md:px-6 lg:hidden">
					{primary && <NavItem link={primary} className={`${primaryAction} grow`} />}
					{secondary && <NavItem link={secondary} className={`${secondaryAction} grow`} />}
				</div>
			)}

			{menus.length > 0 && (
				<nav aria-label="Main" className="hidden border-t border-ink/15 lg:block">
					<ul className="mx-auto flex max-w-7xl justify-between px-6 xl:justify-start xl:gap-10">
						{menus.map((menu) => (
							<DesktopMenu
								key={menu.label}
								menu={menu}
								pathname={pathname}
								here={menu === current}
								open={openMenu === menu.label}
								onToggle={(open) => setOpenMenu(open ? menu.label : null)}
							/>
						))}
					</ul>
				</nav>
			)}

			{mobileOpen && (
				<nav id={mobileId} aria-label="Main" className="border-t border-ink/15 lg:hidden">
					<ul className="mx-auto max-w-7xl divide-y divide-ink/15 px-5 pb-4 md:px-6">
						{menus.map((menu) => (
							<MobileMenu key={menu.label} menu={menu} pathname={pathname} here={menu === current} onNavigate={() => setMobileOpen(false)} />
						))}
						{login && (
							<li>
								<NavItem link={login} className={`block py-4 font-semibold ${focusRing}`} />
							</li>
						)}
					</ul>
				</nav>
			)}
		</header>
	);
}

type MenuProps = { menu: NavMenu; pathname: string; /** Holds the current page. */ here: boolean };

function DesktopMenu({ menu, pathname, here, open, onToggle }: MenuProps & { open: boolean; onToggle: (open: boolean) => void }) {
	const panelId = useId();
	const buttonRef = useRef<HTMLButtonElement>(null);

	const onKeyDown = (event: KeyboardEvent) => {
		if (event.key !== "Escape" || !open) return;
		onToggle(false);
		buttonRef.current?.focus();
	};
	const onBlur = (event: FocusEvent<HTMLLIElement>) => {
		// No relatedTarget means a click on something that can't take focus,
		// such as the panel's own background. That isn't tabbing out.
		if (open && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node)) onToggle(false);
	};

	const groups = groupLinks(menu.links);
	const described = menu.links.some((link) => link.description);

	return (
		<li onKeyDown={onKeyDown} onBlur={onBlur}>
			<button
				ref={buttonRef}
				type="button"
				aria-expanded={open}
				aria-controls={panelId}
				onClick={() => onToggle(!open)}
				className={`relative flex items-center gap-1.5 py-3.5 text-base font-semibold decoration-2 underline-offset-4 ${focusRing} after:absolute after:inset-x-0 after:bottom-0 after:h-1 ${
					open ? "after:bg-brand-gradient" : here ? "after:bg-ink" : "hover:underline"
				}`}
			>
				{menu.label}
				<Chevron open={open} />
			</button>
			{open && (
				<div id={panelId} className="animate-drop-in absolute inset-x-0 top-full border-y border-ink/15 bg-white shadow-[0_24px_48px_-24px_rgb(16_21_43/0.3)]">
					<div className="mx-auto grid max-w-7xl grid-cols-12 gap-6 px-6 py-10">
						<div className={`grid content-start gap-x-6 gap-y-8 ${menu.feature ? "col-span-8" : "col-span-12"} ${groups.length > 1 ? "grid-cols-3" : ""}`}>
							{groups.map((group) => (
								<div key={group.heading ?? ""}>
									{group.heading && <p className="mb-2 type-caption font-semibold">{group.heading}</p>}
									<ul className={described ? "grid grid-cols-2 gap-x-6 gap-y-6" : "space-y-1"}>
										{group.links.map((link) => (
											<li key={link.href}>
												<NavItem
													link={link}
													current={pathname === pathOf(link.href)}
													onNavigate={() => onToggle(false)}
													className={`inline-block py-1 leading-6 decoration-2 underline-offset-4 hover:underline aria-[current]:font-semibold aria-[current]:underline ${focusRing} ${
														groups.length > 1 ? "text-base" : "type-subheading"
													}`}
												/>
												{link.description && <p className="mt-1 max-w-[36ch] text-base leading-6">{link.description}</p>}
											</li>
										))}
									</ul>
								</div>
							))}
						</div>
						{menu.feature && (
							<div className="col-span-4 self-start">
								<div className={card}>
									{menu.feature.image?.url && <Photo field={menu.feature.image} decorative sizes="24rem" className="mb-5" />}
									<p className="type-subheading">
										<NavItem link={menu.feature} onNavigate={() => onToggle(false)} className={menu.feature.pending ? "" : cardLink} />
									</p>
									{menu.feature.text && <p className="mt-3">{menu.feature.text}</p>}
									{!menu.feature.pending && <CardAction>Find out more</CardAction>}
								</div>
							</div>
						)}
					</div>
				</div>
			)}
		</li>
	);
}

/** A menu in the mobile accordion. Opens by itself when it holds the current page. */
function MobileMenu({ menu, pathname, here, onNavigate }: MenuProps & { onNavigate: () => void }) {
	const [open, setOpen] = useState(here);
	const listId = useId();

	return (
		<li>
			<button
				type="button"
				aria-expanded={open}
				aria-controls={listId}
				onClick={() => setOpen(!open)}
				className={`flex w-full items-center justify-between py-4 text-left font-semibold ${focusRing}`}
			>
				{menu.label}
				<Chevron open={open} />
			</button>
			{open && (
				<div id={listId} className="space-y-4 pb-5">
					{groupLinks(menu.links).map((group) => (
						<div key={group.heading ?? ""}>
							{group.heading && <p className="type-caption font-semibold">{group.heading}</p>}
							<ul>
								{group.links.map((link) => (
									<li key={link.href}>
										<NavItem
											link={link}
											current={pathname === pathOf(link.href)}
											onNavigate={onNavigate}
											className={`block py-2 text-base leading-6 underline decoration-ink/30 underline-offset-4 aria-[current]:font-semibold aria-[current]:decoration-ink aria-[current]:decoration-2 ${focusRing}`}
										/>
									</li>
								))}
							</ul>
						</div>
					))}
				</div>
			)}
		</li>
	);
}

/** Links under their headings, in the order the headings first appear. */
function groupLinks(links: NavLink[]) {
	const groups: { heading: string | null; links: NavLink[] }[] = [];
	for (const link of links) {
		const heading = link.heading || null;
		const group = groups.find((g) => g.heading === heading);
		if (group) group.links.push(link);
		else groups.push({ heading, links: [link] });
	}
	return groups;
}

/** True if pathname is href's page or one below it. */
function isWithin(pathname: string, href: string) {
	if (!href.startsWith("/")) return false;
	const path = pathOf(href);
	return pathname === path || (path !== "/" && pathname.startsWith(`${path}/`));
}

function MenuIcon({ open }: { open: boolean }) {
	return (
		<svg aria-hidden width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
			{open ? <path d="M4 4l12 12M16 4L4 16" /> : <path d="M2 5h16M2 10h16M2 15h16" />}
		</svg>
	);
}

function Chevron({ open }: { open: boolean }) {
	return (
		<svg
			aria-hidden
			width="14"
			height="14"
			viewBox="0 0 14 14"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			className={`shrink-0 transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
		>
			<path d="M3 5l4 4 4-4" />
		</svg>
	);
}
