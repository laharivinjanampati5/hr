import { supabase } from './supabase';
import type {
  Employee,
  EmployeeFormData,
  Competency,
  CompetencyFormData,
  Role,
  RoleFormData,
  RoleCompetency,
  EmployeeCompetency,
  NineBoxPosition,
  DevelopmentResource,
  DevelopmentResourceFormData,
  IDPPlan,
  IDPActivity,
  EmployeeWithDetails,
  RoleWithCompetencies,
  IDPPlanWithDetails,
  CompetencyGap,
} from '@/types/types';

// Employee API

export async function getEmployees(): Promise<Employee[]> {
  const { data, error } = await supabase
    .from('employees')
    .select('*')
    .order('last_name', { ascending: true });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function getEmployeeById(id: string): Promise<EmployeeWithDetails | null> {
  const { data: employee, error: empError } = await supabase
    .from('employees')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (empError) throw empError;
  if (!employee) return null;

  const { data: competencies } = await supabase
    .from('employee_competencies')
    .select('*, competency:competencies(*)')
    .eq('employee_id', id);

  const { data: nineBox } = await supabase
    .from('nine_box_positions')
    .select('*')
    .eq('employee_id', id)
    .order('assessment_date', { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data: idp } = await supabase
    .from('idp_plans')
    .select('*')
    .eq('employee_id', id)
    .eq('status', 'Active')
    .maybeSingle();

  return {
    ...employee,
    competencies: Array.isArray(competencies) ? competencies : [],
    nine_box_position: nineBox || null,
    active_idp: idp || null,
  };
}

export async function createEmployee(data: EmployeeFormData): Promise<Employee> {
  const { data: employee, error } = await supabase
    .from('employees')
    .insert([data])
    .select()
    .single();

  if (error) throw error;
  return employee;
}

export async function updateEmployee(id: string, data: Partial<EmployeeFormData>): Promise<Employee> {
  const { data: employee, error } = await supabase
    .from('employees')
    .update(data)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return employee;
}

export async function deleteEmployee(id: string): Promise<void> {
  const { error } = await supabase.from('employees').delete().eq('id', id);
  if (error) throw error;
}

// Competency API

export async function getCompetencies(): Promise<Competency[]> {
  const { data, error } = await supabase
    .from('competencies')
    .select('*')
    .order('category', { ascending: true })
    .order('name', { ascending: true });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function createCompetency(data: CompetencyFormData): Promise<Competency> {
  const { data: competency, error } = await supabase
    .from('competencies')
    .insert([data])
    .select()
    .single();

  if (error) throw error;
  return competency;
}

export async function updateCompetency(id: string, data: Partial<CompetencyFormData>): Promise<Competency> {
  const { data: competency, error } = await supabase
    .from('competencies')
    .update(data)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return competency;
}

export async function deleteCompetency(id: string): Promise<void> {
  const { error } = await supabase.from('competencies').delete().eq('id', id);
  if (error) throw error;
}

// Employee Competency API

export async function getEmployeeCompetencies(employeeId: string): Promise<EmployeeCompetency[]> {
  const { data, error } = await supabase
    .from('employee_competencies')
    .select('*')
    .eq('employee_id', employeeId);

  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function upsertEmployeeCompetency(
  employeeId: string,
  competencyId: string,
  proficiencyLevel: number
): Promise<EmployeeCompetency> {
  const { data, error } = await supabase
    .from('employee_competencies')
    .upsert(
      {
        employee_id: employeeId,
        competency_id: competencyId,
        proficiency_level: proficiencyLevel,
        last_assessed: new Date().toISOString().split('T')[0],
      },
      { onConflict: 'employee_id,competency_id' }
    )
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteEmployeeCompetency(id: string): Promise<void> {
  const { error } = await supabase.from('employee_competencies').delete().eq('id', id);
  if (error) throw error;
}

// Role API

export async function getRoles(): Promise<Role[]> {
  const { data, error } = await supabase
    .from('roles')
    .select('*')
    .order('level', { ascending: true })
    .order('title', { ascending: true });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function getRoleById(id: string): Promise<RoleWithCompetencies | null> {
  const { data: role, error: roleError } = await supabase
    .from('roles')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (roleError) throw roleError;
  if (!role) return null;

  const { data: competencies } = await supabase
    .from('role_competencies')
    .select('*, competency:competencies(*)')
    .eq('role_id', id);

  return {
    ...role,
    competencies: Array.isArray(competencies) ? competencies : [],
  };
}

export async function createRole(data: RoleFormData): Promise<Role> {
  const { data: role, error } = await supabase
    .from('roles')
    .insert([data])
    .select()
    .single();

  if (error) throw error;
  return role;
}

export async function updateRole(id: string, data: Partial<RoleFormData>): Promise<Role> {
  const { data: role, error } = await supabase
    .from('roles')
    .update(data)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return role;
}

export async function deleteRole(id: string): Promise<void> {
  const { error } = await supabase.from('roles').delete().eq('id', id);
  if (error) throw error;
}

// Role Competency API

export async function getRoleCompetencies(roleId: string): Promise<RoleCompetency[]> {
  const { data, error } = await supabase
    .from('role_competencies')
    .select('*')
    .eq('role_id', roleId);

  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function upsertRoleCompetency(
  roleId: string,
  competencyId: string,
  requiredLevel: number,
  isCritical: boolean
): Promise<RoleCompetency> {
  const { data, error } = await supabase
    .from('role_competencies')
    .upsert(
      {
        role_id: roleId,
        competency_id: competencyId,
        required_level: requiredLevel,
        is_critical: isCritical,
      },
      { onConflict: 'role_id,competency_id' }
    )
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteRoleCompetency(id: string): Promise<void> {
  const { error } = await supabase.from('role_competencies').delete().eq('id', id);
  if (error) throw error;
}

// Nine Box Position API

export async function getNineBoxPositions(): Promise<NineBoxPosition[]> {
  const { data, error } = await supabase
    .from('nine_box_positions')
    .select('*')
    .order('assessment_date', { ascending: false });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function getLatestNineBoxPositions(): Promise<NineBoxPosition[]> {
  const { data, error } = await supabase.rpc('get_latest_nine_box_positions');

  if (error) {
    const { data: fallback } = await supabase
      .from('nine_box_positions')
      .select('*')
      .order('assessment_date', { ascending: false });
    return Array.isArray(fallback) ? fallback : [];
  }

  return Array.isArray(data) ? data : [];
}

export async function createNineBoxPosition(
  employeeId: string,
  performanceLevel: number,
  potentialLevel: number,
  assessmentDate: string,
  notes?: string
): Promise<NineBoxPosition> {
  const { data, error } = await supabase
    .from('nine_box_positions')
    .insert([
      {
        employee_id: employeeId,
        performance_level: performanceLevel,
        potential_level: potentialLevel,
        assessment_date: assessmentDate,
        notes: notes || null,
      },
    ])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateNineBoxPosition(
  id: string,
  performanceLevel: number,
  potentialLevel: number
): Promise<NineBoxPosition> {
  const { data, error } = await supabase
    .from('nine_box_positions')
    .update({
      performance_level: performanceLevel,
      potential_level: potentialLevel,
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Development Resource API

export async function getDevelopmentResources(): Promise<DevelopmentResource[]> {
  const { data, error } = await supabase
    .from('development_resources')
    .select('*')
    .order('type', { ascending: true })
    .order('title', { ascending: true });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function createDevelopmentResource(data: DevelopmentResourceFormData): Promise<DevelopmentResource> {
  const { data: resource, error } = await supabase
    .from('development_resources')
    .insert([data])
    .select()
    .single();

  if (error) throw error;
  return resource;
}

export async function updateDevelopmentResource(
  id: string,
  data: Partial<DevelopmentResourceFormData>
): Promise<DevelopmentResource> {
  const { data: resource, error } = await supabase
    .from('development_resources')
    .update(data)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return resource;
}

export async function deleteDevelopmentResource(id: string): Promise<void> {
  const { error } = await supabase.from('development_resources').delete().eq('id', id);
  if (error) throw error;
}

// IDP Plan API

export async function getIDPPlans(): Promise<IDPPlan[]> {
  const { data, error } = await supabase
    .from('idp_plans')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function getIDPPlanById(id: string): Promise<IDPPlanWithDetails | null> {
  const { data: plan, error: planError } = await supabase
    .from('idp_plans')
    .select('*, employee:employees(*), target_role:roles(*)')
    .eq('id', id)
    .maybeSingle();

  if (planError) throw planError;
  if (!plan) return null;

  const { data: activities } = await supabase
    .from('idp_activities')
    .select('*, resource:development_resources(*), competency:competencies(*)')
    .eq('idp_plan_id', id)
    .order('priority', { ascending: true });

  return {
    ...plan,
    activities: Array.isArray(activities) ? activities : [],
  };
}

export async function createIDPPlan(
  employeeId: string,
  targetRoleId: string | null,
  startDate: string,
  targetCompletionDate: string
): Promise<IDPPlan> {
  const { data, error } = await supabase
    .from('idp_plans')
    .insert([
      {
        employee_id: employeeId,
        target_role_id: targetRoleId,
        start_date: startDate,
        target_completion_date: targetCompletionDate,
        status: 'Draft',
        created_by: 'HR Admin',
      },
    ])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateIDPPlan(id: string, updates: Partial<IDPPlan>): Promise<IDPPlan> {
  const { data, error } = await supabase
    .from('idp_plans')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteIDPPlan(id: string): Promise<void> {
  const { error } = await supabase.from('idp_plans').delete().eq('id', id);
  if (error) throw error;
}

// IDP Activity API

export async function getIDPActivities(planId: string): Promise<IDPActivity[]> {
  const { data, error } = await supabase
    .from('idp_activities')
    .select('*')
    .eq('idp_plan_id', planId)
    .order('priority', { ascending: true });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function createIDPActivity(
  planId: string,
  title: string,
  description: string,
  priority: number,
  resourceId?: string,
  competencyId?: string
): Promise<IDPActivity> {
  const { data, error } = await supabase
    .from('idp_activities')
    .insert([
      {
        idp_plan_id: planId,
        title,
        description,
        priority,
        resource_id: resourceId || null,
        competency_id: competencyId || null,
        status: 'Not Started',
      },
    ])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateIDPActivity(id: string, updates: Partial<IDPActivity>): Promise<IDPActivity> {
  const { data, error } = await supabase
    .from('idp_activities')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteIDPActivity(id: string): Promise<void> {
  const { error } = await supabase.from('idp_activities').delete().eq('id', id);
  if (error) throw error;
}

// Gap Analysis API

export async function calculateGapAnalysis(
  employeeId: string,
  targetRoleId: string
): Promise<CompetencyGap[]> {
  const employee = await getEmployeeById(employeeId);
  const role = await getRoleById(targetRoleId);

  if (!employee || !role) return [];

  const employeeCompMap = new Map(
    employee.competencies.map((ec) => [ec.competency_id, ec.proficiency_level])
  );

  const gaps: CompetencyGap[] = role.competencies.map((rc) => {
    const currentLevel = employeeCompMap.get(rc.competency_id) || 0;
    return {
      competency: rc.competency,
      current_level: currentLevel,
      required_level: rc.required_level,
      gap: rc.required_level - currentLevel,
      is_critical: rc.is_critical,
    };
  });

  return gaps.sort((a, b) => {
    if (a.is_critical !== b.is_critical) return a.is_critical ? -1 : 1;
    return b.gap - a.gap;
  });
}
