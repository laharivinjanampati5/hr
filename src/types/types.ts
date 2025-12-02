// Database table types matching SQL schema

export interface Employee {
  id: string;
  employee_id: string;
  first_name: string;
  last_name: string;
  email: string;
  department: string | null;
  position: string | null;
  hire_date: string | null;
  performance_rating: number | null;
  potential_rating: number | null;
  adc_score: number | null;
  career_aspirations: string | null;
  work_experience: WorkExperience[];
  created_at: string;
  updated_at: string;
}

export interface WorkExperience {
  title: string;
  company: string;
  start_date: string;
  end_date: string | null;
  description: string;
}

export interface Competency {
  id: string;
  name: string;
  category: string;
  description: string | null;
  created_at: string;
}

export interface EmployeeCompetency {
  id: string;
  employee_id: string;
  competency_id: string;
  proficiency_level: number;
  last_assessed: string | null;
  created_at: string;
}

export interface Role {
  id: string;
  title: string;
  level: string;
  department: string | null;
  description: string | null;
  min_experience_years: number;
  created_at: string;
}

export interface RoleCompetency {
  id: string;
  role_id: string;
  competency_id: string;
  required_level: number;
  is_critical: boolean;
  created_at: string;
}

export interface NineBoxPosition {
  id: string;
  employee_id: string;
  performance_level: number;
  potential_level: number;
  assessment_date: string;
  notes: string | null;
  created_at: string;
}

export interface DevelopmentResource {
  id: string;
  title: string;
  type: string;
  description: string | null;
  duration_weeks: number | null;
  provider: string | null;
  cost: number;
  availability: string;
  competencies_addressed: string[];
  created_at: string;
}

export interface IDPPlan {
  id: string;
  employee_id: string;
  target_role_id: string | null;
  status: string;
  start_date: string | null;
  target_completion_date: string | null;
  overall_progress: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface IDPActivity {
  id: string;
  idp_plan_id: string;
  resource_id: string | null;
  competency_id: string | null;
  title: string;
  description: string | null;
  priority: number;
  status: string;
  start_date: string | null;
  completion_date: string | null;
  impact_rating: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

// Extended types with joined data for UI display

export interface EmployeeWithCompetencies extends Employee {
  competencies?: (EmployeeCompetency & { competency: Competency })[];
  nine_box_position?: NineBoxPosition;
}

export interface EmployeeWithDetails extends Employee {
  competencies: (EmployeeCompetency & { competency: Competency })[];
  nine_box_position: NineBoxPosition | null;
  active_idp: IDPPlan | null;
}

export interface RoleWithCompetencies extends Role {
  competencies: (RoleCompetency & { competency: Competency })[];
}

export interface IDPPlanWithDetails extends IDPPlan {
  employee: Employee;
  target_role: Role | null;
  activities: (IDPActivity & {
    resource: DevelopmentResource | null;
    competency: Competency | null;
  })[];
}

export interface CompetencyGap {
  competency: Competency;
  current_level: number;
  required_level: number;
  gap: number;
  is_critical: boolean;
}

export interface GapAnalysis {
  employee: Employee;
  target_role: Role;
  gaps: CompetencyGap[];
  overall_readiness: number;
}

// Form types for creating/editing

export interface EmployeeFormData {
  employee_id: string;
  first_name: string;
  last_name: string;
  email: string;
  department: string;
  position: string;
  hire_date: string;
  performance_rating: number;
  potential_rating: number;
  adc_score: number;
  career_aspirations: string;
}

export interface CompetencyFormData {
  name: string;
  category: string;
  description: string;
}

export interface RoleFormData {
  title: string;
  level: string;
  department: string;
  description: string;
  min_experience_years: number;
}

export interface DevelopmentResourceFormData {
  title: string;
  type: string;
  description: string;
  duration_weeks: number;
  provider: string;
  cost: number;
  availability: string;
}

// Constants

export const PERFORMANCE_LEVELS = {
  1: 'Low',
  2: 'Medium',
  3: 'High',
} as const;

export const POTENTIAL_LEVELS = {
  1: 'Low',
  2: 'Medium',
  3: 'High',
} as const;

export const IDP_STATUS = {
  Draft: 'Draft',
  Active: 'Active',
  Completed: 'Completed',
  'On Hold': 'On Hold',
} as const;

export const ACTIVITY_STATUS = {
  'Not Started': 'Not Started',
  'In Progress': 'In Progress',
  Completed: 'Completed',
  Cancelled: 'Cancelled',
} as const;

export const RESOURCE_TYPES = {
  Training: 'Training',
  'Job Rotation': 'Job Rotation',
  Project: 'Project',
  Mentorship: 'Mentorship',
  'External Course': 'External Course',
} as const;

export const COMPETENCY_CATEGORIES = {
  Leadership: 'Leadership',
  Technical: 'Technical',
  Functional: 'Functional',
} as const;
