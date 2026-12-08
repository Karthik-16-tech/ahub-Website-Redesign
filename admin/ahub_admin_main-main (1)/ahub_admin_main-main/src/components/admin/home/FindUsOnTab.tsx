import { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, Loader2, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  useSocialLinks,
  useCreateSocialLink,
  useUpdateSocialLink,
  useDeleteSocialLink,
} from "@/hooks/useCMS";

const ICON_OPTIONS = ["Linkedin", "Twitter", "Instagram", "Facebook", "Youtube", "Globe"];

function EditDialog({
  open,
  onOpenChange,
  item,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  item: any | null;
}) {
  const createItem = useCreateSocialLink();
  const updateItem = useUpdateSocialLink();
  const isPending = createItem.isPending || updateItem.isPending;

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [description, setDescription] = useState("");
  const [href, setHref] = useState("");
  const [iconName, setIconName] = useState("Globe");
  const [accent, setAccent] = useState("");
  const [glow, setGlow] = useState("");
  const [embed, setEmbed] = useState("");
  const [tweetUrl, setTweetUrl] = useState("");
  const [instagramEmbed, setInstagramEmbed] = useState("");

  useEffect(() => {
    if (!item) return;
    setName(item.name ?? "");
    setUsername(item.username ?? "");
    setDescription(item.description ?? "");
    setHref(item.href ?? "");
    setIconName(item.iconName ?? item.icon ?? "Globe");
    setAccent(item.accent ?? "");
    setGlow(item.glow ?? "");
    setEmbed(item.embed ?? "");
    setTweetUrl(item.tweetUrl ?? "");
    setInstagramEmbed(item.instagramEmbed ?? "");
  }, [item]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new URLSearchParams();
    formData.append("name", name);
    formData.append("username", username);
    formData.append("description", description);
    formData.append("href", href);
    formData.append("icon", iconName);
    if (accent) formData.append("accent", accent);
    if (glow) formData.append("glow", glow);
    if (embed) formData.append("embed", embed);
    if (tweetUrl) formData.append("tweetUrl", tweetUrl);
    if (instagramEmbed) formData.append("instagramEmbed", instagramEmbed);

    try {
      if (item?.id) {
        await updateItem.mutateAsync({ id: item.id, formData: formData as any });
        toast.success(`${name} updated!`);
      } else {
        await createItem.mutateAsync(formData as any);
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
          <DialogTitle>{item?.id ? "Edit" : "Add"} Social Link</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>Platform Name *</Label>
              <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. LinkedIn" />
            </div>
            <div>
              <Label>Username / Handle *</Label>
              <Input required value={username} onChange={(e) => setUsername(e.target.value)} placeholder="e.g. A-Hub LinkedIn" />
            </div>
            <div className="sm:col-span-2">
              <Label>Profile URL *</Label>
              <Input type="url" required value={href} onChange={(e) => setHref(e.target.value)} placeholder="https://..." />
            </div>
            <div className="sm:col-span-2">
              <Label>Description *</Label>
              <Textarea required value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>Icon</Label>
              <select
                value={iconName}
                onChange={(e) => setIconName(e.target.value)}
                className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                {ICON_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <div>
              <Label>Accent Gradient</Label>
              <Input value={accent} onChange={(e) => setAccent(e.target.value)} placeholder="e.g. from-[#5b0e2d] via-[#8d1d46] to-[#f5d8e0]" />
            </div>
          </div>

          <div className="border-t pt-4">
            <Label className="mb-2 block text-sm font-semibold text-slate-700">Embed URLs (optional)</Label>
            <div className="grid gap-3 sm:grid-cols-1">
              <div>
                <Label className="text-xs text-slate-500">LinkedIn Embed URL</Label>
                <Input value={embed} onChange={(e) => setEmbed(e.target.value)} placeholder="https://www.linkedin.com/embed/feed/update/..." />
              </div>
              <div>
                <Label className="text-xs text-slate-500">Twitter/X Tweet URL</Label>
                <Input value={tweetUrl} onChange={(e) => setTweetUrl(e.target.value)} placeholder="https://twitter.com/.../status/..." />
              </div>
              <div>
                <Label className="text-xs text-slate-500">Instagram Post URL</Label>
                <Input value={instagramEmbed} onChange={(e) => setInstagramEmbed(e.target.value)} placeholder="https://www.instagram.com/p/..." />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button
              type="submit"
              disabled={isPending}
              className="bg-[#FF6B00] hover:bg-[#E05A00] text-white"
            >
              {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Save Social Link
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function FindUsOnTab() {
  const { data: items = [], isLoading } = useSocialLinks();
  const deleteItem = useDeleteSocialLink();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);

  const handleDelete = async (item: any) => {
    if (!confirm(`Delete "${item.name}"?`)) return;
    try {
      await deleteItem.mutateAsync(item.id);
      toast.success("Social link deleted");
    } catch (err: any) {
      toast.error(err.message || "Delete failed");
    }
  };

  const iconColorMap: Record<string, string> = {
    Linkedin: "bg-blue-600",
    Twitter: "bg-slate-900",
    Instagram: "bg-pink-500",
    Facebook: "bg-blue-700",
    Youtube: "bg-red-600",
    Globe: "bg-slate-600",
  };

  return (
    <div className="space-y-6">
      <Card className="border-slate-100 shadow-sm rounded-3xl overflow-hidden bg-white">
        <CardHeader className="border-b border-slate-50 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg font-extrabold text-slate-900">Find Us On</CardTitle>
            <CardDescription className="text-slate-400">
              Manage the social media cards shown on the home page.
            </CardDescription>
          </div>
          <Button
            size="sm"
            className="bg-[#FF6B00] hover:bg-[#E05A00] text-white"
            onClick={() => { setEditingItem(null); setDialogOpen(true); }}
          >
            <Plus size={14} className="mr-1" /> Add Social Link
          </Button>
        </CardHeader>

        <CardContent className="p-6">
          {isLoading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
            </div>
          ) : items.length === 0 ? (
            <p className="text-center text-slate-400 py-12">No social links yet. Click "Add Social Link" to create one.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item: any) => (
                <div key={item.id} className="group relative overflow-hidden rounded-2xl border-2 bg-white transition-all duration-200 hover:shadow-lg hover:border-[#F59E42]/50 border-slate-100 shadow-sm">
                  <div className="px-5 pt-5 pb-3 flex items-center gap-3">
                    <div className={`h-12 w-12 rounded-full flex items-center justify-center flex-shrink-0 ${iconColorMap[item.iconName || item.icon] || "bg-slate-600"}`}>
                      <Search className="h-5 w-5 text-white" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-slate-900 text-sm leading-tight">{item.name}</h3>
                      <p className="text-[10px] text-slate-500">{item.username}</p>
                    </div>
                  </div>
                  <div className="px-5 pb-3">
                    <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-2">{item.description}</p>
                    {item.href && (
                      <a href={item.href} target="_blank" rel="noopener noreferrer" className="text-[10px] text-[#FF7A00] hover:underline mt-1 inline-block">
                        {item.href.replace(/^https?:\/\//, "").slice(0, 40)}...
                      </a>
                    )}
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
