import { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, Loader2, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  useTestimonials,
  useCreateTestimonial,
  useUpdateTestimonial,
  useDeleteTestimonial,
  useUploadMedia,
} from "@/hooks/useCMS";
import { resolveBackendMediaUrl } from "@/lib/media";
import { ImageUploadField } from "@/components/admin/common/ImageUploadField";


function EditDialog({
  open,
  onOpenChange,
  item,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  item: any | null;
}) {
  const createItem = useCreateTestimonial();
  const updateItem = useUpdateTestimonial();
  const uploadImage = useUploadMedia();
  const isPending = createItem.isPending || updateItem.isPending;

  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [text, setText] = useState("");
  const [rating, setRating] = useState(5);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (!item) return;
    setName(item.name ?? "");
    setRole(item.role ?? "");
    setCompany(item.company ?? "");
    setText(item.text ?? "");
    setRating(item.rating ?? 5);
    setImageUrl(item.image ?? null);
  }, [item]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const result = await uploadImage.mutateAsync(formData);
      setImageUrl(result.image_url || result.url || result.file_url || result.path);
      toast.success("Image uploaded");
    } catch {
      toast.error("Upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { name, role, company, text, rating, image: imageUrl || "" };

    try {
      if (item?.id) {
        await updateItem.mutateAsync({ id: item.id, testimonialData: payload });
        toast.success(`${name} updated!`);
      } else {
        await createItem.mutateAsync(payload);
        toast.success(`${name} added!`);
      }
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err.message || "Save failed");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onOpenChange(false); }}>
      <DialogContent className="max-w-xl rounded-3xl bg-white max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{item?.id ? "Edit" : "Add"} Testimonial</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <ImageUploadField
              label="Author Photo"
              value={imageUrl}
              onChange={setImageUrl}
              onUpload={(fd) => uploadImage.mutateAsync(fd)}
              shape="circle"
              placeholder="https://... or S3 bucket URL"
              helperText="Supports JPG, PNG or WebP files. You can choose a local file or paste an S3 bucket / image URL."
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>Name *</Label>
              <Input required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <Label>Role *</Label>
              <Input required value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Founder & CEO" />
            </div>
            <div>
              <Label>Company *</Label>
              <Input required value={company} onChange={(e) => setCompany(e.target.value)} />
            </div>
            <div>
              <Label>Rating (1-5)</Label>
              <Input type="number" min={1} max={5} value={rating} onChange={(e) => setRating(Number(e.target.value))} />
            </div>
          </div>

          <div>
            <Label>Testimonial Text *</Label>
            <Textarea required value={text} onChange={(e) => setText(e.target.value)} rows={4} />
          </div>

          <div className="flex justify-end gap-2 border-t pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button
              type="submit"
              disabled={isPending || isUploading}
              className="bg-[#FF6B00] hover:bg-[#E05A00] text-white"
            >
              {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Save Testimonial
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function TestimonialsTab() {
  const { data: items = [], isLoading } = useTestimonials();
  const deleteItem = useDeleteTestimonial();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);

  const handleDelete = async (item: any) => {
    if (!confirm(`Delete testimonial from "${item.name}"?`)) return;
    try {
      await deleteItem.mutateAsync(item.id);
      toast.success("Testimonial deleted");
    } catch (err: any) {
      toast.error(err.message || "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-slate-100 shadow-sm rounded-3xl overflow-hidden bg-white">
        <CardHeader className="border-b border-slate-50 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg font-extrabold text-slate-900">Testimonials</CardTitle>
            <CardDescription className="text-slate-400">
              Manage the testimonials carousel shown on the home page.
              <br />
              <span className="text-amber-600 font-semibold">Stored in browser localStorage</span> — data persists across sessions but is local to this browser.
            </CardDescription>
          </div>
          <Button
            size="sm"
            className="bg-[#FF6B00] hover:bg-[#E05A00] text-white"
            onClick={() => { setEditingItem(null); setDialogOpen(true); }}
          >
            <Plus size={14} className="mr-1" /> Add Testimonial
          </Button>
        </CardHeader>

        <CardContent className="p-6">
          {isLoading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
            </div>
          ) : items.length === 0 ? (
            <p className="text-center text-slate-400 py-12">No testimonials yet. Click "Add Testimonial" to create one.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <div key={item.id} className="group relative overflow-hidden rounded-2xl border-2 bg-white transition-all duration-200 hover:shadow-lg hover:border-[#F59E42]/50 border-slate-100 shadow-sm">
                  <div className="px-5 pt-5 pb-3 flex items-center gap-3">
                    <div className="h-12 w-12 rounded-full overflow-hidden flex-shrink-0 bg-orange-50 border border-orange-100">
                      {item.image ? (
                        <img src={resolveBackendMediaUrl(item.image)} alt={item.name} className="h-full w-full object-cover" />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-sm font-bold text-[#F97316]/40">
                          {(item.name || "?").charAt(0)}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-slate-900 text-sm leading-tight">{item.name}</h3>
                      <p className="text-[10px] text-slate-500">{item.role}, <span className="text-[#FF7A00] font-semibold">{item.company}</span></p>
                    </div>
                  </div>
                  <div className="px-5 pb-3">
                    <div className="flex items-center gap-0.5 mb-2">
                      {Array.from({ length: item.rating || 5 }).map((_, si) => (
                        <Star key={si} size={12} className="text-[#F59E42] fill-[#F59E42]" />
                      ))}
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-3 italic">"{item.text}"</p>
                  </div>
                  <div className="px-5 pb-4 flex items-center justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 rounded-lg border-orange-200 text-[#F97316] hover:bg-orange-50 text-[11px] font-semibold px-3"
                      onClick={() => { setEditingItem(item); setDialogOpen(true); }}
                    >
                      <Edit2 size={11} className="mr-1" /> Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 rounded-lg border-red-200 text-red-500 hover:bg-red-50 text-[11px] font-semibold px-3"
                      onClick={() => handleDelete(item)}
                    >
                      <Trash2 size={11} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <EditDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        item={editingItem}
      />
    </div>
  );
}
