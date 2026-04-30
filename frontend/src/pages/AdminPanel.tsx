import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle, XCircle, DollarSign, ShieldAlert, Loader2 } from "lucide-react";
import api from "@/services/api";
import type { Project } from "@/types";

export default function AdminPanel() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  
  // Distribution state
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [revenue, setRevenue] = useState("");
  const [expenses, setExpenses] = useState("");
  const [distributing, setDistributing] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await api.get("/projects");
      setProjects(response.data);
    } catch (error) {
      console.error("Failed to fetch projects", error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string, status: 'live' | 'closed') => {
    setProcessingId(id);
    try {
      await api.post(`/projects/${id}/approve`, { status });
      fetchProjects();
    } catch (error) {
      alert("Failed to update project status");
    } finally {
      setProcessingId(null);
    }
  };

  const handleDistribute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId) return;
    
    setDistributing(true);
    try {
      await api.post(`/distributions/${selectedProjectId}`, {
        total_revenue: Number(revenue),
        total_expenses: Number(expenses)
      });
      alert("Profits distributed successfully!");
      setRevenue("");
      setExpenses("");
    } catch (error: any) {
      alert(error.response?.data?.message || "Distribution failed");
    } finally {
      setDistributing(false);
    }
  };

  if (loading) return <div className="text-center py-20 animate-pulse">Loading Admin Panel...</div>;

  const pendingProjects = projects.filter(p => p.status === 'pending_approval');
  const liveProjects = projects.filter(p => p.status === 'live');

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Admin Panel</h1>
        <p className="text-muted-foreground">Platform oversight and financial management.</p>
      </div>

      <Tabs defaultValue="approvals">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="approvals">Approvals ({pendingProjects.length})</TabsTrigger>
          <TabsTrigger value="distributions">Distributions</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
        </TabsList>

        <TabsContent value="approvals" className="space-y-4 pt-4">
          <Card>
            <CardHeader>
              <CardTitle>Pending Approvals</CardTitle>
              <CardDescription>Review and launch new projects.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Project</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Goal</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pendingProjects.length > 0 ? pendingProjects.map((project) => (
                    <TableRow key={project.id}>
                      <TableCell className="font-medium">{project.title}</TableCell>
                      <TableCell>{project.location}</TableCell>
                      <TableCell>€{project.funding_goal.toLocaleString()}</TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="text-green-600 border-green-200 hover:bg-green-50"
                          onClick={() => handleApprove(project.id, 'live')}
                          disabled={processingId === project.id}
                        >
                          {processingId === project.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4 mr-1" />}
                          Approve
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="text-red-600 border-red-200 hover:bg-red-50"
                          onClick={() => handleApprove(project.id, 'closed')}
                          disabled={processingId === project.id}
                        >
                          <XCircle className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                        No pending approvals.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="distributions" className="space-y-4 pt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card>
              <CardHeader>
                <CardTitle>Trigger Monthly Payout</CardTitle>
                <CardDescription>Calculate and send payouts to investors.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleDistribute} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Select Project</Label>
                    <select 
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary"
                      value={selectedProjectId}
                      onChange={(e) => setSelectedProjectId(e.target.value)}
                      required
                    >
                      <option value="">Choose a live project...</option>
                      {liveProjects.map(p => (
                        <option key={p.id} value={p.id}>{p.title}</option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="revenue">Actual Revenue (€)</Label>
                      <Input 
                        id="revenue" 
                        type="number" 
                        placeholder="0.00" 
                        value={revenue}
                        onChange={(e) => setRevenue(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="expenses">Actual Expenses (€)</Label>
                      <Input 
                        id="expenses" 
                        type="number" 
                        placeholder="0.00" 
                        value={expenses}
                        onChange={(e) => setExpenses(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <Button className="w-full gap-2" disabled={distributing || !selectedProjectId}>
                    {distributing ? <Loader2 className="h-4 w-4 animate-spin" /> : <DollarSign className="h-4 w-4" />}
                    Calculate & Distribute
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Distribution Policy</CardTitle>
                <CardDescription>Standard platform profit split</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                 <div className="flex justify-between items-center border-b pb-2">
                   <div className="space-y-0.5">
                     <p className="text-sm font-medium">Investors Pool</p>
                     <p className="text-xs text-muted-foreground">Pro-rata by ownership</p>
                   </div>
                   <span className="font-bold text-lg">60%</span>
                 </div>
                 <div className="flex justify-between items-center border-b pb-2">
                   <div className="space-y-0.5">
                     <p className="text-sm font-medium">Operator Fee</p>
                     <p className="text-xs text-muted-foreground">Management & setup</p>
                   </div>
                   <span className="font-bold text-lg">30%</span>
                 </div>
                 <div className="flex justify-between items-center pb-2">
                   <div className="space-y-0.5">
                     <p className="text-sm font-medium">Platform Fee</p>
                     <p className="text-xs text-muted-foreground">StayFund service fee</p>
                   </div>
                   <span className="font-bold text-lg text-primary">10%</span>
                 </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="users" className="pt-4">
          <Card>
            <CardHeader>
              <CardTitle>User Management</CardTitle>
              <CardDescription>User role control is restricted to Root Admin.</CardDescription>
            </CardHeader>
            <CardContent>
               <div className="bg-slate-50 border border-dashed rounded-lg p-12 text-center">
                 <ShieldAlert className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
                 <p className="text-sm text-muted-foreground italic">
                   Direct user management database access required for this MVP phase.
                 </p>
               </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
