import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Mail, Briefcase, Calendar, TrendingUp } from 'lucide-react';
import { getEmployeeById } from '@/db/api';
import type { EmployeeWithDetails } from '@/types/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function EmployeeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [employee, setEmployee] = useState<EmployeeWithDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadEmployee() {
      if (!id) return;
      try {
        const data = await getEmployeeById(id);
        setEmployee(data);
      } catch (error) {
        console.error('Error loading employee:', error);
      } finally {
        setLoading(false);
      }
    }
    loadEmployee();
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64 bg-muted" />
        <Skeleton className="h-64 w-full bg-muted" />
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Employee not found</p>
        <Link to="/employees">
          <Button className="mt-4">Back to Employees</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/employees">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {employee.first_name} {employee.last_name}
          </h1>
          <p className="text-muted-foreground mt-1">{employee.position || 'No position set'}</p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3 grid-cols-1">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Employee Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Employee ID</p>
                <p className="font-medium">{employee.employee_id}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-medium flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  {employee.email}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Department</p>
                <p className="font-medium">{employee.department || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Hire Date</p>
                <p className="font-medium flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  {employee.hire_date || '-'}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Performance Rating</p>
                <p className="font-medium">{employee.performance_rating || '-'} / 5</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Potential Rating</p>
                <p className="font-medium">{employee.potential_rating || '-'} / 5</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">ADC Score</p>
                <p className="font-medium">{employee.adc_score || '-'}</p>
              </div>
            </div>
            {employee.career_aspirations && (
              <div>
                <p className="text-sm text-muted-foreground mb-2">Career Aspirations</p>
                <p className="text-sm">{employee.career_aspirations}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link to={`/gap-analysis?employee=${employee.id}`}>
              <Button variant="outline" className="w-full justify-start">
                <TrendingUp className="mr-2 h-4 w-4" />
                Gap Analysis
              </Button>
            </Link>
            <Link to={`/idp-plans?employee=${employee.id}`}>
              <Button variant="outline" className="w-full justify-start">
                <Briefcase className="mr-2 h-4 w-4" />
                Create IDP
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Competencies</CardTitle>
          <CardDescription>Current competency levels</CardDescription>
        </CardHeader>
        <CardContent>
          {employee.competencies.length === 0 ? (
            <p className="text-muted-foreground text-sm">No competencies recorded</p>
          ) : (
            <div className="grid gap-3 xl:grid-cols-3 grid-cols-1">
              {employee.competencies.map((ec) => (
                <div key={ec.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium text-sm">{ec.competency.name}</p>
                    <p className="text-xs text-muted-foreground">{ec.competency.category}</p>
                  </div>
                  <Badge variant="secondary">{ec.proficiency_level}/5</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
