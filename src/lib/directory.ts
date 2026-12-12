import demoData from "@/data/demo.json";

export const MANAGER = demoData.manager;
export const DEMO_PASSWORD = "crystal2026";

export interface DirectoryUser {
  id: string;
  name: string;
  email: string;
  title: string;
  role: "manager" | "employee";
}

/**
 * Login is deliberately hardcoded: the brief asks for a prototype, not an auth
 * system. Every seeded person signs in with the same password.
 */
export function directory(): DirectoryUser[] {
  return [
    { id: MANAGER.id, name: MANAGER.name, email: MANAGER.email, title: MANAGER.title, role: "manager" },
    ...demoData.employees.map((e) => ({
      id: e.id,
      name: e.name,
      email: e.email,
      title: e.title,
      role: "employee" as const,
    })),
  ];
}

export function authenticate(email: string, password: string): DirectoryUser | null {
  const user = directory().find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user) return null;
  if (password !== DEMO_PASSWORD) return null;
  return user;
}
