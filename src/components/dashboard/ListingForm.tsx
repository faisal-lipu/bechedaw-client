"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import type { Category, Listing, ListingCondition } from "@/types/marketplace";

interface ListingFormProps {
  mode: "create" | "edit";
  initialListing?: Listing;
}

export function ListingForm({ mode, initialListing }: ListingFormProps) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState(initialListing?.title || "");
  const [description, setDescription] = useState(initialListing?.description || "");
  const [categoryId, setCategoryId] = useState(
    initialListing?.category?._id || initialListing?.categoryId || "",
  );
  const [condition, setCondition] = useState<ListingCondition>(
    initialListing?.condition || "used",
  );
  const [price, setPrice] = useState(initialListing ? String(initialListing.price) : "");
  const [location, setLocation] = useState(initialListing?.location || "");
  const [images, setImages] = useState<string[]>(
    initialListing?.images?.length ? initialListing.images : [""],
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch<Category[]>("/categories")
      .then((res) => setCategories(res || []))
      .catch(() => setCategories([]));
  }, []);

  const handleImageChange = (index: number, value: string) => {
    setImages((prev) => prev.map((img, i) => (i === index ? value : img)));
  };

  const addImageField = () => {
    if (images.length >= 6) {
      toast.info("Maximum 6 image URLs allowed.");
      return;
    }
    setImages((prev) => [...prev, ""]);
  };

  const removeImageField = (index: number) => {
    if (images.length <= 1) return;
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const cleanImages = images.map((img) => img.trim()).filter(Boolean);
    const numericPrice = Number(price);

    if (title.trim().length < 3) {
      toast.error("Title must be at least 3 characters.");
      return;
    }
    if (description.trim().length < 15) {
      toast.error("Description must be at least 15 characters.");
      return;
    }
    if (!categoryId) {
      toast.error("Please select a category.");
      return;
    }
    if (!numericPrice || numericPrice <= 0) {
      toast.error("Please enter a valid price greater than 0.");
      return;
    }
    if (cleanImages.length === 0) {
      toast.error("At least one valid image URL is required.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        categoryId,
        condition,
        price: numericPrice,
        location: location.trim(),
        images: cleanImages,
      };

      if (mode === "create") {
        await apiFetch("/listings", {
          method: "POST",
          authRequired: true,
          body: JSON.stringify(payload),
        });
        toast.success("Listing created and submitted for admin approval!");
      } else if (initialListing) {
        await apiFetch(`/listings/${initialListing._id}`, {
          method: "PATCH",
          authRequired: true,
          body: JSON.stringify(payload),
        });
        toast.success("Listing updated successfully!");
      }

      router.push("/dashboard/seller/listings");
    } catch (err) {
      toast.error((err as Error).message || "Could not save listing.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="mx-auto max-w-3xl rounded-2xl border-border/80">
      <CardHeader>
        <CardTitle className="font-heading text-xl font-bold">
          {mode === "create" ? "Create New Product Listing" : "Edit Product Listing"}
        </CardTitle>
        <CardDescription>
          {mode === "create"
            ? "New listings go to admin moderation before becoming visible on the marketplace."
            : "Update item details. Price or category changes are locked if active confirmed orders exist."}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Listing Title</label>
            <Input
              placeholder="e.g., iPhone 13 (128GB) Midnight"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="h-10 rounded-xl"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Description</label>
            <Textarea
              rows={4}
              placeholder="Describe product condition, included accessories, battery health, or flaws..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              className="rounded-xl"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Category</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                required
                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
              >
                <option value="">Select category...</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Condition</label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as ListingCondition)}
                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
              >
                <option value="new">Brand New</option>
                <option value="like-new">Like New</option>
                <option value="used">Used</option>
                <option value="refurbished">Refurbished</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Price (BDT)</label>
              <Input
                type="number"
                min={1}
                placeholder="e.g., 28500"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
                className="h-10 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Location</label>
              <Input
                placeholder="e.g., Dhanmondi, Dhaka"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
                className="h-10 rounded-xl"
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Product Image URLs</label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addImageField}
                className="rounded-lg"
              >
                <Plus className="mr-1 h-3.5 w-3.5" />
                Add Image
              </Button>
            </div>

            {images.map((img, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <Input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={img}
                  onChange={(e) => handleImageChange(idx, e.target.value)}
                  required={idx === 0}
                  className="h-10 rounded-xl"
                />
                {images.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeImageField(idx)}
                    className="text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting} className="rounded-xl px-6 font-semibold">
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  {mode === "create" ? "Publish for Review" : "Save Changes"}
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
