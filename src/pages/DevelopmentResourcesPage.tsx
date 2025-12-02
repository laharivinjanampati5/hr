import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function DevelopmentResourcesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Development Resources</h1>
        <p className="text-muted-foreground mt-2">Catalog of training programs and development opportunities</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Coming Soon</CardTitle>
          <CardDescription>This feature is under development</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            This page will provide comprehensive Development Resources functionality.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
