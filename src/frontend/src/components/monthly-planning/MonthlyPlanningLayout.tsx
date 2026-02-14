import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

interface MonthlyPlanningLayoutProps {
  title: string;
  description: string;
  children: React.ReactNode;
}

export default function MonthlyPlanningLayout({ title, description, children }: MonthlyPlanningLayoutProps) {
  return (
    <div className="max-w-6xl mx-auto">
      <Card className="shadow-lg">
        <CardHeader className="space-y-1 pb-4">
          <CardTitle className="text-2xl font-bold">{title}</CardTitle>
          <CardDescription className="text-base">{description}</CardDescription>
        </CardHeader>
        <Separator />
        <CardContent className="pt-6">{children}</CardContent>
      </Card>
    </div>
  );
}
