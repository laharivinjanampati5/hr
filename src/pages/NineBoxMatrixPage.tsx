import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getEmployees, getNineBoxPositions, createNineBoxPosition } from '@/db/api';
import type { Employee, NineBoxPosition } from '@/types/types';
import { useToast } from '@/hooks/use-toast';

export default function NineBoxMatrixPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [positions, setPositions] = useState<NineBoxPosition[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [emps, pos] = await Promise.all([getEmployees(), getNineBoxPositions()]);
      setEmployees(emps);
      setPositions(pos);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load data',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }

  const getEmployeesInBox = (performance: number, potential: number) => {
    const latestPositions = new Map<string, NineBoxPosition>();
    positions.forEach((pos) => {
      const existing = latestPositions.get(pos.employee_id);
      if (!existing || new Date(pos.assessment_date) > new Date(existing.assessment_date)) {
        latestPositions.set(pos.employee_id, pos);
      }
    });

    return employees.filter((emp) => {
      const pos = latestPositions.get(emp.id);
      return pos && pos.performance_level === performance && pos.potential_level === potential;
    });
  };

  const boxLabels = {
    '3-3': 'Star',
    '3-2': 'High Performer',
    '3-1': 'Solid Performer',
    '2-3': 'High Potential',
    '2-2': 'Core Player',
    '2-1': 'Effective Performer',
    '1-3': 'Emerging Talent',
    '1-2': 'Developing',
    '1-1': 'Needs Improvement',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">9-Box Matrix</h1>
        <p className="text-muted-foreground mt-2">Performance-Potential Matrix for Succession Planning</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Talent Matrix</CardTitle>
          <CardDescription>Visual representation of employee performance and potential</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-2">
            <div className="flex items-center justify-center text-sm font-medium text-muted-foreground">
              <div className="transform -rotate-90">Potential</div>
            </div>
            <div className="text-center text-sm font-medium text-muted-foreground">Low Performance</div>
            <div className="text-center text-sm font-medium text-muted-foreground">Medium Performance</div>
            <div className="text-center text-sm font-medium text-muted-foreground">High Performance</div>

            {[3, 2, 1].map((potential) => (
              <>
                <div key={`label-${potential}`} className="flex items-center justify-center text-sm font-medium text-muted-foreground">
                  {potential === 3 ? 'High' : potential === 2 ? 'Medium' : 'Low'}
                </div>
                {[1, 2, 3].map((performance) => {
                  const empsInBox = getEmployeesInBox(performance, potential);
                  const boxKey = `${performance}-${potential}` as keyof typeof boxLabels;
                  return (
                    <div
                      key={`${performance}-${potential}`}
                      className="min-h-[120px] border-2 rounded-lg p-3 bg-card hover:shadow-md transition-shadow"
                    >
                      <div className="text-xs font-semibold text-primary mb-2">{boxLabels[boxKey]}</div>
                      <div className="space-y-1">
                        {empsInBox.map((emp) => (
                          <Badge key={emp.id} variant="secondary" className="text-xs">
                            {emp.first_name} {emp.last_name}
                          </Badge>
                        ))}
                        {empsInBox.length === 0 && (
                          <p className="text-xs text-muted-foreground">No employees</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </>
            ))}
          </div>
          <div className="mt-4 text-center">
            <p className="text-sm font-medium text-muted-foreground">Performance →</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
