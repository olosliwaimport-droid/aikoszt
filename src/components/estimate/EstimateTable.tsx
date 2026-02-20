
import type { Estimate } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { cn } from '@/lib/utils';

interface EstimateTableProps {
  estimate: Estimate;
}

// A mapping from provider/model keys to display-friendly names
const modelDisplayNames: Record<string, string> = {
  'gemini-1.5-pro': 'Gemini 1.5 Pro',
  'gpt-4o': 'GPT-4o',
};

export default function EstimateTable({ estimate }: EstimateTableProps) {
  if (!estimate) return null;

  const { title, items, processedBy } = estimate;
  const modelName = processedBy?.model ? modelDisplayNames[processedBy.model] || processedBy.model : 'N/A';

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="grid gap-2">
          <CardTitle>{title || 'Kosztorys'}</CardTitle>
          <CardDescription>
            Wygenerowano {new Date().toLocaleDateString()}.
          </CardDescription>
        </div>
        {processedBy && (
          <div className="flex flex-col items-end gap-1">
             <Badge variant="outline" className="text-xs font-normal">
              AI Engine: {modelName}
            </Badge>
             <Badge variant={processedBy.provider === 'gemini' ? 'default' : 'secondary'} className="text-xs font-normal">
              Provider: {processedBy.provider}
            </Badge>
          </div>
        )}
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">Lp.</TableHead>
              <TableHead>Opis</TableHead>
              <TableHead className="text-right">Ilość</TableHead>
              <TableHead className="text-right">J.m.</TableHead>
              <TableHead className="text-right">Cena</TableHead>
              <TableHead className="text-right">Wartość</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items?.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.pos}</TableCell>
                <TableCell>{item.description}</TableCell>
                <TableCell className="text-right">{item.quantity}</TableCell>
                <TableCell className="text-right">{item.unit}</TableCell>
                <TableCell className="text-right">{item.price.toFixed(2)}</TableCell>
                <TableCell className="text-right">{item.total.toFixed(2)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
