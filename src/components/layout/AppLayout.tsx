import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Users,
  Grid3x3,
  Briefcase,
  Award,
  BookOpen,
  ClipboardList,
  TrendingUp,
  BarChart3,
  Menu,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import routes from '@/routes';
import { useState } from 'react';

const iconMap: Record<string, React.ReactNode> = {
  Dashboard: <LayoutDashboard className="h-5 w-5" />,
  Employees: <Users className="h-5 w-5" />,
  '9-Box Matrix': <Grid3x3 className="h-5 w-5" />,
  'Roles & Success Profiles': <Briefcase className="h-5 w-5" />,
  Competencies: <Award className="h-5 w-5" />,
  'Development Resources': <BookOpen className="h-5 w-5" />,
  'IDP Plans': <ClipboardList className="h-5 w-5" />,
  'Gap Analysis': <TrendingUp className="h-5 w-5" />,
  'Reports & Analytics': <BarChart3 className="h-5 w-5" />,
};

interface AppLayoutProps {
  children: React.ReactNode;
}

function SidebarContent() {
  const location = useLocation();
  const visibleRoutes = routes.filter((route) => route.visible);

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-sidebar-border px-6 py-4">
        <h1 className="text-xl font-bold text-sidebar-foreground">POWERGRID IDP</h1>
        <p className="text-xs text-sidebar-foreground/70 mt-1">Management Platform</p>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {visibleRoutes.map((route) => {
          const isActive = location.pathname === route.path;
          return (
            <Link
              key={route.path}
              to={route.path}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                  : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
              )}
            >
              {iconMap[route.name]}
              <span>{route.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border px-6 py-4">
        <p className="text-xs text-sidebar-foreground/60">2025 POWERGRID IDP</p>
      </div>
    </div>
  );
}

export default function AppLayout({ children }: AppLayoutProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <aside className="hidden xl:flex xl:w-64 xl:flex-col bg-sidebar">
        <SidebarContent />
      </aside>

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="border-b border-border bg-card px-4 py-3 xl:px-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Sheet open={open} onOpenChange={setOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="xl:hidden">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-64 p-0 bg-sidebar">
                  <SidebarContent />
                </SheetContent>
              </Sheet>
              <h2 className="text-lg font-semibold text-foreground">HR Management</h2>
            </div>
            <div className="flex items-center gap-2">
              <div className="text-sm text-muted-foreground">HR Administrator</div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 xl:p-6">{children}</main>
      </div>
    </div>
  );
}
