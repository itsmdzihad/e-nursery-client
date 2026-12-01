import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Construction } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface AdminStagePageProps {
  title: string;
  description: string;
  endpoints: string[];
}

const AdminStagePage: React.FC<AdminStagePageProps> = ({
  title,
  description,
  endpoints,
}) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {title}
            </h1>
            <Badge variant="warning">Staged Next</Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>

        <Button asChild variant="outline" className="gap-2">
          <Link to="/dashboard/admin/categories">
            <ArrowLeft className="h-4 w-4" />
            Back to Categories
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary">
              <Construction className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-lg">
                Planned OpenAPI Endpoints
              </CardTitle>
              <CardDescription>
                Ready to design once Categories and Products are finalized.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-2 sm:grid-cols-2">
            {endpoints.map((ep) => (
              <li
                key={ep}
                className="rounded-lg border border-border bg-secondary/40 px-3 py-2 font-mono text-xs text-foreground"
              >
                {ep}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminStagePage;
