import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ArrowRight, Building2, TrendingUp, Users, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import api from "@/services/api";
import type { Project } from "@/types";

export default function LandingPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedProjects();
  }, []);

  const fetchFeaturedProjects = async () => {
    try {
      const response = await api.get("/projects");
      setProjects(response.data.slice(0, 3));
    } catch (error) {
      console.error("Failed to fetch featured projects", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-24 pb-20">
      {/* Hero Section */}
      <section className="text-center space-y-8 py-16 px-4">
        <div className="inline-flex items-center rounded-full border px-4 py-1.5 text-sm font-medium bg-white shadow-sm mb-4">
          <span className="flex h-2 w-2 rounded-full bg-primary mr-2"></span>
          Now live in 5 major European cities
        </div>
        <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl text-slate-900 max-w-4xl mx-auto leading-tight">
          Invest in the Future of <span className="text-primary">Short-Term Rentals</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Fund the setup of high-yield Airbnb-style apartments and receive monthly profit distributions. High returns, low barrier to entry.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
          <Link to="/projects">
            <Button size="lg" className="gap-2 px-8 h-14 text-lg">
              Browse Projects <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
          <Link to="/register">
            <Button size="lg" variant="outline" className="px-8 h-14 text-lg">
              Become an Investor
            </Button>
          </Link>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="space-y-12">
        <div className="flex justify-between items-end">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Featured Projects</h2>
            <p className="text-muted-foreground">Hand-picked rental opportunities with proven potential.</p>
          </div>
          <Link to="/projects" className="text-primary font-medium flex items-center hover:underline">
            View all <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {projects.map((project) => (
              <Card key={project.id} className="overflow-hidden hover:shadow-lg transition-shadow border-slate-200">
                <div className="h-48 bg-slate-100 flex items-center justify-center relative">
                   <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded text-xs font-bold shadow-sm">
                     {Math.round((project.projected_profit * 12 / project.funding_goal) * 100)}% ROI
                   </div>
                   <Building2 className="h-12 w-12 text-slate-300" />
                </div>
                <CardHeader>
                  <CardTitle className="text-xl">{project.title}</CardTitle>
                  <CardDescription>{project.location}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-600 line-clamp-2 mb-4">
                    {project.description}
                  </p>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Funding Goal</span>
                    <span className="font-bold">€{project.funding_goal.toLocaleString()}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Stats/Features */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-12 bg-slate-900 text-white rounded-3xl p-12 shadow-2xl">
        <div className="space-y-4">
          <div className="bg-primary/20 w-12 h-12 rounded-lg flex items-center justify-center mb-6">
            <Building2 className="h-6 w-6 text-primary" />
          </div>
          <h3 className="text-xl font-bold text-white">Expert Curation</h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            We partner with experienced operators to identify high-potential rental projects in prime locations.
          </p>
        </div>
        <div className="space-y-4">
          <div className="bg-primary/20 w-12 h-12 rounded-lg flex items-center justify-center mb-6">
            <Users className="h-6 w-6 text-primary" />
          </div>
          <h3 className="text-xl font-bold text-white">Low Barrier</h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            Start investing with as little as €100. Diversify your portfolio across multiple rental projects easily.
          </p>
        </div>
        <div className="space-y-4">
          <div className="bg-primary/20 w-12 h-12 rounded-lg flex items-center justify-center mb-6">
            <TrendingUp className="h-6 w-6 text-primary" />
          </div>
          <h3 className="text-xl font-bold text-white">Monthly Yield</h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            Receive your share of profits every month. Track performance and payouts directly from your dashboard.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary text-primary-foreground rounded-3xl p-16 text-center space-y-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <circle cx="50" cy="50" r="40" fill="white" />
          </svg>
        </div>
        <h2 className="text-4xl font-bold">Ready to start earning?</h2>
        <p className="text-xl opacity-90 max-w-xl mx-auto leading-relaxed">
          Join hundreds of investors who are funding the next generation of short-term rental apartments.
        </p>
        <Link to="/register" className="inline-block">
          <Button size="lg" variant="secondary" className="font-bold px-12 h-14 text-lg text-primary shadow-xl">
            Create Your Account
          </Button>
        </Link>
      </section>
    </div>
  );
}
