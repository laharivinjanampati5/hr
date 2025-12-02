import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, Grid3x3, ClipboardList, TrendingUp, ArrowRight } from 'lucide-react';
import { getEmployees, getIDPPlans, getNineBoxPositions } from '@/db/api';
import type { Employee, IDPPlan, NineBoxPosition } from '@/types/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalEmployees: 0,
    activeIDPs: 0,
    nineBoxAssessed: 0,
    pendingReviews: 0,
  });

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const [employees, idpPlans, nineBoxData] = await Promise.all([
          getEmployees(),
          getIDPPlans(),
          getNineBoxPositions(),
        ]);

        const activeIDPs = idpPlans.filter((plan) => plan.status === 'Active').length;
        const uniqueEmployeesInNineBox = new Set(nineBoxData.map((nb) => nb.employee_id)).size;

        setStats({
          totalEmployees: employees.length,
          activeIDPs,
          nineBoxAssessed: uniqueEmployeesInNineBox,
          pendingReviews: idpPlans.filter((plan) => plan.status === 'Draft').length,
        });
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setLoading(false);
      }
    }

    loadDashboardData();
  }, []);

  const statCards = [
    {
      title: 'Total Employees',
      value: stats.totalEmployees,
      icon: Users,
      description: 'Active employees in system',
      link: '/employees',
      color: 'text-primary',
    },
    {
      title: 'Active IDPs',
      value: stats.activeIDPs,
      icon: ClipboardList,
      description: 'Development plans in progress',
      link: '/idp-plans',
      color: 'text-accent',
    },
    {
      title: '9-Box Assessed',
      value: stats.nineBoxAssessed,
      icon: Grid3x3,
      description: 'Employees with matrix position',
      link: '/nine-box',
      color: 'text-success',
    },
    {
      title: 'Pending Reviews',
      value: stats.pendingReviews,
      icon: TrendingUp,
      description: 'Draft IDPs awaiting approval',
      link: '/idp-plans',
      color: 'text-warning',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-2">
          Welcome to the POWERGRID IDP Management Platform
        </p>
      </div>

      <div className="grid gap-4 xl:grid-cols-4 grid-cols-1 md:grid-cols-2">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <Icon className={`h-5 w-5 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-8 w-20 bg-muted" />
                ) : (
                  <div className="text-3xl font-bold text-foreground">{stat.value}</div>
                )}
                <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
                <Link to={stat.link}>
                  <Button variant="link" className="px-0 mt-2 h-auto text-primary">
                    View details <ArrowRight className="ml-1 h-3 w-3" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-2 grid-cols-1">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks and operations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link to="/employees">
              <Button variant="outline" className="w-full justify-start">
                <Users className="mr-2 h-4 w-4" />
                Manage Employees
              </Button>
            </Link>
            <Link to="/nine-box">
              <Button variant="outline" className="w-full justify-start">
                <Grid3x3 className="mr-2 h-4 w-4" />
                Update 9-Box Matrix
              </Button>
            </Link>
            <Link to="/gap-analysis">
              <Button variant="outline" className="w-full justify-start">
                <TrendingUp className="mr-2 h-4 w-4" />
                Perform Gap Analysis
              </Button>
            </Link>
            <Link to="/idp-plans">
              <Button variant="outline" className="w-full justify-start">
                <ClipboardList className="mr-2 h-4 w-4" />
                Create IDP Plan
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System Overview</CardTitle>
            <CardDescription>Platform capabilities and features</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-sm text-foreground mb-1">
                  Employee Management
                </h4>
                <p className="text-xs text-muted-foreground">
                  Comprehensive employee profiles with performance ratings, competencies, and career
                  aspirations
                </p>
              </div>
              <div>
                <h4 className="font-medium text-sm text-foreground mb-1">
                  9-Box Matrix Analysis
                </h4>
                <p className="text-xs text-muted-foreground">
                  Visual performance-potential matrix for succession planning and talent
                  identification
                </p>
              </div>
              <div>
                <h4 className="font-medium text-sm text-foreground mb-1">
                  AI-Powered Recommendations
                </h4>
                <p className="text-xs text-muted-foreground">
                  Intelligent development plan suggestions based on competency gaps and
                  organizational needs
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
