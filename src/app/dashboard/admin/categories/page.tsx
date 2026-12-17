"use client";

import { useEffect, useState } from "react";
import { Edit, Loader2, PlusCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import type { Category } from "@/types/marketplace";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadCategories = () => {
    apiFetch<Category[]>("/categories?includeInactive=true", { authRequired: true })
      .then((res) => setCategories(res || []))
      .catch((err) => toast.error((err as Error).message || "Failed to load categories."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const openCreateModal = () => {
    setEditing(null);
    setName("");
    setDescription("");
    setImage("");
    setIsActive(true);
    setModalOpen(true);
  };

  const openEditModal = (cat: Category) => {
    setEditing(cat);
    setName(cat.name);
    setDescription(cat.description);
    setImage(cat.image);
    setIsActive(cat.isActive);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
        image: image.trim(),
        isActive,
      };
      if (editing) {
        await apiFetch(`/categories/${editing._id}`, {
          method: "PATCH",
          authRequired: true,
          body: JSON.stringify(payload),
        });
        toast.success("Category updated!");
      } else {
        await apiFetch("/categories", {
          method: "POST",
          authRequired: true,
          body: JSON.stringify(payload),
        });
        toast.success("Category created!");
      }
      setModalOpen(false);
      loadCategories();
    } catch (err) {
      toast.error((err as Error).message || "Could not save category.");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/categories/${deleteTarget._id}`, {
        method: "DELETE",
        authRequired: true,
      });
      toast.success("Category deleted.");
      setDeleteTarget(null);
      loadCategories();
    } catch (err) {
      toast.error((err as Error).message || "Cannot delete category.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardShell allowedRoles={["admin"]} title="Manage Categories">
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Categories with attached listings cannot be deleted.
          </p>
          <Button onClick={openCreateModal} className="rounded-xl font-semibold">
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Category
          </Button>
        </div>

        {loading ? (
          <Skeleton className="h-64 w-full rounded-2xl" />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <Card key={cat._id} className="overflow-hidden rounded-2xl border-border/80">
                <div className="relative aspect-[16/9] bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={cat.image} alt={cat.name} className="h-full w-full object-cover" />
                  <Badge
                    className={`absolute right-3 top-3 ${
                      cat.isActive ? "bg-emerald-600 text-white" : "bg-slate-700 text-white"
                    }`}
                  >
                    {cat.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <CardContent className="space-y-3 p-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-heading text-lg font-bold">{cat.name}</h2>
                    <span className="text-xs font-medium text-muted-foreground">
                      {cat.listingCount ?? 0} listings
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">{cat.description}</p>
                  <div className="flex justify-end gap-2 pt-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openEditModal(cat)}
                      className="rounded-lg"
                    >
                      <Edit className="mr-1 h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setDeleteTarget(cat)}
                      className="rounded-lg text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg font-bold">
              {editing ? "Edit Category" : "New Category"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Name</label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="h-10 rounded-xl"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Description</label>
              <Textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                className="rounded-xl"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Image URL</label>
              <Input
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                required
                className="h-10 rounded-xl"
              />
            </div>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 accent-primary"
              />
              Category is active on marketplace
            </label>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
                className="rounded-xl"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving} className="rounded-xl">
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Category?"
        description={`Delete category "${deleteTarget?.name}"? Deletion is blocked if listings are attached.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </DashboardShell>
  );
}
