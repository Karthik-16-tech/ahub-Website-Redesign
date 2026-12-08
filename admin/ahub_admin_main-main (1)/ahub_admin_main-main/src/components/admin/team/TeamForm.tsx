import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useUploadTeamMemberImage } from "@/hooks/useCMS";
import { ImageUploadField } from "@/components/admin/common/ImageUploadField";
import { toast } from "sonner";


interface TeamFormProps {
  initialData?: any;
  onSubmit: (data: any) => void;
  onCancel: () => void;
  isSubmitting: boolean;
}

export function TeamForm({ initialData, onSubmit, onCancel, isSubmitting }: TeamFormProps) {
  const uploadImageMutation = useUploadTeamMemberImage();
  const [name, setName] = useState(initialData?.name || "");
  const [title, setTitle] = useState(initialData?.title || "");
  const [tagline, setTagline] = useState(initialData?.tagline || "");
  const [visitLink, setVisitLink] = useState(initialData?.visit_link || initialData?.visitLink || "");
  const [displayOrder, setDisplayOrder] = useState(initialData?.display_order || 0);
  const [imageUrl, setImageUrl] = useState(initialData?.image_url || initialData?.image || "");
  const [isUploading, setIsUploading] = useState(false);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    setIsUploading(true);
    try {
      const res = await uploadImageMutation.mutateAsync(formData);
      setImageUrl(res.image_url);
      toast.success("Image uploaded successfully!");
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Failed to upload image.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !title) {
      toast.error("Please fill in name and title.");
      return;
    }
    onSubmit({
      name,
      title,
      tagline: tagline || null,
      visit_link: visitLink || null,
      display_order: displayOrder,
      image_url: imageUrl || null,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <Label htmlFor="name">Name *</Label>
          <Input
            id="name"
            required
            placeholder="John Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-xl border-slate-200"
          />
        </div>
        <div>
          <Label htmlFor="title">Title *</Label>
          <Input
            id="title"
            required
            placeholder="Technical Manager, A-Hub"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-xl border-slate-200"
          />
        </div>
        <div className="md:col-span-2">
          <Label htmlFor="tagline">Tagline</Label>
          <Textarea
            id="tagline"
            rows={2}
            placeholder="A short description about the team member"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            className="rounded-xl border-slate-200 resize-y"
          />
        </div>
        <div>
          <Label htmlFor="visitLink">Visit Link</Label>
          <Input
            id="visitLink"
            type="url"
            placeholder="https://linkedin.com/in/username"
            value={visitLink}
            onChange={(e) => setVisitLink(e.target.value)}
            className="rounded-xl border-slate-200"
          />
        </div>
        <div>
          <Label htmlFor="order">Display Order</Label>
          <Input
            id="order"
            type="number"
            value={displayOrder}
            onChange={(e) => setDisplayOrder(parseInt(e.target.value) || 0)}
            className="rounded-xl border-slate-200"
          />
        </div>
        <div className="md:col-span-2">
          <ImageUploadField
            label="Profile Picture"
            value={imageUrl}
            onChange={setImageUrl}
            onUpload={(fd) => uploadImageMutation.mutateAsync(fd)}
            shape="circle"
            placeholder="https://... or S3 bucket URL"
            helperText="Supports JPG, PNG or WebP files. You can choose a local file or paste an S3 bucket / image URL."
          />
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
        <Button type="button" variant="outline" onClick={onCancel} className="rounded-xl">
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting || isUploading} className="bg-[#FF6B00] hover:bg-[#E05A00] text-white rounded-xl">
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
            </>
          ) : (
            "Save Team Member"
          )}
        </Button>
      </div>
    </form>
  );
}
