export type Role = "manager" | "employee";

export type Dimension = "output" | "attendance" | "teamwork";

export interface Employee {
  id: string;
  name: string;
  email: string;
  title: string;
  department: string;
  joinedAt: string;
  managerId: string | null;
}

export interface Review {
  id: string;
  employeeId: string;
  period: string;
  output: number;
  attendance: number;
  teamwork: number;
  comment: string;
  createdBy: string;
  createdAt: string;
}

export interface ReviewScores {
  output: number;
  attendance: number;
  teamwork: number;
}

export interface EmployeeCycle {
  employee: Employee;
  review: Review | null;
  /** Mean of the three dimensions for the cycle in question. */
  average: number | null;
  /** Mean of the most recent earlier review, if there is one. */
  previousAverage: number | null;
  /** average - previousAverage, rounded to one decimal. */
  delta: number | null;
  history: Review[];
}

export interface Session {
  employeeId: string;
  role: Role;
}
