export interface NavItem {
  href: string;
  label: string;
  icon: "grid" | "list" | "people" | "chat" | "book";
}

export const MANAGER_NAV: NavItem[] = [
  { href: "/manager", label: "Overview", icon: "grid" },
  { href: "/manager/reviews", label: "Review cycle", icon: "list" },
  { href: "/manager/team", label: "Team", icon: "people" },
  { href: "/manager/assistant", label: "Assistant", icon: "chat" },
];

export const EMPLOYEE_NAV: NavItem[] = [{ href: "/employee", label: "My timeline", icon: "list" }];

export const SHARED_NAV: NavItem[] = [{ href: "/guide", label: "Scoring guide", icon: "book" }];
