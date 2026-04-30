import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import api from "@/services/api";
import type { Project } from "@/types";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await api.get("/projects");
      setProjects(response.data);
    } catch (err: any) {
      setError("Failed to fetch projects. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-muted-foreground animate-pulse">Loading projects...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500 font-medium">{error}</p>
        <Button onClick={fetchProjects} className="mt-4" variant="outline">Retry</Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Investment Projects</h1>
        <p className="text-muted-foreground text-lg">
          Browse active projects and fund the setup of short-term rental apartments.
        </p>
      </div>

      {projects.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">No active projects at the moment. Check back later!</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <Card key={project.id} className="overflow-hidden flex flex-col group hover:shadow-md transition-shadow">
              <div className="h-48 bg-slate-200 flex items-center justify-center group-hover:bg-slate-300 transition-colors relative">
                <Badge className="absolute top-4 right-4 shadow-sm" variant={project.status === 'live' ? 'default' : 'secondary'}>
                  {project.status.toUpperCase()}
                </Badge>
                <span className="text-slate-400 font-medium">Project Image</span>
              </div>
              <CardHeader>
                <div>
                  <CardTitle className="text-xl">{project.title}</CardTitle>
                  <CardDescription>{project.location}</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 flex-grow">
                <p className="text-sm line-clamp-2 text-slate-600">{project.description}</p>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Funding Progress</span>
                    <span className="font-medium">
                      {Math.round((project.funding_raised / project.funding_goal) * 100)}%
                    </span>
                  </div>
                  <Progress value={(project.funding_raised / project.funding_goal) * 100} className="h-2" />
                  <div className="flex justify-between text-sm">
                    <span className="font-bold">€{project.funding_raised.toLocaleString()}</span>
                    <span className="text-muted-foreground">of €{project.funding_goal.toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex justify-between items-center py-2 border-t border-b border-slate-50">
                  <span className="text-sm text-muted-foreground">Est. Annual ROI</span>
                  <span className="font-bold text-green-600">
                    {Math.round((project.projected_profit * 12 / project.funding_goal) * 100)}%
                  </span>
                </div>
              </CardContent>
              <CardFooter>
                <Link to={`/projects/${project.id}`} className="w-full">
                  <Button className="w-full">View Details</Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
