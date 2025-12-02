import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { AlertCircle, TrendingUp, CheckCircle2 } from 'lucide-react';
import { getEmployees, getRoles, calculateGapAnalysis } from '@/db/api';
import type { Employee, Role, CompetencyGap } from '@/types/types';
import { useToast } from '@/hooks/use-toast';

export default function GapAnalysisPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<string>('');
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [gaps, setGaps] = useState<CompetencyGap[]>([]);
  const [loading, setLoading] = useState(false);
  const [readiness, setReadiness] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [emps, rls] = await Promise.all([getEmployees(), getRoles()]);
      setEmployees(emps);
      setRoles(rls);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load data',
        variant: 'destructive',
      });
    }
  }

  async function performAnalysis() {
    if (!selectedEmployee || !selectedRole) {
      toast({
        title: 'Error',
        description: 'Please select both employee and target role',
        variant: 'destructive',
      });
      return;
    }

    try {
      setLoading(true);
      const gapData = await calculateGapAnalysis(selectedEmployee, selectedRole);
      setGaps(gapData);

      const totalRequired = gapData.reduce((sum, gap) => sum + gap.required_level, 0);
      const totalCurrent = gapData.reduce((sum, gap) => sum + gap.current_level, 0);
      const readinessPercent = totalRequired > 0 ? (totalCurrent / totalRequired) * 100 : 0;
      setReadiness(Math.round(readinessPercent));

      toast({
        title: 'Analysis Complete',
        description: 'Gap analysis has been generated successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to perform gap analysis',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Gap Analysis</h1>
        <p className="text-muted-foreground mt-2">Analyze competency gaps and readiness for target roles</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Select Analysis Parameters</CardTitle>
          <CardDescription>Choose an employee and target role to analyze competency gaps</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 xl:grid-cols-3 grid-cols-1">
            <div className="space-y-2">
              <Label>Employee</Label>
              <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
                <SelectTrigger>
                  <SelectValue placeholder="Select employee" />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((emp) => (
                    <SelectItem key={emp.id} value={emp.id}>
                      {emp.first_name} {emp.last_name} - {emp.position}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Target Role</Label>
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger>
                  <SelectValue placeholder="Select target role" />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((role) => (
                    <SelectItem key={role.id} value={role.id}>
                      {role.title} - {role.level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button onClick={performAnalysis} disabled={loading} className="w-full">
                <TrendingUp className="mr-2 h-4 w-4" />
                Analyze Gaps
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {gaps.length > 0 && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Overall Readiness</CardTitle>
              <CardDescription>Current readiness level for the target role</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold text-foreground">{readiness}%</span>
                  <Badge variant={readiness >= 80 ? 'default' : readiness >= 60 ? 'secondary' : 'destructive'}>
                    {readiness >= 80 ? 'Ready' : readiness >= 60 ? 'Nearly Ready' : 'Development Needed'}
                  </Badge>
                </div>
                <Progress value={readiness} className="h-3" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Competency Gaps</CardTitle>
              <CardDescription>Detailed breakdown of competency requirements vs current levels</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {gaps.map((gap) => (
                  <div key={gap.competency.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-foreground">{gap.competency.name}</h4>
                          {gap.is_critical && (
                            <Badge variant="destructive" className="text-xs">
                              Critical
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{gap.competency.description}</p>
                      </div>
                      {gap.gap <= 0 ? (
                        <CheckCircle2 className="h-5 w-5 text-success flex-shrink-0" />
                      ) : (
                        <AlertCircle className="h-5 w-5 text-warning flex-shrink-0" />
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Current Level</p>
                        <p className="font-semibold text-foreground">{gap.current_level} / 5</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Required Level</p>
                        <p className="font-semibold text-foreground">{gap.required_level} / 5</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Gap</p>
                        <p className={`font-semibold ${gap.gap > 0 ? 'text-warning' : 'text-success'}`}>
                          {gap.gap > 0 ? `+${gap.gap}` : gap.gap === 0 ? 'Met' : 'Exceeded'}
                        </p>
                      </div>
                    </div>

                    <Progress value={(gap.current_level / gap.required_level) * 100} className="mt-3 h-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
