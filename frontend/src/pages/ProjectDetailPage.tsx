import { useParams, Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Building, MapPin, TrendingUp, Wallet, CheckCircle2 } from "lucide-react";
import { useState, useEffect } from "react";
import api from "@/services/api";
import { useAuth } from "@/hooks/useAuth";
import type { Project } from "@/types";

export default function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [investAmount, setInvestAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchProject();
  }, [id]);

  const fetchProject = async () => {
    try {
      const response = await api.get(`/projects/${id}`);
      setProject(response.data);
    } catch (err: any) {
      setError("Failed to fetch project details.");
    } finally {
      setLoading(false);
    }
  };

  const handleInvest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate("/login");
      return;
    }
    
    setError("");
    setSubmitting(true);
    try {
      await api.post("/investments", {
        project_id: id,
        amount: Number(investAmount)
      });
      setSuccess(true);
      fetchProject(); // Refresh project data
    } catch (err: any) {
      setError(err.response?.data?.message || "Investment failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="text-center py-20 animate-pulse">Loading project...</div>;
  if (!project) return <div className="text-center py-20 text-red-500">Project not found.</div>;

  const ownershipPercentage = investAmount 
    ? ((Number(investAmount) / project.funding_goal) * 100).toFixed(2)
    : "0.00";

  const annualROI = Math.round((project.projected_profit * 12 / project.funding_goal) * 100);

  return (
    <div className="space-y-6">
      <Link to="/projects" className="flex items-center text-sm text-muted-foreground hover:text-primary transition-colors">
        <ArrowLeft className="h-4 w-4 mr-1" /> Back to Projects
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="space-y-4">
            <div className="flex justify-between items-start">
              <h1 className="text-4xl font-bold text-slate-900">{project.title}</h1>
              <Badge className="text-sm px-3 py-1">{project.status.toUpperCase()}</Badge>
            </div>
            <div className="flex items-center text-muted-foreground">
              <MapPin className="h-5 w-5 mr-1" />
              {project.location}
            </div>
          </div>

          <div className="h-96 bg-slate-200 rounded-xl flex items-center justify-center border border-slate-100">
             <span className="text-slate-400 font-medium">Project Gallery</span>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-bold">About this project</h2>
            <p className="text-slate-600 leading-relaxed whitespace-pre-line">
              {project.description}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Projected Revenue</CardTitle>
              </CardHeader>
              <CardContent>
                <span className="text-2xl font-bold">€{project.projected_revenue}/mo</span>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Projected Expenses</CardTitle>
              </CardHeader>
              <CardContent>
                <span className="text-2xl font-bold text-red-500">€{project.projected_expenses}/mo</span>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Projected Profit</CardTitle>
              </CardHeader>
              <CardContent>
                <span className="text-2xl font-bold text-green-600">€{project.projected_profit}/mo</span>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Estimated Annual ROI</CardTitle>
              </CardHeader>
              <CardContent>
                <span className="text-2xl font-bold text-blue-600">{annualROI}%</span>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="space-y-6">
          <Card className="sticky top-24 border-primary/20 shadow-xl overflow-hidden">
            <div className="h-1 bg-primary w-full"></div>
            <CardHeader>
              <CardTitle>Invest in Project</CardTitle>
              <CardDescription>Join this funding round</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {success ? (
                <div className="bg-green-50 border border-green-100 p-6 rounded-lg text-center space-y-4">
                  <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto" />
                  <div>
                    <p className="font-bold text-green-800">Investment Successful!</p>
                    <p className="text-sm text-green-700">You've successfully invested in {project.title}.</p>
                  </div>
                  <Button onClick={() => setSuccess(false)} variant="outline" className="w-full">Invest More</Button>
                  <Link to="/dashboard" className="block text-sm text-primary font-medium hover:underline">View in Dashboard</Link>
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground font-medium">Raised: €{project.funding_raised.toLocaleString()}</span>
                      <span className="font-bold">{Math.round((project.funding_raised / project.funding_goal) * 100)}%</span>
                    </div>
                    <Progress value={(project.funding_raised / project.funding_goal) * 100} className="h-3" />
                    <div className="text-right text-xs text-muted-foreground">
                      Target: €{project.funding_goal.toLocaleString()}
                    </div>
                  </div>

                  <form onSubmit={handleInvest} className="space-y-4">
                    {error && <p className="text-xs text-red-500 font-medium">{error}</p>}
                    <div className="space-y-2">
                      <Label htmlFor="amount">Investment Amount (€)</Label>
                      <Input 
                        id="amount" 
                        type="number" 
                        placeholder="Min €100" 
                        min="100"
                        value={investAmount}
                        onChange={(e) => setInvestAmount(e.target.value)}
                        required
                        disabled={submitting || project.status !== 'live'}
                      />
                    </div>
                    
                    <div className="bg-slate-50 p-4 rounded-lg space-y-2 border border-slate-100">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Wallet Balance</span>
                        <span className="font-medium text-slate-900">€{user?.wallet_balance?.toLocaleString() || "0.00"}</span>
                      </div>
                      <div className="flex justify-between text-sm font-bold pt-2 border-t">
                        <span>Project Ownership</span>
                        <span className="text-primary">{ownershipPercentage}%</span>
                      </div>
                    </div>

                    <Button type="submit" className="w-full" size="lg" disabled={submitting || project.status !== 'live'}>
                      {submitting ? "Processing..." : project.status === 'live' ? "Invest Now" : "Funding Closed"}
                    </Button>
                  </form>
                </>
              )}
              
              <div className="flex items-center gap-2 text-xs text-muted-foreground justify-center">
                <Wallet className="h-3 w-3" /> Secure Payout Tracking
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-start gap-3">
                <Building className="h-5 w-5 text-primary shrink-0" />
                <div className="text-sm">
                  <p className="font-medium">Operator Managed</p>
                  <p className="text-muted-foreground text-xs leading-tight">Professional setup, furnishing, and ongoing management included.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <TrendingUp className="h-5 w-5 text-primary shrink-0" />
                <div className="text-sm">
                  <p className="font-medium">Monthly Payouts</p>
                  <p className="text-muted-foreground text-xs leading-tight">Your share of profits is automatically distributed to your wallet.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
