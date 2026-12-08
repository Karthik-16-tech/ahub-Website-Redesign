import { useEffect, useRef, useState } from "react";
import { usePageSection, useUpdatePageSection, useUploadStartupEventImage } from "@/hooks/useCMS";
import { resolveBackendMediaUrl } from "@/lib/media";
import { ImageUploadField } from "@/components/admin/common/ImageUploadField";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  FileText,
  Plus,
  Pencil,
  Trash2,
  ImageIcon,
  Upload,
  Loader2,
  Download,
  BookOpen,
} from "lucide-react";

/* ─── Types ─────────────────────────────────────────────────────────────── */
type ReportItem = {
  title: string;
  subtitle: string;
  description: string;
  pages: number;
  size: string;
  image: string;
  downloadFile: string;
};

type ReportsContent = {
  startupReports: ReportItem[];
  ahubReports: ReportItem[];
};

/* ─── Defaults (from ReportsPage.tsx) ────────────────────────────────────── */
const DEFAULT_STARTUP_REPORTS: ReportItem[] = [
  {
    title: "Akshaya Aerospace Report",
    subtitle: "Akshaya Aerospace Technology",
    description: "Detailed insights into aerospace technology advancements, innovation, and key milestones achieved.",
    pages: 18,
    size: "0.9 MB",
    image: "https://dtfhihp4ovn79.cloudfront.net/reports/akshaya_aerospace.png",
    downloadFile: "/src/assets/reports/Akshaya Aerospace Technology Private Limited.pdf",
  },
  {
    title: "BA Infotech Growth Report",
    subtitle: "BA Infotech Private Limited",
    description: "Comprehensive growth analysis covering IT services, software development, and scaling strategies.",
    pages: 22,
    size: "0.8 MB",
    image: "https://dtfhihp4ovn79.cloudfront.net/reports/ba_infotech.png",
    downloadFile: "/src/assets/reports/BA Infotech Private Limited.pdf",
  },
  {
    title: "Joora Drones Annual Report",
    subtitle: "Joora Drones",
    description: "Annual review of drone manufacturing, hardware innovation, and market expansion strategies.",
    pages: 20,
    size: "0.8 MB",
    image: "https://dtfhihp4ovn79.cloudfront.net/reports/joora_drones.png",
    downloadFile: "/src/assets/reports/JOORA DRONES.pdf",
  },
];

const DEFAULT_AHUB_REPORTS: ReportItem[] = [
  {
    title: "Incubation Business Plan",
    subtitle: "AUIC Incubation Hub",
    description: "Strategic framework, operational guidelines, and long-term vision for scaling the incubation hub.",
    pages: 35,
    size: "4.5 MB",
    image: "https://dtfhihp4ovn79.cloudfront.net/reports/business+plan+for+a-hub.png",
    downloadFile: "/src/assets/reports/BUSINESS PLANOF A-HUB.pdf",
  },
  {
    title: "Funding Report 2025",
    subtitle: "AUIC Incubation Hub",
    description: "Detailed analysis of startup funding, investment trends, and financial milestones across the hub.",
    pages: 28,
    size: "3.2 MB",
    image: "https://dtfhihp4ovn79.cloudfront.net/reports/funding+report.png",
    downloadFile: "/src/assets/reports/FUNDING REPORT.pdf",
  },
  {
    title: "Vizag Startup Ecosystem",
    subtitle: "AUIC Incubation Hub",
    description: "An overview of the thriving Vizag startup ecosystem, growth metrics, and community impact.",
    pages: 42,
    size: "6.8 MB",
    image: "https://dtfhihp4ovn79.cloudfront.net/reports/vizag+startup+ecosystem.png",
    downloadFile: "/src/assets/reports/VIZAG IIM INTERN.pdf",
  },
];

export function ReportsTab() {
  const { data: sectionData } = usePageSection("home", "reports");
  const updateSection = useUpdatePageSection();

  const [startupReports, setStartupReports] = useState<ReportItem[]>(DEFAULT_STARTUP_REPORTS);
  const [ahubReports, setAhubReports] = useState<ReportItem[]>(DEFAULT_AHUB_REPORTS);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingType, setEditingType] = useState<"startup" | "ahub">("startup");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingItem, setEditingItem] = useState<ReportItem | null>(null);

  // Load from backend
  useEffect(() => {
    if (sectionData?.content) {
      try {
        const parsed =
          typeof sectionData.content === "string"
            ? JSON.parse(sectionData.content)
            : sectionData.content;
        if (parsed && typeof parsed === "object") {
          if (Array.isArray(parsed.startupReports)) {
            setStartupReports(parsed.startupReports);
          }
          if (Array.isArray(parsed.ahubReports)) {
            setAhubReports(parsed.ahubReports);
          }
        }
      } catch {
        /* keep defaults */
      }
    }
  }, [sectionData]);

  // Auto-save
  const autoSave = async (newStartups: ReportItem[], newAhub: ReportItem[]) => {
    try {
      await updateSection.mutateAsync({
        page: "home",
        sectionKey: "reports",
        payload: {
          title: "Reports",
          content: {
            startupReports: newStartups,
            ahubReports: newAhub,
          },
        },
      });
      toast.success("Reports saved successfully!");
    } catch {
      toast.error("Failed to save reports");
    }
  };

  const handleDelete = (type: "startup" | "ahub", index: number) => {
    if (!confirm("Are you sure you want to remove this report?")) return;
    if (type === "startup") {
      const next = startupReports.filter((_, idx) => idx !== index);
      setStartupReports(next);
      autoSave(next, ahubReports);
    } else {
      const next = ahubReports.filter((_, idx) => idx !== index);
      setAhubReports(next);
      autoSave(startupReports, next);
    }
  };

  const handleSave = (item: ReportItem) => {
    if (editingType === "startup") {
      let next: ReportItem[];
      if (editingIndex !== null) {
        next = startupReports.map((r, idx) => (idx === editingIndex ? item : r));
      } else {
        next = [...startupReports, item];
      }
      setStartupReports(next);
      autoSave(next, ahubReports);
    } else {
      let next: ReportItem[];
      if (editingIndex !== null) {
        next = ahubReports.map((r, idx) => (idx === editingIndex ? item : r));
      } else {
        next = [...ahubReports, item];
      }
      setAhubReports(next);
      autoSave(startupReports, next);
    }
    setIsDialogOpen(false);
  };

  const renderReportGrid = (type: "startup" | "ahub", list: ReportItem[]) => {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 mt-4">
        {list.map((r, index) => (
          <div
            key={index}
            className="group relative flex flex-col rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden hover:shadow-md transition-shadow"
          >
            {/* Image Preview */}
            <div className="relative flex h-48 items-center justify-center bg-slate-50 overflow-hidden border-b border-slate-100">
              {r.image ? (
                <img
                  src={resolveBackendMediaUrl(r.image)}
                  alt={r.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-102"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-slate-300">
                  <ImageIcon className="h-12 w-12" />
                  <span className="text-xs">No cover image</span>
                </div>
              )}

              {/* Action Overlay */}
              <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => {
                    setEditingType(type);
                    setEditingIndex(index);
                    setEditingItem(r);
                    setIsDialogOpen(true);
                  }}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-700 hover:bg-white transition"
                  title="Edit"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(type, index)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-red-500 hover:bg-white transition"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex flex-col flex-1 p-4">
              <h3 className="font-bold text-sm text-slate-900 line-clamp-1">{r.title}</h3>
              <p className="text-xs text-slate-400 font-medium mb-2">{r.subtitle}</p>
              <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed flex-1">{r.description}</p>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <span className="font-medium">{r.pages} Pages • {r.size}</span>
                {r.downloadFile ? (
                  <a
                    href={resolveBackendMediaUrl(r.downloadFile)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 font-semibold text-[#F59E42] hover:text-[#e8902e]"
                  >
                    <Download className="h-3 w-3" /> PDF
                  </a>
                ) : (
                  <span className="text-red-400 font-medium">No PDF attached</span>
                )}
              </div>
            </div>
          </div>
        ))}

        <button
          onClick={() => {
            setEditingType(type);
            setEditingIndex(null);
            setEditingItem(null);
            setIsDialogOpen(true);
          }}
          className="flex flex-col items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 p-10 text-slate-400 hover:border-[#F59E42] hover:text-[#F59E42] hover:bg-[#FDF8F2]/40 transition-all min-h-[240px]"
        >
          <Plus className="h-7 w-7" />
          <span className="text-xs font-semibold">Add {type === "startup" ? "Startup" : "AHUB"} Report</span>
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <FileText className="h-5 w-5 text-[#F59E42]" /> Reports &amp; Publications
          </h2>
          <p className="text-xs text-slate-500">
            Manage report booklets, downloads, page sizes, cover previews, and metadata displayed on the Reports page.
          </p>
        </div>
      </div>

      <Tabs defaultValue="startup" className="w-full">
        <TabsList className="bg-slate-100 p-1 rounded-xl">
          <TabsTrigger value="startup" className="rounded-lg px-4 py-1.5 text-xs font-semibold">
            Startup Reports ({startupReports.length})
          </TabsTrigger>
          <TabsTrigger value="ahub" className="rounded-lg px-4 py-1.5 text-xs font-semibold">
            AHUB Reports ({ahubReports.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="startup" className="outline-none">
          <div className="border border-slate-200 rounded-2xl bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Startup Reports Section</h3>
                <p className="text-xs text-slate-400">Reports and innovation summaries submitted by incubated companies.</p>
              </div>
            </div>
            {renderReportGrid("startup", startupReports)}
          </div>
        </TabsContent>

        <TabsContent value="ahub" className="outline-none">
          <div className="border border-slate-200 rounded-2xl bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">AHUB Reports Section</h3>
                <p className="text-xs text-slate-400">Incubation blueprints, operational business plans, ecosystem growth reports.</p>
              </div>
            </div>
            {renderReportGrid("ahub", ahubReports)}
          </div>
        </TabsContent>
      </Tabs>

      {/* Editor Dialog */}
      <ReportDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        editingItem={editingItem}
        type={editingType}
        onSave={handleSave}
      />
    </div>
  );
}

/* ─── Dialog Component ───────────────────────────────────────────────────── */
function ReportDialog({
  open,
  onOpenChange,
  editingItem,
  type,
  onSave,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  editingItem: ReportItem | null;
  type: "startup" | "ahub";
  onSave: (r: ReportItem) => void;
}) {
  const uploadFile = useUploadStartupEventImage();
  const coverInputRef = useRef<HTMLInputElement>(null);
  const pdfInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [pages, setPages] = useState<number>(10);
  const [size, setSize] = useState("");
  const [image, setImage] = useState("");
  const [downloadFile, setDownloadFile] = useState("");

  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [isUploadingPdf, setIsUploadingPdf] = useState(false);

  useEffect(() => {
    if (editingItem) {
      setTitle(editingItem.title);
      setSubtitle(editingItem.subtitle);
      setDescription(editingItem.description);
      setPages(editingItem.pages);
      setSize(editingItem.size);
      setImage(editingItem.image);
      setDownloadFile(editingItem.downloadFile);
    } else {
      setTitle("");
      setSubtitle(type === "startup" ? "Startup Portfolio Company" : "AUIC Incubation Hub");
      setDescription("");
      setPages(10);
      setSize("1.0 MB");
      setImage("");
      setDownloadFile("");
    }
  }, [editingItem, open, type]);

  const handleUploadCover = async (file: File) => {
    setIsUploadingCover(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const result = await uploadFile.mutateAsync(fd);
      if (result?.image_url) {
        setImage(result.image_url);
        toast.success("Cover image uploaded!");
      }
    } catch {
      toast.error("Cover upload failed");
    } finally {
      setIsUploadingCover(false);
    }
  };

  const handleUploadPdf = async (file: File) => {
    setIsUploadingPdf(true);
    try {
      // Calculate file size dynamically to populate input
      const sizeInMB = (file.size / (1024 * 1024)).toFixed(1);
      setSize(`${sizeInMB} MB`);

      const fd = new FormData();
      fd.append("file", file);
      const result = await uploadFile.mutateAsync(fd);
      if (result?.image_url) {
        setDownloadFile(result.image_url);
        toast.success("PDF booklet uploaded!");
      }
    } catch {
      toast.error("PDF upload failed");
    } finally {
      setIsUploadingPdf(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }
    onSave({
      title,
      subtitle,
      description,
      pages: Number(pages) || 0,
      size,
      image,
      downloadFile,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-[#F59E42]" />
            {editingItem ? "Edit Report" : `Add New ${type === "startup" ? "Startup" : "AHUB"} Report`}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {/* Cover Image */}
          <div>
            <ImageUploadField
              label="Cover Page / Preview Image"
              value={image}
              onChange={setImage}
              onUpload={async (fd) => {
                const res = await uploadFile.mutateAsync({ entityType: "reports", formData: fd });
                return res;
              }}
              shape="wide"
              placeholder="https://... or S3 bucket URL"
              helperText="Supports JPG, PNG or WebP files. You can choose a local file or paste an S3 bucket / image URL."
            />
          </div>

          {/* PDF File */}
          <div className="space-y-2">
            <Label>PDF / Document File Booklet</Label>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                className="w-full flex gap-2 border-dashed"
                onClick={() => pdfInputRef.current?.click()}
                disabled={isUploadingPdf}
              >
                {isUploadingPdf ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#F59E42]" />
                ) : (
                  <Upload className="h-4 w-4 text-[#F59E42]" />
                )}
                {isUploadingPdf ? "Uploading PDF..." : "Choose & Upload PDF Booklet"}
              </Button>
              <input
                ref={pdfInputRef}
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUploadPdf(file);
                }}
              />
            </div>
            <Input
              placeholder="Or paste direct document link/path"
              value={downloadFile}
              onChange={(e) => setDownloadFile(e.target.value)}
              className="text-xs"
            />
          </div>

          {/* Title */}
          <div className="space-y-1.5">
            <Label>Report Title *</Label>
            <Input
              placeholder="e.g. Akshaya Aerospace Report"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          {/* Subtitle */}
          <div className="space-y-1.5">
            <Label>Subtitle / Publisher *</Label>
            <Input
              placeholder="e.g. Akshaya Aerospace Technology Private Limited"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              required
            />
          </div>

          {/* Pages and Size Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Page Count</Label>
              <Input
                type="number"
                min={1}
                value={pages}
                onChange={(e) => setPages(Number(e.target.value))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>File Size</Label>
              <Input
                placeholder="e.g. 0.8 MB"
                value={size}
                onChange={(e) => setSize(e.target.value)}
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea
              placeholder="Provide a brief summary of the contents of this report..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="bg-[#F59E42] hover:bg-[#e8902e] text-white">
              {editingItem ? "Save Changes" : "Add Report"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
