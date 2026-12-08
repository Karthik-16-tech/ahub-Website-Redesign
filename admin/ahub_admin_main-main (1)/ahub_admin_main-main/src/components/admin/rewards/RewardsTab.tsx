import { useEffect, useRef, useState } from "react";
import { usePageSection, useUpdatePageSection, useUploadStartupEventImage } from "@/hooks/useCMS";
import { resolveBackendMediaUrl } from "@/lib/media";
import { ImageUploadField } from "@/components/admin/common/ImageUploadField";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Trophy,
  Plus,
  Pencil,
  Trash2,
  ImageIcon,
  Upload,
  Loader2,
} from "lucide-react";

/* ─── Types ─────────────────────────────────────────────────────────────── */
type RewardSlide = {
  id: string;
  label: string;
  desc: string;
  img: string;
  alt: string;
};

/* ─── Default Data (mirrors static SLIDES in RewardsPage.tsx) ─────────── */
const DEFAULT_REWARDS: RewardSlide[] = [
  {
    id: "iic-5",
    label: "IIC 5.0 Rating – 4 Star",
    desc: "Andhra University continues to maintain its top performance in Ministry of Education (MoE), Institution's Innovation Council (IIC) Ratings.",
    img: "https://dtfhihp4ovn79.cloudfront.net/rewards/IIc+5.0+rating-4star.png",
    alt: "IIC 5.0 Certificate",
  },
  {
    id: "iic-4",
    label: "IIC 4.0 Rating – 4 Star",
    desc: "Among the highest rated State Universities in India to achieve 4-star in Ministry of Education IIC Ratings in the very first attempt.",
    img: "https://dtfhihp4ovn79.cloudfront.net/rewards/IIc+4.0+rating+-4+star.png",
    alt: "IIC 4.0 Certificate",
  },
  {
    id: "nirf-2023",
    label: "NIRF Innovation Ranking 2023",
    desc: "Andhra University (A hub) is rated in the Top 11-50 Band under NIRF Innovation Ranking 2023 in the very first year of its operations.",
    img: "https://dtfhihp4ovn79.cloudfront.net/rewards/nirf+innovation+ranking+2023-+band+11-50.png",
    alt: "NIRF Certificate",
  },
];

/* ─── Main Component ─────────────────────────────────────────────────────── */
export function RewardsTab() {
  const { data: sectionData } = usePageSection("home", "rewards");
  const updateSection = useUpdatePageSection();

  const [rewards, setRewards] = useState<RewardSlide[]>(DEFAULT_REWARDS);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingReward, setEditingReward] = useState<RewardSlide | null>(null);

  // Load from backend on mount
  useEffect(() => {
    if (sectionData?.content) {
      try {
        const parsed =
          typeof sectionData.content === "string"
            ? JSON.parse(sectionData.content)
            : sectionData.content;
        if (Array.isArray(parsed) && parsed.length > 0) {
          setRewards(parsed);
        } else if (Array.isArray(parsed?.slides) && parsed.slides.length > 0) {
          setRewards(parsed.slides);
        }
      } catch {
        /* keep defaults */
      }
    }
  }, [sectionData]);

  /* ── Auto-save ───────────────────────────────────────────────────────── */
  const autoSave = async (list: RewardSlide[]) => {
    try {
      await updateSection.mutateAsync({
        page: "home",
        sectionKey: "rewards",
        payload: {
          title: "Rewards",
          content: list,
        },
      });
      toast.success("Rewards saved!");
    } catch {
      toast.error("Failed to save rewards");
    }
  };

  /* ── CRUD ────────────────────────────────────────────────────────────── */
  const handleDelete = (id: string) => {
    if (!confirm("Remove this reward?")) return;
    const next = rewards.filter((r) => r.id !== id);
    setRewards(next);
    autoSave(next);
  };

  const handleSave = (updated: RewardSlide) => {
    let next: RewardSlide[];
    if (editingReward) {
      next = rewards.map((r) => (r.id === updated.id ? updated : r));
    } else {
      next = [...rewards, updated];
    }
    setRewards(next);
    autoSave(next);
    setIsDialogOpen(false);
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <Trophy className="h-5 w-5 text-amber-500" /> Rewards &amp; Recognitions
          </h2>
          <p className="text-xs text-slate-500">
            Edit certificate slides shown on the Rewards page. Changes are automatically saved.
          </p>
        </div>
        <Button
          size="sm"
          className="bg-amber-600 hover:bg-amber-700 text-white"
          onClick={() => {
            setEditingReward(null);
            setIsDialogOpen(true);
          }}
        >
          <Plus className="mr-1.5 h-4 w-4" /> Add Reward
        </Button>
      </div>

      {/* Cards Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {rewards.map((r) => (
          <div
            key={r.id}
            className="group relative flex flex-col rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden hover:shadow-md transition-shadow"
          >
            {/* Certificate Image */}
            <div className="relative flex h-52 items-center justify-center bg-gradient-to-br from-amber-50 to-orange-50 overflow-hidden">
              {r.img ? (
                <img
                  src={resolveBackendMediaUrl(r.img)}
                  alt={r.alt || r.label}
                  className="h-full w-full object-contain p-4"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-amber-300">
                  <Trophy className="h-14 w-14" />
                  <span className="text-xs text-amber-400">No image</span>
                </div>
              )}

              {/* Action Overlay */}
              <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => {
                    setEditingReward(r);
                    setIsDialogOpen(true);
                  }}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-700 hover:bg-white transition"
                  title="Edit"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(r.id)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-red-500 hover:bg-white transition"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Card Body */}
            <div className="flex flex-col flex-1 p-4">
              <div className="flex items-start gap-2 mb-2">
                <Trophy className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                <h3 className="font-semibold text-sm text-slate-900 leading-tight">{r.label}</h3>
              </div>
              <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed flex-1">{r.desc}</p>

              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 font-medium">Certificate Slide</span>
                <button
                  onClick={() => {
                    setEditingReward(r);
                    setIsDialogOpen(true);
                  }}
                  className="text-xs font-semibold text-amber-600 hover:text-amber-700 transition"
                >
                  Edit →
                </button>
              </div>
            </div>
          </div>
        ))}

        {/* Add Placeholder */}
        <button
          onClick={() => {
            setEditingReward(null);
            setIsDialogOpen(true);
          }}
          className="flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 p-10 text-slate-400 hover:border-amber-300 hover:text-amber-500 hover:bg-amber-50/30 transition-all min-h-[260px]"
        >
          <Plus className="h-8 w-8" />
          <span className="text-sm font-medium">Add New Reward</span>
        </button>
      </div>

      {/* Dialog */}
      <RewardDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        editingReward={editingReward}
        onSave={handleSave}
      />
    </div>
  );
}

/* ─── Dialog Component ───────────────────────────────────────────────────── */
function RewardDialog({
  open,
  onOpenChange,
  editingReward,
  onSave,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  editingReward: RewardSlide | null;
  onSave: (r: RewardSlide) => void;
}) {
  const uploadImage = useUploadStartupEventImage();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [label, setLabel] = useState("");
  const [desc, setDesc] = useState("");
  const [img, setImg] = useState("");
  const [alt, setAlt] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (editingReward) {
      setLabel(editingReward.label);
      setDesc(editingReward.desc);
      setImg(editingReward.img);
      setAlt(editingReward.alt);
    } else {
      setLabel("");
      setDesc("");
      setImg("");
      setAlt("");
    }
  }, [editingReward, open]);

  const handleUpload = async (file: File) => {
    setIsUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const result = await uploadImage.mutateAsync(fd);
      if (result?.image_url) {
        setImg(result.image_url);
        toast.success("Image uploaded!");
      }
    } catch {
      toast.error("Upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) {
      toast.error("Title is required");
      return;
    }
    onSave({
      id: editingReward?.id || `reward-${Date.now()}`,
      label,
      desc,
      img,
      alt: alt || label,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-500" />
            {editingReward ? "Edit Reward" : "Add Reward"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {/* Image Preview & Upload */}
          <div>
            <ImageUploadField
              label="Certificate / Award Image"
              value={img}
              onChange={setImg}
              onUpload={async (fd) => {
                const res = await uploadImage.mutateAsync({ entityType: "rewards", formData: fd });
                return res;
              }}
              shape="wide"
              placeholder="https://... or S3 bucket URL"
              helperText="Supports JPG, PNG or WebP files. You can choose a local file or paste an S3 bucket / image URL."
            />
          </div>

          {/* Label */}
          <div className="space-y-1.5">
            <Label>Title / Label *</Label>
            <Input
              placeholder="e.g. IIC 5.0 Rating – 4 Star"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              required
            />
          </div>

          {/* Alt Text */}
          <div className="space-y-1.5">
            <Label>Alt Text (for accessibility)</Label>
            <Input
              placeholder="e.g. IIC 5.0 Certificate"
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea
              placeholder="Brief description of this award or recognition…"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              rows={3}
            />
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="bg-amber-600 hover:bg-amber-700 text-white">
              {editingReward ? "Save Changes" : "Add Reward"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
