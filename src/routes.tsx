import type { ReactNode } from 'react';
import DashboardPage from './pages/DashboardPage';
import EmployeesPage from './pages/EmployeesPage';
import EmployeeDetailPage from './pages/EmployeeDetailPage';
import NineBoxMatrixPage from './pages/NineBoxMatrixPage';
import RolesPage from './pages/RolesPage';
import CompetenciesPage from './pages/CompetenciesPage';
import DevelopmentResourcesPage from './pages/DevelopmentResourcesPage';
import IDPPlansPage from './pages/IDPPlansPage';
import IDPDetailPage from './pages/IDPDetailPage';
import GapAnalysisPage from './pages/GapAnalysisPage';
import ReportsPage from './pages/ReportsPage';

interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
}

const routes: RouteConfig[] = [
  {
    name: 'Dashboard',
    path: '/',
    element: <DashboardPage />,
    visible: true,
  },
  {
    name: 'Employees',
    path: '/employees',
    element: <EmployeesPage />,
    visible: true,
  },
  {
    name: 'Employee Detail',
    path: '/employees/:id',
    element: <EmployeeDetailPage />,
    visible: false,
  },
  {
    name: '9-Box Matrix',
    path: '/nine-box',
    element: <NineBoxMatrixPage />,
    visible: true,
  },
  {
    name: 'Roles & Success Profiles',
    path: '/roles',
    element: <RolesPage />,
    visible: true,
  },
  {
    name: 'Competencies',
    path: '/competencies',
    element: <CompetenciesPage />,
    visible: true,
  },
  {
    name: 'Development Resources',
    path: '/resources',
    element: <DevelopmentResourcesPage />,
    visible: true,
  },
  {
    name: 'IDP Plans',
    path: '/idp-plans',
    element: <IDPPlansPage />,
    visible: true,
  },
  {
    name: 'IDP Detail',
    path: '/idp-plans/:id',
    element: <IDPDetailPage />,
    visible: false,
  },
  {
    name: 'Gap Analysis',
    path: '/gap-analysis',
    element: <GapAnalysisPage />,
    visible: true,
  },
  {
    name: 'Reports & Analytics',
    path: '/reports',
    element: <ReportsPage />,
    visible: true,
  },
];

export default routes;
