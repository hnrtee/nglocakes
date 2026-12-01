import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, PencilLine, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cakeImage } from "@/lib/cake-images";
import { formatPrice } from "@/lib/format";
import {
  createCakeAction,
  getAdminSession,
  getCustomGalleryAdmin,
  listProducts,
  updateCakeAction,
  updateCustomGalleryAction,
  type AdminCake,
} from "@/lib/admin";
import type { GallerySlide } from "@/lib/local-store";
import { uploadMedia } from "@/lib/media.functions";

export const Route = createFileRoute("/admin/products")({ component: ProductsPage });

type ProductFormValues = {
  id?: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  price: string;
  sizes: string;
  imageKey: string;
  productType: "loaf" | "taster_box";
  flavourRows: Array<{ name: string; image: string }>;
  isAvailable: boolean;
  displayOrder: number;
};

const EMPTY_FORM: ProductFormValues = {
  name: "",
  slug: "",
  tagline: "",
  description: "",
  price: "120",
  sizes: "Standard loaf",
  imageKey: "vanilla",
  productType: "loaf",
  flavourRows: [
    { name: "Vanilla", image: "vanilla" },
    { name: "Chocolate", image: "chocolate" },
  ],
  isAvailable: true,
  displayOrder: 0,
};

const splitList = (value: string) =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

function ProductsPage() {
  const sessionQuery = useQuery({
    queryKey: ["admin-session"],
    queryFn: () => getAdminSession({ data: {} }),
  });
  const ownerAccess = sessionQuery.data?.role === "owner";
  const productsQuery = useQuery({
    queryKey: ["admin-products"],
    queryFn: () => listProducts({ data: {} }),
  });
  const galleryQuery = useQuery({
    queryKey: ["admin-custom-gallery"],
    queryFn: () => getCustomGalleryAdmin({ data: {} }),
  });
  const updateCake = useServerFn(updateCakeAction);
  const createCake = useServerFn(createCakeAction);
  const updateGallery = useServerFn(updateCustomGalleryAction);
  const upload = useServerFn(uploadMedia);

  const [isOpen, setIsOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductFormValues | null>(null);
  const [form, setForm] = useState<ProductFormValues>(EMPTY_FORM);
  const [gallery, setGallery] = useState<GallerySlide[]>([]);

  useEffect(() => {
    if (Array.isArray(galleryQuery.data)) setGallery(galleryQuery.data as GallerySlide[]);
  }, [galleryQuery.data]);

  function openCreateModal() {
    setEditingProduct(null);
    setForm(EMPTY_FORM);
    setIsOpen(true);
  }

  function openEditModal(product: AdminCake) {
    const next: ProductFormValues = {
      id: product.id,
      name: product.name,
      slug: product.slug,
      tagline: product.tagline ?? "",
      description: product.description ?? "",
      price: String(product.price),
      sizes: (product.sizes ?? []).join(", "),
      imageKey: product.image_key ?? "vanilla",
      productType: product.product_type,
      flavourRows: (product.flavours ?? []).map((name) => ({
        name,
        image: product.flavour_images?.[name] ?? product.image_key ?? "vanilla",
      })),
      isAvailable: Boolean(product.is_available),
      displayOrder: product.display_order,
    };
    setEditingProduct(next);
    setForm(next);
    setIsOpen(true);
  }

  function updateFlavourRow(index: number, patch: Partial<{ name: string; image: string }>) {
    setForm((current) => ({
      ...current,
      flavourRows: current.flavourRows.map((row, rowIndex) =>
        rowIndex === index ? { ...row, ...patch } : row,
      ),
    }));
  }

  function removeFlavourRow(index: number) {
    setForm((current) => ({
      ...current,
      flavourRows: current.flavourRows.filter((_, rowIndex) => rowIndex !== index),
    }));
  }

  async function handleSubmit() {
    try {
      if (!ownerAccess) throw new Error("Owner access required to manage products.");
      const flavourRows = form.flavourRows
        .map((row) => ({ name: row.name.trim(), image: row.image.trim() }))
        .filter((row) => row.name);
      if (flavourRows.length === 0) throw new Error("Add at least one flavour.");
      const flavourNames = flavourRows.map((row) => row.name);
      if (new Set(flavourNames.map((name) => name.toLowerCase())).size !== flavourNames.length) {
        throw new Error("Each flavour name must be unique.");
      }
      const flavourImages = Object.fromEntries(
        flavourRows.map((row) => [row.name, row.image || form.imageKey.trim()]),
      );
      const payload = {
        token: "",
        name: form.name.trim(),
        slug:
          form.slug.trim() ||
          form.name
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, ""),
        tagline: form.tagline.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        image_key: form.imageKey.trim(),
        sizes: splitList(form.sizes),
        flavours: flavourNames,
        product_type: form.productType,
        flavour_images: form.productType === "loaf" ? flavourImages : {},
        is_available: form.isAvailable,
      };
      if (editingProduct?.id) {
        await updateCake({
          data: { ...payload, id: editingProduct.id, display_order: form.displayOrder },
        });
        toast.success("Product updated.");
      } else {
        await createCake({ data: payload });
        toast.success("Product created.");
      }
      setIsOpen(false);
      await productsQuery.refetch();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save product.");
    }
  }

  async function uploadImage(file: File, onUploaded: (url: string) => void) {
    try {
      if (!file.type.match(/^image\/(jpeg|png|webp)$/)) {
        throw new Error("Choose a JPG, PNG, or WebP image.");
      }
      if (file.size > 4 * 1024 * 1024) throw new Error("Images must be 4 MB or smaller.");
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Could not read that image."));
        reader.readAsDataURL(file);
      });
      const result = await upload({ data: { filename: file.name, dataUrl } });
      onUploaded(result.url);
      toast.success("Image uploaded to R2.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Image upload failed.");
    }
  }

  function updateSlide(index: number, patch: Partial<GallerySlide>) {
    setGallery((current) =>
      current.map((slide, itemIndex) => (itemIndex === index ? { ...slide, ...patch } : slide)),
    );
  }

  function moveSlide(index: number, direction: -1 | 1) {
    setGallery((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target]!, next[index]!];
      return next;
    });
  }

  async function saveGallery() {
    try {
      await updateGallery({ data: { token: "", gallery } });
      toast.success("Custom cake gallery updated.");
      await galleryQuery.refetch();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save gallery.");
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Catalogue</p>
          <h2 className="font-display text-3xl text-crust">Products</h2>
        </div>
        {ownerAccess && (
          <Button onClick={openCreateModal}>
            <Plus className="mr-2 size-4" />
            New product
          </Button>
        )}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {productsQuery.data?.map((product) => (
          <Card key={product.id} className="overflow-hidden border-border bg-card shadow-sm">
            <img
              src={cakeImage(product.image_key)}
              alt={product.name}
              className="h-56 w-full object-cover"
            />
            <CardHeader className="pb-3">
              <CardTitle className="flex items-start justify-between gap-3">
                <span className="font-display text-2xl text-crust">{product.name}</span>
                <span className="text-base text-primary">{formatPrice(product.price)}</span>
              </CardTitle>
              <p className="text-sm text-muted-foreground">{product.tagline}</p>
            </CardHeader>
            <CardContent>
              {product.product_type === "loaf" ? (
                <div className="grid grid-cols-2 gap-3">
                  {product.flavours.map((flavour) => (
                    <div
                      key={flavour}
                      className="flex items-center gap-2 rounded-xl border border-border p-2"
                    >
                      <img
                        src={cakeImage(product.flavour_images?.[flavour] ?? product.image_key)}
                        alt={`${flavour} loaf`}
                        className="size-10 rounded-lg object-cover"
                      />
                      <span className="truncate text-xs text-muted-foreground">{flavour}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {product.flavours.map((flavour) => (
                    <span
                      key={flavour}
                      className="rounded-full border border-border px-2 py-1 text-xs text-muted-foreground"
                    >
                      {flavour}
                    </span>
                  ))}
                </div>
              )}
              <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                <span className="text-xs uppercase tracking-[0.15em] text-muted-foreground">
                  {product.product_type === "loaf" ? "Cake loaf" : "Taster box"} ·{" "}
                  {product.is_available ? "Available" : "Hidden"}
                </span>
                {ownerAccess && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEditModal(product as AdminCake)}
                  >
                    <PencilLine className="mr-2 size-4" />
                    Edit
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="font-display text-2xl text-crust">Custom cake gallery</CardTitle>
          <p className="text-sm text-muted-foreground">
            Ordered images shown on the custom-order page.
          </p>
        </CardHeader>
        <CardContent className="space-y-5">
          {gallery.map((slide, index) => (
            <div
              key={index}
              className="grid gap-4 rounded-2xl border border-border p-4 md:grid-cols-[10rem_1fr_auto] md:items-center"
            >
              <img
                src={cakeImage(slide.image)}
                alt=""
                className="h-28 w-full rounded-xl object-cover"
              />
              <div className="space-y-3">
                <div>
                  <Label htmlFor={`gallery-image-${index}`}>Image path or fallback key</Label>
                  <Input
                    id={`gallery-image-${index}`}
                    value={slide.image}
                    onChange={(event) => updateSlide(index, { image: event.target.value })}
                    className="mt-1"
                    disabled={!ownerAccess}
                  />
                  {ownerAccess && (
                    <Input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="mt-2"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file)
                          void uploadImage(file, (url) => updateSlide(index, { image: url }));
                      }}
                    />
                  )}
                </div>
                <div>
                  <Label htmlFor={`gallery-alt-${index}`}>Alt text</Label>
                  <Input
                    id={`gallery-alt-${index}`}
                    value={slide.alt}
                    onChange={(event) => updateSlide(index, { alt: event.target.value })}
                    className="mt-1"
                    disabled={!ownerAccess}
                  />
                </div>
              </div>
              {ownerAccess && (
                <div className="flex gap-1 md:flex-col">
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    onClick={() => moveSlide(index, -1)}
                    disabled={index === 0}
                    aria-label="Move image up"
                  >
                    <ArrowUp className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    onClick={() => moveSlide(index, 1)}
                    disabled={index === gallery.length - 1}
                    aria-label="Move image down"
                  >
                    <ArrowDown className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    onClick={() =>
                      setGallery((current) => current.filter((_, itemIndex) => itemIndex !== index))
                    }
                    disabled={gallery.length === 1}
                    aria-label="Remove image"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              )}
            </div>
          ))}
          {ownerAccess && (
            <div className="flex flex-wrap gap-3">
              <Button
                variant="outline"
                onClick={() =>
                  setGallery((current) => [
                    ...current,
                    { image: "celebration", alt: "A custom nglocakes celebration cake" },
                  ])
                }
                disabled={gallery.length >= 12}
              >
                <Plus className="mr-2 size-4" />
                Add image
              </Button>
              <Button onClick={saveGallery}>
                <Save className="mr-2 size-4" />
                Save gallery
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingProduct ? "Edit product" : "New product"}</DialogTitle>
            <DialogDescription>
              Prices are entered and stored as whole naira. Upload images to R2 or use a built-in
              fallback image.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2 md:grid-cols-2">
            <div className="md:col-span-2">
              <Label>Name</Label>
              <Input
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label>Slug</Label>
              <Input
                value={form.slug}
                onChange={(event) => setForm({ ...form, slug: event.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label>Product type</Label>
              <select
                value={form.productType}
                onChange={(event) =>
                  setForm({
                    ...form,
                    productType: event.target.value as ProductFormValues["productType"],
                  })
                }
                className="mt-1 h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
              >
                <option value="loaf">Cake loaf</option>
                <option value="taster_box">Taster box</option>
              </select>
            </div>
            <div>
              <Label>Price (USD)</Label>
              <Input
                type="number"
                min="1"
                value={form.price}
                onChange={(event) => setForm({ ...form, price: event.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label>Single size</Label>
              <Input
                value={form.sizes}
                onChange={(event) => setForm({ ...form, sizes: event.target.value })}
                className="mt-1"
              />
            </div>
            <div className="md:col-span-2">
              <Label>Tagline</Label>
              <Input
                value={form.tagline}
                onChange={(event) => setForm({ ...form, tagline: event.target.value })}
                className="mt-1"
              />
            </div>
            <div className="md:col-span-2">
              <Label>Description</Label>
              <Textarea
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                className="mt-1"
                rows={4}
              />
            </div>
            <div className="md:col-span-2">
              <Label>Primary image</Label>
              <Input
                value={form.imageKey}
                onChange={(event) => setForm({ ...form, imageKey: event.target.value })}
                className="mt-1"
              />
              <Input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="mt-2"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file)
                    void uploadImage(file, (url) =>
                      setForm((current) => ({ ...current, imageKey: url })),
                    );
                }}
              />
              <img
                src={cakeImage(form.imageKey)}
                alt="Product preview"
                className="mt-3 h-40 w-full rounded-xl object-cover"
              />
            </div>
            <div className="md:col-span-2 space-y-3 rounded-xl border border-border p-4">
              <div>
                <p className="font-medium text-crust">Flavours</p>
                <p className="text-xs text-muted-foreground">
                  {form.productType === "loaf"
                    ? "Edit each flavour name and its matching image together. Upload images to R2 or use a fallback key such as vanilla, chocolate, redvelvet or lemon."
                    : "Edit the flavour names included in this product."}
                </p>
              </div>
              {form.flavourRows.map((row, index) => (
                <div
                  key={index}
                  className={`grid gap-3 rounded-xl bg-muted/30 p-3 ${
                    form.productType === "loaf"
                      ? "sm:grid-cols-[5rem_1fr_auto] sm:items-center"
                      : "sm:grid-cols-[1fr_auto] sm:items-end"
                  }`}
                >
                  {form.productType === "loaf" && (
                    <img
                      src={cakeImage(row.image || form.imageKey)}
                      alt={`${row.name || "Flavour"} loaf preview`}
                      className="size-20 rounded-xl object-cover"
                    />
                  )}
                  <div className={form.productType === "loaf" ? "grid gap-3 sm:grid-cols-2" : ""}>
                    <div>
                      <Label htmlFor={`flavour-name-${index}`}>Flavour name</Label>
                      <Input
                        id={`flavour-name-${index}`}
                        value={row.name}
                        placeholder="e.g. Vanilla"
                        onChange={(event) => updateFlavourRow(index, { name: event.target.value })}
                        className="mt-1"
                      />
                    </div>
                    {form.productType === "loaf" && (
                      <div>
                        <Label htmlFor={`flavour-image-${index}`}>Matching image</Label>
                        <Input
                          id={`flavour-image-${index}`}
                          value={row.image}
                          placeholder={form.imageKey || "/media/uploaded-image.jpg"}
                          onChange={(event) =>
                            updateFlavourRow(index, { image: event.target.value })
                          }
                          className="mt-1"
                        />
                        <Input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="mt-2"
                          onChange={(event) => {
                            const file = event.target.files?.[0];
                            if (file)
                              void uploadImage(file, (url) =>
                                updateFlavourRow(index, { image: url }),
                              );
                          }}
                        />
                      </div>
                    )}
                  </div>
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    onClick={() => removeFlavourRow(index)}
                    disabled={form.flavourRows.length === 1}
                    aria-label={`Remove ${row.name || "flavour"}`}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  setForm((current) => ({
                    ...current,
                    flavourRows: [
                      ...current.flavourRows,
                      { name: "", image: current.imageKey || "vanilla" },
                    ],
                  }))
                }
                disabled={form.flavourRows.length >= 20}
              >
                <Plus className="mr-2 size-4" />
                Add flavour
              </Button>
            </div>
            <label className="md:col-span-2 flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isAvailable}
                onChange={(event) => setForm({ ...form, isAvailable: event.target.checked })}
              />
              Available for sale
            </label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              <Save className="mr-2 size-4" />
              {editingProduct ? "Save changes" : "Create product"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
