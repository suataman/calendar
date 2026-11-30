import { Briefcase, CalendarDays, LayoutDashboard, PartyPopper, type LucideIcon } from "lucide-react";

export type NavItem = { href: "/" | "/basvurular" | "/etkinlikler" | "/takvim"; label: string; icon: LucideIcon };

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Panel", icon: LayoutDashboard },
  { href: "/basvurular", label: "Başvurular", icon: Briefcase },
  { href: "/etkinlikler", label: "Etkinlikler", icon: PartyPopper },
  { href: "/takvim", label: "Takvim", icon: CalendarDays },
];

export function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
