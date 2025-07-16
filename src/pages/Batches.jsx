import React, { useEffect, useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import batchService from '@/lib/batchService';
import departmentService from '@/lib/departmentService';
import { 
  Plus, 
  Pencil, 
  Trash, 
  Loader2, 
  Search, 
  ChevronDown, 
  ChevronRight, 
  Calendar,
  GraduationCap,
  Users,
  Building2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { DayPicker } from 'react-day-picker';
import { format, parse } from 'date-fns';
import { useToast } from '@/components/ui/use-toast';
import 'react-day-picker/dist/style.css';

const Batches = () => {
  const [batches, setBatches] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [departmentId, setDepartmentId] = useState('');
  const [editingBatch, setEditingBatch] = useState(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletingBatch, setDeletingBatch] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedDepartments, setExpandedDepartments] = useState(new Set());
  const [batchName, setBatchName] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [batchData, departmentData] = await Promise.all([
        batchService.getAll(),
        departmentService.getAll(),
      ]);
      setBatches(batchData);
      setDepartments(departmentData);
      // Expand all departments by default
      setExpandedDepartments(new Set(departmentData.map(dept => dept._id)));
    } catch (error) {
      console.error('Failed to fetch data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load data',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenDialog = (batch) => {
    if (batch) {
      setEditingBatch(batch);
      setSelectedDate(parse(batch.year, 'MMM yyyy', new Date()));
      setDepartmentId(typeof batch.department === 'string' ? batch.department : batch.department._id);
      setBatchName(batch.name);
    } else {
      setEditingBatch(null);
      setSelectedDate(null);
      setDepartmentId('');
      setBatchName('');
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingBatch(null);
    setSelectedDate(null);
    setDepartmentId('');
    setBatchName('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!departmentId) {
      toast({
        title: 'Error',
        description: 'Please select a department',
        variant: 'destructive',
      });
      return;
    }
    
    if (!selectedDate) {
      toast({
        title: 'Error',
        description: 'Please select a batch year',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const formattedYear = format(selectedDate, 'MMM yyyy');
      const batchData = {
        department: departmentId,
        year: formattedYear,
        name: batchName
      };

      if (editingBatch) {
        await batchService.update(editingBatch._id, batchData);
        toast({
          title: 'Success',
          description: 'Batch updated successfully!',
        });
      } else {
        await batchService.create(batchData);
        toast({
          title: 'Success',
          description: 'Batch created successfully!',
        });
      }
      
      handleCloseDialog();
      fetchData();
    } catch (error) {
      console.error('Failed to save batch:', error);
      toast({
        title: 'Error',
        description: `Failed to ${editingBatch ? 'update' : 'create'} batch`,
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenDeleteDialog = (batch) => {
    setDeletingBatch(batch);
    setIsDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!deletingBatch) return;
    
    setIsSubmitting(true);
    try {
      await batchService.delete(deletingBatch._id);
      toast({
        title: 'Success',
        description: 'Batch deleted successfully!',
      });
      setIsDeleteDialogOpen(false);
      fetchData();
    } catch (error) {
      console.error('Failed to delete batch:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete batch',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleDepartmentExpansion = (departmentId) => {
    const newExpanded = new Set(expandedDepartments);
    if (newExpanded.has(departmentId)) {
      newExpanded.delete(departmentId);
    } else {
      newExpanded.add(departmentId);
    }
    setExpandedDepartments(newExpanded);
  };

  const getBatchesByDepartment = (departmentId) => {
    return batches.filter(batch => {
      const batchDeptId = typeof batch.department === 'string' 
        ? batch.department 
        : batch.department?._id;
      return batchDeptId === departmentId;
    });
  };

  const getFilteredDepartments = () => {
    if (!searchQuery) return departments;
    
    return departments.filter(department => {
      const departmentMatches = department.name.toLowerCase().includes(searchQuery.toLowerCase());
      const departmentBatches = getBatchesByDepartment(department._id);
      const batchMatches = departmentBatches.some(batch => 
        batch.year.toLowerCase().includes(searchQuery.toLowerCase())
      );
      return departmentMatches || batchMatches;
    });
  };

  const datePickerFooter = selectedDate
    ? `Selected: ${format(selectedDate, 'MMM yyyy')}`
    : 'Please select a month and year.';

  return (
    <MainLayout requiredRole="admin">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-heading font-bold flex items-center gap-2">
            <Building2 className="h-8 w-8 text-primary" />
            Department Batches
          </h1>
          <p className="text-muted-foreground mt-1">Organize and manage batches by department</p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Batch
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5" />
                All Departments & Batches
              </CardTitle>
              <CardDescription>View batches organized by their respective departments</CardDescription>
            </div>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search departments or batches..."
                className="pl-8 w-[280px]"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-12">
              <div className="text-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
                <p className="text-muted-foreground">Loading departments and batches...</p>
              </div>
            </div>
          ) : getFilteredDepartments().length === 0 ? (
            <div className="text-center py-12">
              <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No departments found</h3>
              <p className="text-muted-foreground">
                {searchQuery ? 'No departments match your search.' : 'No departments available.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {getFilteredDepartments().map((department) => {
                const departmentBatches = getBatchesByDepartment(department._id);
                const isExpanded = expandedDepartments.has(department._id);
                
                return (
                  <Card key={department._id} className="border-l-4 border-l-primary/20">
                    <CardContent className="p-0">
                      {/* Department Header */}
                      <div 
                        className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                        onClick={() => toggleDepartmentExpansion(department._id)}
                      >
                        <div className="flex items-center gap-3">
                          {isExpanded ? (
                            <ChevronDown className="h-5 w-5 text-muted-foreground" />
                          ) : (
                            <ChevronRight className="h-5 w-5 text-muted-foreground" />
                          )}
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                              <Building2 className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-lg">{department.name}</h3>
                              {department.description && (
                                <p className="text-sm text-muted-foreground">{department.description}</p>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant="secondary" className="gap-1">
                            <Users className="h-3 w-3" />
                            {departmentBatches.length} {departmentBatches.length === 1 ? 'batch' : 'batches'}
                          </Badge>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDepartmentId(department._id);
                              handleOpenDialog();
                            }}
                            className="gap-1"
                          >
                            <Plus className="h-3 w-3" />
                            Add Batch
                          </Button>
                        </div>
                      </div>

                      {/* Batches List */}
                      {isExpanded && (
                        <div className="border-t bg-muted/20">
                          {departmentBatches.length === 0 ? (
                            <div className="p-8 text-center">
                              <GraduationCap className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
                              <p className="text-muted-foreground mb-4">No batches in this department yet</p>
                              <Button
                                size="sm"
                                onClick={() => {
                                  setDepartmentId(department._id);
                                  handleOpenDialog();
                                }}
                                className="gap-2"
                              >
                                <Plus className="h-3 w-3" />
                                Add First Batch
                              </Button>
                            </div>
                          ) : (
                            <div className="p-4">
                              <div className="grid gap-3">
                                {departmentBatches.map((batch) => (
                                  <div
                                    key={batch._id}
                                    className="flex items-center justify-between p-3 bg-background rounded-lg border hover:shadow-sm transition-all"
                                  >
                                    <div className="flex items-center gap-3">
                                      <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center">
                                        <Calendar className="h-4 w-4 text-primary" />
                                      </div>
                                      <div>
                                        <div className="font-medium">{batch.year}</div>
                                        <div className="text-xs text-muted-foreground">
                                          Created: {new Date(batch.createdAt || Date.now()).toLocaleDateString()}
                                        </div>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleOpenDialog(batch)}
                                        className="gap-1"
                                      >
                                        <Pencil className="h-3 w-3" />
                                        Edit
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleOpenDeleteDialog(batch)}
                                        className="gap-1 text-destructive hover:text-destructive"
                                      >
                                        <Trash className="h-3 w-3" />
                                        Delete
                                      </Button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Batch Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5" />
              {editingBatch ? 'Edit Batch' : 'Create New Batch'}
            </DialogTitle>
            <DialogDescription>
              {editingBatch
                ? 'Update the batch details below'
                : 'Add a new batch to your selected department'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-6 py-4">
              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Select
                  value={departmentId}
                  onValueChange={setDepartmentId}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((department) => (
                      <SelectItem key={department._id} value={department._id}>
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4" />
                          {department.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="batch-name">Batch Name</Label>
                <Input
                  id="batch-name"
                  placeholder="Enter batch name (e.g. Batch 75, July 2025 A)"
                  value={batchName}
                  onChange={(e) => setBatchName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="batch-year">Batch Year</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal"
                    >
                      <Calendar className="mr-2 h-4 w-4" />
                      {selectedDate ? format(selectedDate, 'MMM yyyy') : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <DayPicker
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      showOutsideDays={true}
                      disabled={{ before: new Date(2000, 0, 1), after: new Date(2030, 11, 31) }}
                      defaultMonth={selectedDate || new Date()}
                      modifiersClassNames={{
                        selected: 'bg-primary text-primary-foreground',
                        today: 'bg-accent text-accent-foreground',
                      }}
                      captionLayout="dropdown-buttons"
                      fromYear={2000}
                      toYear={2030}
                    />
                    <div className="p-3 text-sm text-muted-foreground border-t">
                      {datePickerFooter}
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseDialog}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {editingBatch ? 'Updating...' : 'Creating...'}
                  </>
                ) : (
                  <>{editingBatch ? 'Update Batch' : 'Create Batch'}</>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <Trash className="h-5 w-5" />
              Delete Batch
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the batch <strong>{deletingBatch?.year}</strong>? 
              This action cannot be undone and will permanently remove all associated data.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash className="mr-2 h-4 w-4" />
                  Delete Batch
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
};

export default Batches;