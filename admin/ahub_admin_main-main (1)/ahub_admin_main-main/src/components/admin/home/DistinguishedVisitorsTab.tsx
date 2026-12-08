import { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, Loader2, User } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  useDistinguishedVisitors,
  useCreateVisitor,
  useUpdateVisitor,
  useDeleteVisitor,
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
  const createItem = useCreateVisitor();
  const updateItem = useUpdateVisitor();
  const uploadImage = useUploadMedia();
  const isPending = createItem.isPending || updateItem.isPending;

  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [org, setOrg] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (!item) return;
    setName(item.name ?? "");
    setRole(item.role ?? "");
    setOrg(item.org ?? "");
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
    const payload = { name, role, org, image: imageUrl || "" };

    try {
      if (item?.id) {
        await updateItem.mutateAsync({ id: item.id, visitorData: payload });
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
          <DialogTitle>{item?.id ? "Edit" : "Add"} Visitor</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <ImageUploadField
              label="Visitor Photo"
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
            <div className="sm:col-span-2">
              <Label>Organization *</Label>
              <Input required value={org} onChange={(e) => setOrg(e.target.value)} placeholder="e.g. Infosys" />
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button
              type="submit"
              disabled={isPending || isUploading}
              className="bg-[#FF6B00] hover:bg-[#E05A00] text-white"
            >
              {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Save Visitor
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function DistinguishedVisitorsTab() {
  const { data: items = [], isLoading } = useDistinguishedVisitors();
  const deleteItem = useDeleteVisitor();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);

  const handleDelete = async (item: any) => {
    if (!confirm(`Delete "${item.name}"?`)) return;
    try {
      await deleteItem.mutateAsync(item.id);
      toast.success("Visitor deleted");
    } catch (err: any) {
      toast.error(err.message || "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-slate-100 shadow-sm rounded-3xl overflow-hidden bg-white">
        <CardHeader className="border-b border-slate-50 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg font-extrabold text-slate-900">Distinguished Visitors</CardTitle>
            <CardDescription className="text-slate-400">
              Manage the visitors marquee shown on the home page.
              <br />
              <span className="text-amber-600 font-semibold">Stored in browser localStorage</span> — data persists across sessions but is local to this browser.
            </CardDescription>
          </div>
          <Button
            size="sm"
            className="bg-[#FF6B00] hover:bg-[#E05A00] text-white"
            onClick={() => { setEditingItem(null); setDialogOpen(true); }}
          >
            <Plus size={14} className="mr-1" /> Add Visitor
          </Button>
        </CardHeader>

        <CardContent className="p-6">
          {isLoading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
            </div>
          ) : items.length === 0 ? (
            <p className="text-center text-slate-400 py-12">No visitors yet. Click "Add Visitor" to create one.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <div key={item.id} className="group relative overflow-hidden rounded-2xl border-2 bg-white transition-all duration-200 hover:shadow-lg hover:border-[#F59E42]/50 border-slate-100 shadow-sm">
                  <div className="px-5 pt-5 pb-3 flex items-center gap-3">
                    <div className="h-14 w-14 rounded-full overflow-hidden flex-shrink-0 bg-orange-50 border border-orange-100">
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
                      <p className="text-[10px] text-slate-500">{item.role}</p>
                      <p className="text-[10px] text-[#FF7A00] font-semibold">{item.org}</p>
                    </div>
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
