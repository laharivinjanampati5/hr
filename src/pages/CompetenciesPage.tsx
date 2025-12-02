import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { getCompetencies, createCompetency, deleteCompetency } from '@/db/api';
import type { Competency, CompetencyFormData } from '@/types/types';
import { COMPETENCY_CATEGORIES } from '@/types/types';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

export default function CompetenciesPage() {
  const [competencies, setCompetencies] = useState<Competency[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState<CompetencyFormData>({
    name: '',
    category: 'Leadership',
    description: '',
  });
  const { toast } = useToast();

  useEffect(() => {
    loadCompetencies();
  }, []);

  async function loadCompetencies() {
    try {
      setLoading(true);
      const data = await getCompetencies();
      setCompetencies(data);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load competencies',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateCompetency() {
    try {
      await createCompetency(formData);
      toast({
        title: 'Success',
        description: 'Competency created successfully',
      });
      setDialogOpen(false);
      loadCompetencies();
      resetForm();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to create competency',
        variant: 'destructive',
      });
    }
  }

  async function handleDeleteCompetency(id: string) {
    if (!confirm('Are you sure you want to delete this competency?')) return;

    try {
      await deleteCompetency(id);
      toast({
        title: 'Success',
        description: 'Competency deleted successfully',
      });
      loadCompetencies();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete competency',
        variant: 'destructive',
      });
    }
  }

  function resetForm() {
    setFormData({
      name: '',
      category: 'Leadership',
      description: '',
    });
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Leadership':
        return 'bg-primary text-primary-foreground';
      case 'Technical':
        return 'bg-accent text-accent-foreground';
      case 'Functional':
        return 'bg-success text-success-foreground';
      default:
        return 'bg-secondary text-secondary-foreground';
    }
  };

  const groupedCompetencies = competencies.reduce(
    (acc, comp) => {
      if (!acc[comp.category]) acc[comp.category] = [];
      acc[comp.category].push(comp);
      return acc;
    },
    {} as Record<string, Competency[]>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Competencies</h1>
          <p className="text-muted-foreground mt-2">Manage organizational competencies and skills</p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Competency
        </Button>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full bg-muted" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedCompetencies).map(([category, comps]) => (
            <Card key={category}>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Badge className={getCategoryColor(category)}>{category}</Badge>
                  <CardTitle>{category} Competencies</CardTitle>
                </div>
                <CardDescription>{comps.length} competencies in this category</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {comps.map((comp) => (
                        <TableRow key={comp.id}>
                          <TableCell className="font-medium">{comp.name}</TableCell>
                          <TableCell className="text-muted-foreground">{comp.description}</TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteCompetency(comp.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Competency</DialogTitle>
            <DialogDescription>Create a new competency for the organization</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Competency Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Strategic Thinking"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData({ ...formData, category: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(COMPETENCY_CATEGORIES).map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Brief description of the competency"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateCompetency}>Create Competency</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
