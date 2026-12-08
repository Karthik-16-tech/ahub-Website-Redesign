import { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, Loader2, Handshake } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  useAssociatedWith,
  useCreateAssociatedWith,
  useUpdateAssociatedWith,
  useDeleteAssociatedWith,
  useUploadPartnerImage,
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
  const createItem = useCreateAssociatedWith();
  const updateItem = useUpdateAssociatedWith();
  const uploadImage = useUploadPartnerImage();
  const isPending = createItem.isPending || updateItem.isPending;

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [showInTicker, setShowInTicker] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (!item) return;
    setName(item.name ?? "");
    setDescription(item.description ?? "");
    setWebsiteUrl(item.website_url ?? "");
    setLogoUrl(item.logo_url ?? null);
    setShowInTicker(item.show_in_ticker ?? true);
  }, [item]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const result = await uploadImage.mutateAsync(formData);
      setLogoUrl(result.image_url || result.url || result.file_url || result.path);
      toast.success("Logo uploaded");
    } catch {
      toast.error("Upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name,
      description,
      website_url: websiteUrl || null,
      logo_url: logoUrl,
      show_in_ticker: showInTicker,
      display_order: item?.display_order ?? 0,
    };

    try {
      if (item?.id) {
        await updateItem.mutateAsync({ id: item.id, partnerData: payload });
        toast.success(`${name} updated!`);
      } else {
        await createItem.mutateAsync(payload);
        toast.success(`${name} added!`);
      }
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err.response?.data?.detail || err.message || "Save failed");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onOpenChange(false); }}>
      <DialogContent className="max-w-xl rounded-3xl bg-white max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{item?.id ? "Edit" : "Add"} Partner</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <ImageUploadField
              label="Partner Logo"
              value={logoUrl}
              onChange={setLogoUrl}
              onUpload={(fd) => uploadImage.mutateAsync(fd)}
              shape="square"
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
              <Label>Website URL</Label>
              <Input type="url" value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} placeholder="https://..." />
            </div>
          </div>

          <div>
            <Label>Description *</Label>
            <Textarea required value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="showInTicker"
              checked={showInTicker}
              onChange={(e) => setShowInTicker(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300"
            />
            <Label htmlFor="showInTicker" className="text-sm">Show in logo ticker</Label>
          </div>

          <div className="flex justify-end gap-2 border-t pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button
              type="submit"
              disabled={isPending || isUploading}
              className="bg-[#FF6B00] hover:bg-[#E05A00] text-white"
            >
              {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Save Partner
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AssociatedWithTab() {
  const { data: items = [], isLoading } = useAssociatedWith();
  const deleteItem = useDeleteAssociatedWith();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);

  const handleDelete = async (item: any) => {
    if (!confirm(`Delete "${item.name}"?`)) return;
    try {
      await deleteItem.mutateAsync(item.id);
      toast.success("Partner deleted");
    } catch (err: any) {
      toast.error(err.message || "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-slate-100 shadow-sm rounded-3xl overflow-hidden bg-white">
        <CardHeader className="border-b border-slate-50 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg font-extrabold text-slate-900">Associated With</CardTitle>
            <CardDescription className="text-slate-400">
              Manage "Associated With" logo marquee shown on the home page.
            </CardDescription>
          </div>
          <Button
            size="sm"
            className="bg-[#FF6B00] hover:bg-[#E05A00] text-white"
            onClick={() => { setEditingItem(null); setDialogOpen(true); }}
          >
            <Plus size={14} className="mr-1" /> Add Partner
          </Button>
        </CardHeader>

        <CardContent className="p-6">
          {isLoading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
            </div>
          ) : items.length === 0 ? (
            <p className="text-center text-slate-400 py-12">No partners yet. Click "Add Partner" to create one.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item: any) => (
                <div key={item.id} className="group relative overflow-hidden rounded-2xl border-2 bg-white transition-all duration-200 hover:shadow-lg hover:border-[#F59E42]/50 border-slate-100 shadow-sm">
                  {item.show_in_ticker && (
                    <div className="absolute top-2.5 right-2.5 z-10 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border bg-emerald-50 border-emerald-200 text-emerald-700">
                      Ticker
                    </div>
                  )}
                  <div className="px-5 pt-5 pb-3 flex items-center gap-3">
                    <div className="h-14 w-14 rounded-xl overflow-hidden flex-shrink-0 bg-slate-50 border border-slate-100 flex items-center justify-center">
                      {item.logo_url ? (
                        <img src={resolveBackendMediaUrl(item.logo_url)} alt={item.name} className="h-10 w-10 object-contain" />
                      ) : (
                        <Handshake className="h-6 w-6 text-slate-300" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-slate-900 text-sm leading-tight">{item.name}</h3>
                      {item.website_url && (
                        <a href={item.website_url} target="_blank" rel="noopener noreferrer" className="text-[10px] text-[#FF7A00] hover:underline">
                          {item.website_url.replace(/^https?:\/\//, "").slice(0, 30)}...
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="px-5 pb-3">
                    <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-2">{item.description}</p>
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
