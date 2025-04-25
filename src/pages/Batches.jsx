import React, { useEffect, useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import batchService from '@/lib/batchService';
import departmentService from '@/lib/departmentService';
import { Plus, Pencil, Trash, Loader2, Search, ArrowUpDown, Calendar } from 'lucide-react';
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from '@/components/ui/pagination';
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
import { DayPicker } from 'react-day-picker';
import { format, parse } from 'date-fns';
import { useToast } from '@/components/ui/use-toast';
import 'react-day-picker/dist/style.css';

const Batches = () => {
  const [batches, setBatches] = useState([]);
  const [filteredBatches, setFilteredBatches] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null); // Date object for date picker
  const [departmentId, setDepartmentId] = useState('');
  const [editingBatch, setEditingBatch] = useState(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletingBatch, setDeletingBatch] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState({ key: 'year', direction: 'ascending' });
  const { toast } = useToast();

  const itemsPerPage = 5;

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const filtered = batches.filter(batch => {
      const batchYear = batch.year.toLowerCase();
      const departmentName = typeof batch.department === 'string'
        ? getDepartmentName(batch.department).toLowerCase()
        : batch.department?.name.toLowerCase();
      
      return batchYear.includes(searchQuery.toLowerCase()) || 
             departmentName.includes(searchQuery.toLowerCase());
    });
    
    setFilteredBatches(filtered);
    setCurrentPage(1);
  }, [searchQuery, batches]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [batchData, departmentData] = await Promise.all([
        batchService.getAll(),
        departmentService.getAll(),
      ]);
      setBatches(batchData);
      setFilteredBatches(batchData);
      setDepartments(departmentData);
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
      // Parse "MMM YYYY" (e.g., "Oct 2024") to Date object
      setSelectedDate(parse(batch.year, 'MMM yyyy', new Date()));
      setDepartmentId(typeof batch.department === 'string' ? batch.department : batch.department._id);
    } else {
      setEditingBatch(null);
      setSelectedDate(null);
      setDepartmentId('');
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingBatch(null);
    setSelectedDate(null);
    setDepartmentId('');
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
      const formattedYear = format(selectedDate, 'MMM yyyy'); // e.g., "Oct 2024"
      if (editingBatch) {
        await batchService.update(editingBatch._id, { 
          year: formattedYear, 
          department: departmentId 
        });
        toast({
          title: 'Success',
          description: 'Batch updated successfully!',
        });
      } else {
        await batchService.create({ 
          year: formattedYear, 
          department: departmentId 
        });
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

  const getDepartmentName = (departmentId) => {
    const department = departments.find(d => d._id === departmentId);
    return department ? department?.name : 'Unknown Department';
  };

  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const sortedBatches = React.useMemo(() => {
    const sortableBatches = [...filteredBatches];
    if (sortConfig.key) {
      sortableBatches.sort((a, b) => {
        if (sortConfig.key === 'department') {
          const deptA = typeof a.department === 'string' 
            ? getDepartmentName(a.department)
            : a.department?.name;
          
          const deptB = typeof b.department === 'string' 
            ? getDepartmentName(b.department)
            : b.department?.name;
          
          if (deptA < deptB) {
            return sortConfig.direction === 'ascending' ? -1 : 1;
          }
          if (deptA > deptB) {
            return sortConfig.direction === 'ascending' ? 1 : -1;
          }
          return 0;
        }
        
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableBatches;
  }, [filteredBatches, sortConfig, departments]);

  const totalPages = Math.ceil(sortedBatches.length / itemsPerPage);
  const paginatedBatches = sortedBatches.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getPageNumbers = () => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    
    if (currentPage <= 3) {
      return [1, 2, 3, 4, 'ellipsis', totalPages];
    }
    
    if (currentPage >= totalPages - 2) {
      return [1, 'ellipsis', totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    }
    
    return [1, 'ellipsis', currentPage - 1, currentPage, currentPage + 1, 'ellipsis', totalPages];
  };

  // Date picker footer (optional, for display)
  const datePickerFooter = selectedDate
    ? `Selected: ${format(selectedDate, 'MMM yyyy')}`
    : 'Please select a month and year.';

  return (
    <MainLayout requiredRole="admin">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-heading font-bold">Batches</h1>
        <Button onClick={() => handleOpenDialog()}>
          <Plus className="h-4 w-4 mr-2" />
          Add Batch
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>All Batches</CardTitle>
              <CardDescription>Manage student batches across departments</CardDescription>
            </div>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search batches or departments..."
                className="pl-8 w-[250px]"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : paginatedBatches.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {searchQuery ? 'No batches match your search.' : 'No batches found. Create your first batch.'}
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead 
                      className="cursor-pointer"
                      onClick={() => requestSort('year')}
                    >
                      <div className="flex items-center">
                        Year
                        {sortConfig.key === 'year' && (
                          <ArrowUpDown className={`ml-2 h-4 w-4 ${sortConfig.direction === 'ascending' ? 'rotate-0' : 'rotate-180'}`} />
                        )}
                      </div>
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer"
                      onClick={() => requestSort('department')}
                    >
                      <div className="flex items-center">
                        Department
                        {sortConfig.key === 'department' && (
                          <ArrowUpDown className={`ml-2 h-4 w-4 ${sortConfig.direction === 'ascending' ? 'rotate-0' : 'rotate-180'}`} />
                        )}
                      </div>
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer"
                      onClick={() => requestSort('createdAt')}
                    >
                      <div className="flex items-center">
                        Created At
                        {sortConfig.key === 'createdAt' && (
                          <ArrowUpDown className={`ml-2 h-4 w-4 ${sortConfig.direction === 'ascending' ? 'rotate-0' : 'rotate-180'}`} />
                        )}
                      </div>
                    </TableHead>
                    <TableHead className="w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedBatches.map((batch) => (
                    <TableRow key={batch._id}>
                      <TableCell className="font-medium">{batch.year}</TableCell>
                      <TableCell>
                        {typeof batch.department === 'string' 
                          ? getDepartmentName(batch.department)
                          : batch.department?.name}
                      </TableCell>
                      <TableCell>
                        {new Date(batch.createdAt || Date.now()).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleOpenDialog(batch)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleOpenDeleteDialog(batch)}
                          >
                            <Trash className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              
              {totalPages > 1 && (
                <div className="mt-4">
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious 
                          onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                          className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                        />
                      </PaginationItem>
                      
                      {getPageNumbers().map((page, index) => (
                        <PaginationItem key={index}>
                          {page === 'ellipsis' ? (
                            <PaginationEllipsis />
                         
                          ) : (
                            <PaginationLink
                              isActive={currentPage === page}
                              onClick={() => setCurrentPage(page)}
                              className="cursor-pointer"
                            >
                              {page}
                            </PaginationLink>
                          )}
                        </PaginationItem>
                      ))}
                      
                      <PaginationItem>
                        <PaginationNext 
                          onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                          className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingBatch ? 'Edit Batch' : 'Create Batch'}
            </DialogTitle>
            <DialogDescription>
              {editingBatch
                ? 'Update batch details below'
                : 'Add a new batch to your school'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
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
                      captionLayout="dropdown-buttons" // Show month/year dropdowns
                      fromYear={2000}
                      toYear={2030}
                    />
                    <div className="p-3 text-sm text-muted-foreground">{datePickerFooter}</div>
                  </PopoverContent>
                </Popover>
              </div>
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
                        {department?.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                  <>{editingBatch ? 'Update' : 'Create'}</>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Batch</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete Batch {deletingBatch?.year}? This action cannot be undone.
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
                'Delete'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
};

export default Batches;