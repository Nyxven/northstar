import {
  Bell,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  FileText,
  GraduationCap,
  Layers,
  LayoutDashboard,
  ListChecks,
  MessageCircle,
  Newspaper,
  PenLine,
  Route,
  Settings,
  Target,
  Timer,
  Award,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon };
export type NavGroup = { label: string | null; items: NavItem[] };

export const NAV: NavGroup[] = [
  { label: null, items: [{ href: "/dashboard", label: "Dashboard", icon: LayoutDashboard }] },
  {
    label: "Admissions",
    items: [
      { href: "/applications", label: "Applications", icon: GraduationCap },
      { href: "/scholarships", label: "Scholarships", icon: Award },
      { href: "/documents", label: "Documents", icon: FileText },
      { href: "/updates", label: "Updates", icon: Newspaper },
    ],
  },
  {
    label: "Plan",
    items: [
      { href: "/calendar", label: "Calendar", icon: CalendarDays },
      { href: "/tasks", label: "Tasks", icon: ListChecks },
    ],
  },
  {
    label: "Study",
    items: [
      { href: "/review", label: "Review tracker", icon: Target },
      { href: "/plans", label: "Study plans", icon: Route },
      { href: "/whiteboard", label: "Whiteboard", icon: PenLine },
      { href: "/practice", label: "Practice tests", icon: ClipboardCheck },
      { href: "/flashcards", label: "Flashcards", icon: Layers },
      { href: "/quizzes", label: "Quizzes", icon: ClipboardList },
      { href: "/assistant", label: "Assistant", icon: MessageCircle },
      { href: "/study", label: "Study tracker", icon: BookOpen },
      { href: "/focus", label: "Focus timer", icon: Timer },
    ],
  },
];

export const SECONDARY_NAV: NavItem[] = [
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/settings", label: "Settings", icon: Settings },
];

/** The four destinations a student reaches for most on a phone. */
export const MOBILE_TABS: NavItem[] = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/applications", label: "Apply", icon: GraduationCap },
  { href: "/tasks", label: "Tasks", icon: ListChecks },
  { href: "/study", label: "Study", icon: BookOpen },
];

export function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
