"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Pencil, Trash2, Plus } from "lucide-react";
import { productSchema, type ProductInput } from "@/lib/validators";
import {
  createProductAction,
  deleteProductAction,
  updateProductAction,
} from "@/lib/actions/products";
import { labels } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

type Product = {
  id: string;
  name: string;
  unit: string;
  isActive: boolean;
};

export function ProductsClient({ products }: { products: Product[] }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [pending, startTransition] = useTransition();

  const form = useForm<ProductInput>({
    resolver: zodResolver(productSchema),
    defaultValues: { name: "", unit: "kg", isActive: true },
  });

  const resetAndOpen = (product?: Product) => {
    if (product) {
      setEditing(product);
      form.reset({
        name: product.name,
        unit: product.unit as "kg" | "quintal" | "dozen" | "piece",
        isActive: product.isActive,
      });
    } else {
      setEditing(null);
      form.reset({ name: "", unit: "kg", isActive: true });
    }
    setOpen(true);
  };

  const onSubmit = (data: ProductInput) => {
    startTransition(async () => {
      const result = editing
        ? await updateProductAction(editing.id, data)
        : await createProductAction(data);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(editing ? labels.productUpdated : labels.productAdded);
      setOpen(false);
    });
  };

  const onDelete = (id: string) => {
    if (!confirm(labels.confirmDeleteProduct)) return;
    startTransition(async () => {
      const result = await deleteProductAction(id);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(labels.productDeleted);
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{labels.products}</h1>
          <p className="text-sm text-slate-500">{labels.productsSubtitle}</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => resetAndOpen()}>
              <Plus className="mr-2 h-4 w-4" />
              {labels.newProduct}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editing ? labels.editProduct : labels.newProduct}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label>{labels.name}</Label>
                <Input {...form.register("name")} placeholder="टमाटर / Tomato" />
                {form.formState.errors.name && (
                  <p className="text-sm text-red-600">
                    {form.formState.errors.name.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label>{labels.unit}</Label>
                <Select
                  value={form.watch("unit")}
                  onValueChange={(v) =>
                    form.setValue("unit", v as ProductInput["unit"])
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder={labels.selectUnit} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="kg">{labels.unitKg}</SelectItem>
                    <SelectItem value="piece">{labels.unitPiece}</SelectItem>
                    <SelectItem value="quintal">{labels.unitQuintal}</SelectItem>
                    <SelectItem value="dozen">{labels.unitDozen}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={pending}>
                  {pending ? labels.saving : labels.save}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-lg border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{labels.name}</TableHead>
              <TableHead>{labels.unit}</TableHead>
              <TableHead>{labels.status}</TableHead>
              <TableHead className="text-right">{labels.actions}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-slate-500">
                  {labels.noProducts}
                </TableCell>
              </TableRow>
            ) : (
              products.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell>{p.unit}</TableCell>
                  <TableCell>
                    <Badge variant={p.isActive ? "success" : "secondary"}>
                      {p.isActive ? labels.active : labels.inactive}
                    </Badge>
                  </TableCell>
                  <TableCell className="space-x-2 text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => resetAndOpen(p)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDelete(p.id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
