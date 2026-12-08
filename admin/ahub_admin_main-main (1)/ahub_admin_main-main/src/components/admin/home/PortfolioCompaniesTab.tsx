import { useState, useEffect } from "react";
import { Edit2, Loader2, Upload, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  useStartups,
  useCreateStartup,
  useUpdateStartup,
  useUploadStartupImage,
} from "@/hooks/useCMS";
import { resolveBackendMediaUrl } from "@/lib/media";

/* ── The exact 5 fixed portfolio company slots ── */
const FIXED_SLOTS = [
  {
    _slotId: "eduemblem",
    name: "EduEmblem",
    category: "EDTECH",
    industry: "E-Commerce",
    short_description: "An e-commerce platform specializing in curated lifestyle merchandise for university communities, alumni, and sports enthusiasts.",
    founder_name: "Ragvendra Varma",
    founder_title: "Founder & CEO",
    funding_stage: "Pre-Seed · $300K",
    website_url: "https://eduemblem.com/",
    logo_url: "https://dtfhihp4ovn79.cloudfront.net/portfolio-companies/eduemblem.png",
    founder_image_url: "https://dtfhihp4ovn79.cloudfront.net/portfolio-companies/eduemblem_founder_varma.jpg",
  },
  {
    _slotId: "interviewbuddy",
    name: "Interview Buddy",
    category: "EDTECH",
    industry: "EdTech",
    short_description: "AI-powered mock interviews and placement readiness for students and early-career professionals.",
    founder_name: "Ujwal Surampalli",
    founder_title: "Entrepreneur & Developer",
    funding_stage: "Seed · $1.2M",
    website_url: "https://interviewbuddy.in",
    logo_url: "https://dtfhihp4ovn79.cloudfront.net/portfolio-companies/interview_buddy_logo.png",
    founder_image_url: "https://dtfhihp4ovn79.cloudfront.net/portfolio-companies/interview_buddy_founder.png",
  },
  {
    _slotId: "dreambot",
    name: "DreamBot",
    category: "AI TECH",
    industry: "AI & Robotics",
    short_description: "A robotic home cook that automates cooking using AI and robotics with voice and app control.",
    founder_name: "Giri Balasubramaniam",
    founder_title: "Founder & CEO",
    funding_stage: "Seed · $500K",
    website_url: "https://www.dreambot.co.in/",
    logo_url: "https://dtfhihp4ovn79.cloudfront.net/portfolio-companies/dreambot.png",
    founder_image_url: "https://dtfhihp4ovn79.cloudfront.net/portfolio-companies/giri-balasubramaniam_drembot_founder.jpg",
  },
  {
    _slotId: "jooradrones",
    name: "Joora Drones",
    category: "DRONE TECH",
    industry: "Drone Technology",
    short_description: "Professional drone consulting for data collection and visualization — land surveying, inspections, 3D mapping, and photography.",
    founder_name: "Sagar Sahit",
    founder_title: "Founder & CEO",
    funding_stage: "Seed · $400K",
    website_url: "https://www.jooradrones.com/",
    logo_url: "https://dtfhihp4ovn79.cloudfront.net/portfolio-companies/joora_drone_consultants_logo-removebg-preview.png",
    founder_image_url: "https://dtfhihp4ovn79.cloudfront.net/portfolio-companies/sagar_sahit_joora+drones.png",
  },
  {
    _slotId: "kodefast",
    name: "KodeFast",
    category: "AI TECH",
    industry: "Enterprise AI",
    short_description: "An AI-governed enterprise platform to design, automate, and scale applications with intelligent governance.",
    founder_name: "Radha Alla",
    founder_title: "Founder & CEO",
    funding_stage: "Seed · $1M",
    website_url: "https://www.kodefast.com/",
    logo_url: "https://dtfhihp4ovn79.cloudfront.net/portfolio-companies/kodefast-removebg-preview.png",
    founder_image_url: "https://dtfhihp4ovn79.cloudfront.net/portfolio-companies/kodefast_founder.jpg",
  },
];

function resolveLogoUrl(url: string | null | undefined, _isDefault?: boolean): string {
  if (!url) return "";
  return resolveBackendMediaUrl(url);
}

/* ── Merged slot: DB data takes priority over the fixed default ── */
function getMergedSlots(dbItems: any[]) {
  const normalize = (k: string) => String(k ?? "").toLowerCase().replace(/[\s-_]+/g, "").trim();
  const dbByName = new Map(
    dbItems.map((d: any) => [normalize(d.name), d])
  );
  return FIXED_SLOTS.map((slot) => {
    const slotKey = normalize(slot.name);
    const dbMatch = dbByName.get(slotKey);
    return dbMatch
      ? { ...dbMatch, _slotId: slot._slotId, _isDb: true, _default: slot }
      : { ...slot, _isDb: false, _default: slot };
  });
}


/* ── Edit Dialog ── */
function EditDialog({
  open,
  onOpenChange,
  slot,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  slot: any | null;
}) {
  const createStartup = useCreateStartup();
  const updateStartup = useUpdateStartup();
  const uploadImage = useUploadStartupImage();
  const isPending = createStartup.isPending || updateStartup.isPending;

  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [industry, setIndustry] = useState("");
  const [desc, setDesc] = useState("");
  const [founderName, setFounderName] = useState("");
  const [founderTitle, setFounderTitle] = useState("");
  const [fundingStage, setFundingStage] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [founderImageUrl, setFounderImageUrl] = useState<string | null>(null);
  const [localLogoPreview, setLocalLogoPreview] = useState<string | null>(null);
  const [localFounderPreview, setLocalFounderPreview] = useState<string | null>(null);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [isUploadingFounder, setIsUploadingFounder] = useState(false);

  useEffect(() => {
    if (!slot) return;
    setName(slot.name ?? "");
    setCategory(slot.category ?? "");
    setIndustry(slot.industry ?? "");
    setDesc(slot.short_description ?? "");
    setFounderName(slot.founder_name ?? "");
    setFounderTitle(slot.founder_title ?? slot.founderTitle ?? "");
    setFundingStage(slot.funding_stage ?? "");
    setWebsiteUrl(slot.website_url ?? "");
    setLocalLogoPreview(null);
    setLocalFounderPreview(null);
    setLogoUrl(slot.logo_url || slot._default?.logo_url || null);
    setFounderImageUrl(slot.founder_image_url || slot._default?.founder_image_url || null);
  }, [slot]);

  const handleUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setUrl: (v: string | null) => void,
    setLocalPreview: (v: string | null) => void,
    setLoading: (v: boolean) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Instant local preview
    const previewBlobUrl = URL.createObjectURL(file);
    setLocalPreview(previewBlobUrl);
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const result = await uploadImage.mutateAsync(formData);
      setUrl(result.image_url);
      toast.success("Image uploaded successfully");
    } catch { 
      toast.error("Upload failed, please check connection"); 
    } finally { 
      setLoading(false); 
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name,
      category: category || null,
      industry: industry || null,
      short_description: desc,
      founder_name: founderName,
      founder_title: founderTitle || null,
      funding_stage: fundingStage || null,
      website_url: websiteUrl || null,
      logo_url: logoUrl,
      founder_image_url: founderImageUrl,
      featured: false,
      display_order: FIXED_SLOTS.findIndex(s => s._slotId === slot?._slotId),
    };
    try {
      if (slot?._isDb && slot.id) {
        await updateStartup.mutateAsync({ id: slot.id, startupData: payload });
        toast.success(`${name} updated successfully!`);
      } else {
        await createStartup.mutateAsync(payload);
        toast.success(`${name} saved to database!`);
      }
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err.response?.data?.detail || err.message || "Save failed");
    }
  };

  const logoPreview = localLogoPreview || resolveBackendMediaUrl(logoUrl) || resolveBackendMediaUrl(slot?._default?.logo_url);
  const founderPreview = localFounderPreview || resolveBackendMediaUrl(founderImageUrl) || resolveBackendMediaUrl(slot?._default?.founder_image_url);

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onOpenChange(false); }}>
      <DialogContent className="max-w-xl rounded-3xl bg-white max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit: {slot?.name ?? ""}</DialogTitle>
        </DialogHeader>

        {!slot?._isDb && (
          <p className="text-xs text-amber-700 bg-amber-50 rounded-xl px-3 py-2 border border-amber-200">
            This company uses default data. Upload a new logo/photo or change any field and click Save — it will be stored in the database and appear on the website.
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {/* Logo upload & S3 URL */}
            <div className="space-y-2 rounded-2xl border border-slate-100 bg-slate-50/60 p-3.5">
              <Label className="text-xs font-semibold text-slate-800">Company Logo</Label>
              <div className="flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white flex-shrink-0 shadow-sm">
                  {logoPreview ? (
                    <img src={logoPreview} alt="Logo" className="h-10 w-10 object-contain" />
                  ) : (
                    <Upload className="h-5 w-5 text-slate-300" />
                  )}
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleUpload(e, setLogoUrl, setLocalLogoPreview, setIsUploadingLogo)}
                    className="w-full text-xs text-slate-500 file:mr-2 file:rounded-lg file:border-0 file:bg-orange-50 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-[#FF6B00] hover:file:bg-orange-100 cursor-pointer"
                  />
                  {isUploadingLogo && (
                    <div className="flex items-center gap-1.5 text-[11px] text-[#FF6B00]">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" /> Uploading...
                    </div>
                  )}
                </div>
              </div>
              <div className="space-y-1 pt-1">
                <Label className="text-[10px] text-slate-500 font-medium">Or S3 / CloudFront Image URL</Label>
                <Input
                  type="text"
                  value={logoUrl || ""}
                  onChange={(e) => {
                    setLocalLogoPreview(null);
                    setLogoUrl(e.target.value);
                  }}
                  placeholder="https://... or S3 bucket link"
                  className="h-8 text-xs bg-white"
                />
              </div>
            </div>

            {/* Founder photo upload & S3 URL */}
            <div className="space-y-2 rounded-2xl border border-slate-100 bg-slate-50/60 p-3.5">
              <Label className="text-xs font-semibold text-slate-800">Founder Photo</Label>
              <div className="flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border border-orange-200 bg-orange-50 flex-shrink-0 shadow-sm">
                  {founderPreview ? (
                    <img src={founderPreview} alt="Founder" className="h-full w-full object-cover" />
                  ) : (
                    <Upload className="h-5 w-5 text-slate-300" />
                  )}
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleUpload(e, setFounderImageUrl, setLocalFounderPreview, setIsUploadingFounder)}
                    className="w-full text-xs text-slate-500 file:mr-2 file:rounded-lg file:border-0 file:bg-orange-50 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-[#FF6B00] hover:file:bg-orange-100 cursor-pointer"
                  />
                  {isUploadingFounder && (
                    <div className="flex items-center gap-1.5 text-[11px] text-[#FF6B00]">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" /> Uploading...
                    </div>
                  )}
                </div>
              </div>
              <div className="space-y-1 pt-1">
                <Label className="text-[10px] text-slate-500 font-medium">Or S3 / CloudFront Image URL</Label>
                <Input
                  type="text"
                  value={founderImageUrl || ""}
                  onChange={(e) => {
                    setLocalFounderPreview(null);
                    setFounderImageUrl(e.target.value);
                  }}
                  placeholder="https://... or S3 bucket link"
                  className="h-8 text-xs bg-white"
                />
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>Company Name *</Label>
              <Input required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <Label>Category Badge</Label>
              <Input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. EDTECH" />
            </div>
            <div>
              <Label>Industry</Label>
              <Input value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="e.g. EdTech" />
            </div>
            <div>
              <Label>Funding Stage</Label>
              <Input value={fundingStage} onChange={(e) => setFundingStage(e.target.value)} placeholder="e.g. Seed · $1.2M" />
            </div>
            <div>
              <Label>Founder Name</Label>
              <Input value={founderName} onChange={(e) => setFounderName(e.target.value)} />
            </div>
            <div>
              <Label>Founder Title</Label>
              <Input value={founderTitle} onChange={(e) => setFounderTitle(e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <Label>Website URL</Label>
              <Input type="url" value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} placeholder="https://..." />
            </div>
          </div>

          <div>
            <Label>Description</Label>
            <Textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={3} />
          </div>

          <div className="flex justify-end gap-2 border-t pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button
              type="submit"
              disabled={isPending || isUploadingLogo || isUploadingFounder}
              className="bg-[#FF6B00] hover:bg-[#E05A00] text-white"
            >
              {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Save Changes
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* ── Portfolio Card ── */
function PortfolioCard({ item, onEdit }: { item: any; onEdit: (item: any) => void }) {
  const isDb = item._isDb;
  const logoSrc = resolveBackendMediaUrl(item.logo_url || item._default?.logo_url);
  const founderSrc = resolveBackendMediaUrl(item.founder_image_url || item._default?.founder_image_url);


  return (
    <div className="group relative overflow-hidden rounded-2xl border-2 bg-white transition-all duration-200 hover:shadow-lg hover:border-[#F59E42]/50 border-[#F59E42]/15 shadow-sm">
      {/* DB / Default badge */}
      <div className={`absolute top-2.5 right-2.5 z-10 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${isDb ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-amber-50 border-amber-200 text-amber-600"}`}>
        {isDb ? "Saved" : "Default"}
      </div>

      {/* Header: logo + category */}
      <div className="px-5 pt-5 pb-3 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-slate-50 flex-shrink-0">
          {logoSrc ? (
            <img src={logoSrc} alt={item.name} className="h-9 w-9 object-contain" />
          ) : (
            <span className="text-lg font-black text-[#F97316]/30">{(item.name || "?").charAt(0)}</span>
          )}
        </div>
        <div className="min-w-0">
          <span className="text-[9px] font-bold uppercase tracking-widest text-[#FF7A00] bg-orange-50 px-2 py-0.5 rounded-full border border-orange-100">
            {item.category || item.industry || "—"}
          </span>
          <h3 className="font-bold text-slate-900 text-sm mt-1 leading-tight">{item.name}</h3>
        </div>
      </div>

      {/* Description */}
      <div className="px-5 pb-3">
        <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-2">{item.short_description}</p>
      </div>

      {/* Founder row */}
      <div className="px-5 pb-3 flex items-center gap-2 border-t border-slate-50 pt-3">
        <div className="h-8 w-8 rounded-full overflow-hidden flex-shrink-0 bg-orange-50 border border-orange-100">
          {founderSrc ? (
            <img src={founderSrc} alt={item.founder_name} className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-[10px] font-black text-[#F97316]/40">
              {(item.founder_name || "?").charAt(0)}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[9px] font-bold uppercase tracking-wider text-[#FF7A00] leading-none">Founded by</p>
          <p className="text-[10px] font-semibold text-slate-800 truncate mt-0.5">{item.founder_name || "—"}</p>
        </div>
        {item.funding_stage && (
          <span className="text-[9px] font-semibold text-slate-400 bg-slate-50 rounded-full px-2 py-0.5 border border-slate-100 whitespace-nowrap flex-shrink-0">
            {item.funding_stage}
          </span>
        )}
      </div>

      {/* Footer: visit + edit */}
      <div className="px-5 pb-4 flex items-center justify-between gap-2">
        {item.website_url ? (
          <a
            href={item.website_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#F97316] hover:underline"
          >
            Visit <ExternalLink size={10} />
          </a>
        ) : <span />}

        <Button
          variant="outline"
          size="sm"
          className="h-7 rounded-lg border-orange-200 text-[#F97316] hover:bg-orange-50 text-[11px] font-semibold px-3"
          onClick={() => onEdit(item)}
        >
          <Edit2 size={11} className="mr-1" /> Edit
        </Button>
      </div>
    </div>
  );
}

/* ── Main Tab ── */
export function PortfolioCompaniesTab() {
  const { data: startups, isLoading } = useStartups();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<any | null>(null);

  const dbItems: any[] = startups ?? [];
  const mergedSlots = getMergedSlots(dbItems);

  return (
    <div className="space-y-6">
      <Card className="border-slate-100 shadow-sm rounded-3xl overflow-hidden bg-white">
        <CardHeader className="border-b border-slate-50">
          <CardTitle className="text-lg font-extrabold text-slate-900">Portfolio Companies</CardTitle>
          <CardDescription className="text-slate-400">
            These are the 5 fixed portfolio company cards shown on the home page.
            Click <strong>Edit</strong> on any card to update its content, logo, or founder photo.
            <br />
            <span className="text-emerald-600 font-semibold">Green "Saved" badge</span> = customized in DB. &nbsp;
            <span className="text-amber-600 font-semibold">Amber "Default" badge</span> = using original data.
          </CardDescription>
        </CardHeader>

        <CardContent className="p-6">
          {isLoading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {mergedSlots.map((slot) => (
                <PortfolioCard
                  key={slot._slotId}
                  item={slot}
                  onEdit={(item) => { setEditingSlot(item); setDialogOpen(true); }}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <EditDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        slot={editingSlot}
      />
    </div>
  );
}
