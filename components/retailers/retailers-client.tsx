"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Pencil, Trash2, Plus, Eye } from "lucide-react";
import { retailerSchema, type RetailerInput } from "@/lib/validators";
import {
  createRetailerAction,
  deleteRetailerAction,
  updateRetailerAction,
} from "@/lib/actions/retailers";
import { labels } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

type Retailer = {
  id: string;
  name: string;
  phone: string;
  shopName: string | null;
  address: string | null;
  isActive: boolean;
};

export function RetailersClient({ retailers }: { retailers: Retailer[] }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Retailer | null>(null);
  const [pending, startTransition] = useTransition();

  const form = useForm<RetailerInput>({
    resolver: zodResolver(retailerSchema),
    defaultValues: {
      name: "",
      phone: "",
      shopName: "",
      address: "",
      isActive: true,
    },
  });

  const resetAndOpen = (retailer?: Retailer) => {
    if (retailer) {
      setEditing(retailer);
      form.reset({
        name: retailer.name,
        phone: retailer.phone,
        shopName: retailer.shopName || "",
        address: retailer.address || "",
        isActive: retailer.isActive,
      });
    } else {
      setEditing(null);
      form.reset({
        name: "",
        phone: "",
        shopName: "",
        address: "",
        isActive: true,
      });
    }
    setOpen(true);
  };

  const onSubmit = (data: RetailerInput) => {
    startTransition(async () => {
      const result = editing
        ? await updateRetailerAction(editing.id, data)
        : await createRetailerAction(data);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(editing ? labels.updated : labels.retailerAdded);
      setOpen(false);
    });
  };

  const onDelete = (id: string) => {
    if (!confirm(labels.confirmDelete)) return;
    startTransition(async () => {
      const result = await deleteRetailerAction(id);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(labels.deleted);
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{labels.retailers}</h1>
          <p className="text-sm text-slate-500">{labels.retailersSubtitle}</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => resetAndOpen()}>
              <Plus className="mr-2 h-4 w-4" />
              {labels.newRetailer}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editing ? labels.editRetailer : labels.newRetailer}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label>{labels.name}</Label>
                <Input {...form.register("name")} />
              </div>
              <div className="space-y-2">
                <Label>{labels.phone}</Label>
                <Input {...form.register("phone")} inputMode="numeric" />
              </div>
              <div className="space-y-2">
                <Label>{labels.shopName}</Label>
                <Input {...form.register("shopName")} />
              </div>
              <div className="space-y-2">
                <Label>{labels.address}</Label>
                <Textarea {...form.register("address")} />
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
              <TableHead>{labels.phone}</TableHead>
              <TableHead>{labels.shop}</TableHead>
              <TableHead>{labels.status}</TableHead>
              <TableHead className="text-right">{labels.actions}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {retailers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-slate-500">
                  {labels.noRetailers}
                </TableCell>
              </TableRow>
            ) : (
              retailers.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.name}</TableCell>
                  <TableCell>{r.phone}</TableCell>
                  <TableCell>{r.shopName || labels.none}</TableCell>
                  <TableCell>
                    <Badge variant={r.isActive ? "success" : "secondary"}>
                      {r.isActive ? labels.active : labels.inactive}
                    </Badge>
                  </TableCell>
                  <TableCell className="space-x-1 text-right">
                    <Button asChild variant="ghost" size="icon">
                      <Link href={`/retailers/${r.id}`}>
                        <Eye className="h-4 w-4" />
                      </Link>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => resetAndOpen(r)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDelete(r.id)}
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
