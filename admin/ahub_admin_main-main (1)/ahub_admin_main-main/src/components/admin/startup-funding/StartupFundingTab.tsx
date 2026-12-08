import { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, Loader2, Upload, ImageIcon, Banknote, Calendar, Tag, Layers, Star, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { usePageSection, useUpdatePageSection, useUploadStartupEventImage } from "@/hooks/useCMS";
import { resolveBackendMediaUrl } from "@/lib/media";
import { ImageUploadField } from "@/components/admin/common/ImageUploadField";


type AssociateProgram = {
  id: string;
  title: string;
  text: string;
};

type FundedStartup = {
  id: string;
  name: string;
  logo: string;
  fundingStatus: string;
  fundingStage: string;
  founded: string;
  fundingAmount: string;
  industry: string;
  description: string;
};

const DEFAULT_ASSOCIATE_PROGRAMS: AssociateProgram[] = [
  { id: "incubation", title: "Incubation", text: "For incubation support at a hub, please fill this form with details about your start-up, and we will reach out to you." },
  { id: "invest", title: "Invest", text: "Collaborate with us as angles or VCs to invest in our curated early and growth stage startups. Please fill this form and we will reach out to you." },
  { id: "csr", title: "CSR Partner", text: "Trust your CSR funds for significantly high impact outcomes for your CSR spend. Please fill this form and we will reach out to you." },
  { id: "donate", title: "Donate", text: "Help us create more impact by helping us with your funds to invest in building the ecosystem infrastructure. Please fill this form and we will reach out to you." },
  { id: "advisory", title: "Advisory", text: "The ecosystem is in need of experts to advise us on our vision and direction as part of our Advisory Board. Please fill this form with details about your start-up, and we will reach out to you." },
  { id: "network", title: "Network", text: "Help connect us to decision makers and CSR partners who can help and support us in our growth story. Please fill this form and we will reach out to you." },
];

const DEFAULT_FUNDED_STARTUPS: FundedStartup[] = [
  {
    id: "interview-buddy",
    name: "Interview Buddy",
    logo: "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/interview+buddy.png",
    fundingStatus: "Funded",
    fundingStage: "Seed",
    founded: "2021",
    fundingAmount: "₹1.2 Cr",
    industry: "Education",
    description: "AI-powered mock interview and placement readiness platform helping students improve career outcomes.",
  },
  {
    id: "agri-dna",
    name: "Agri DNA",
    logo: "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/agri+dna.jpg",
    fundingStatus: "Raising",
    fundingStage: "Pre-Seed",
    founded: "2021",
    fundingAmount: "₹30 L",
    industry: "Agriculture",
    description: "Precision agriculture tools using genomics and data to improve crop yield and farmer income.",
  },
  {
    id: "bizpro",
    name: "BizPro",
    logo: "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/bizpro.png",
    fundingStatus: "Eligible",
    fundingStage: "Pre-Seed",
    founded: "2023",
    fundingAmount: "₹15 L",
    industry: "Enterprise",
    description: "Business operations suite helping SMBs manage workflows, billing, and customer relationships.",
  },
  {
    id: "sweya",
    name: "Sweya",
    logo: "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/sweya.png",
    fundingStatus: "Raising",
    fundingStage: "Seed",
    founded: "2021",
    fundingAmount: "₹75 L",
    industry: "Healthcare",
    description: "Digital health platform improving patient outcomes through smart monitoring and care coordination.",
  },
  {
    id: "eduemblem",
    name: "EduEmblem",
    logo: "/src/assets/portfolio_companies/eduemblem.png",
    fundingStatus: "Funded",
    fundingStage: "Seed",
    founded: "2022",
    fundingAmount: "₹45 L",
    industry: "Education",
    description: "E-learning platform with gamified emblem rewards and skill micro-credentials for K-12 students.",
  },
];

const FUNDING_STATUSES = ["Funded", "Raising", "Eligible"];
const FUNDING_STAGES = ["Pre-Seed", "Seed", "Grant", "Series A", "Bootstrapped"];

export function StartupFundingTab() {
  const { data: sectionData, isLoading } = usePageSection("home", "startup-funding");
  const updateSection = useUpdatePageSection();

  // Loaded state
  const [badgeText, setBadgeText] = useState("Startup Funding");
  const [mainTitle, setMainTitle] = useState("Startup Funding");
  const [description, setDescription] = useState("Explore funding pathways, investor access, and startups building momentum inside the AHUB ecosystem.");
  const [associatePrograms, setAssociatePrograms] = useState<AssociateProgram[]>(DEFAULT_ASSOCIATE_PROGRAMS);
  const [fundedStartups, setFundedStartups] = useState<FundedStartup[]>(DEFAULT_FUNDED_STARTUPS);

  // Dialog State
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingStartup, setEditingStartup] = useState<FundedStartup | null>(null);

  useEffect(() => {
    if (sectionData?.content) {
      try {
        const parsed = typeof sectionData.content === "string" ? JSON.parse(sectionData.content) : sectionData.content;
        if (parsed.header) {
          setBadgeText(parsed.header.badgeText || "Startup Funding");
          setMainTitle(parsed.header.mainTitle || "Startup Funding");
          setDescription(parsed.header.description || "");
        }
        if (Array.isArray(parsed.associatePrograms) && parsed.associatePrograms.length > 0) {
          setAssociatePrograms(parsed.associatePrograms);
        }
        if (Array.isArray(parsed.fundedStartups)) {
          const hasOld = parsed.fundedStartups.some((s: any) => 
            s.name?.includes("AgriTech") || 
            s.name?.includes("HealthPulse") || 
            s.id?.includes("greenjams") || 
            s.id?.includes("sandlogic")
          );
          if (hasOld) {
            setFundedStartups(DEFAULT_FUNDED_STARTUPS);
            // Save correct default startups back to backend immediately
            autoSaveList(DEFAULT_FUNDED_STARTUPS);
          } else {
            setFundedStartups(parsed.fundedStartups.slice(0, 15));
          }
        }
      } catch {
        // Fallback
      }
    }
  }, [sectionData]);

  // Helper auto-save function called in response to mutations
  const autoSaveList = async (updatedList: FundedStartup[]) => {
    const limited = updatedList.slice(0, 15);
    const payloadContent = {
      header: { badgeText, mainTitle, description },
      associatePrograms,
      fundedStartups: limited,
    };

    try {
      await updateSection.mutateAsync({
        page: "home",
        sectionKey: "startup-funding",
        payload: {
          title: mainTitle,
          content: payloadContent,
        },
      });
      toast.success("Directory auto-saved successfully!");
    } catch {
      toast.error("Failed to auto-save directory");
    }
  };

  const handleDeleteStartup = (id: string) => {
    if (!confirm("Remove this startup from funding list?")) return;
    const filtered = fundedStartups.filter((s) => s.id !== id);
    setFundedStartups(filtered);
    autoSaveList(filtered);
  };

  const displayStartups = fundedStartups.slice(0, 15);

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Top Header Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Banknote className="h-5 w-5 text-amber-500" /> Startup Funding Directory
          </h2>
          <p className="text-xs text-slate-500">
            Preview and edit funding startups. Any change will be automatically saved.
          </p>
        </div>
        <Button
          size="sm"
          className="bg-amber-600 hover:bg-amber-700 text-white"
          disabled={displayStartups.length >= 15}
          onClick={() => {
            setEditingStartup(null);
            setIsDialogOpen(true);
          }}
        >
          <Plus className="mr-1.5 h-4 w-4" /> Add Startup
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
        </div>
      ) : (
        /* Grid list styled exactly like the frontend cards */
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {displayStartups.map((s) => (
            <div
              key={s.id}
              className="group flex flex-col justify-between rounded-[24px] bg-white p-5 border border-slate-200 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md relative"
            >
              {/* Top Controls Overlay */}
              <div className="absolute top-4 right-4 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 bg-white/95 rounded-lg border p-1 shadow-xs">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-slate-600 hover:bg-slate-100"
                  onClick={() => {
                    setEditingStartup(s);
                    setIsDialogOpen(true);
                  }}
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-red-500 hover:bg-red-50"
                  onClick={() => handleDeleteStartup(s.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>

              <div>
                <div className="flex items-start gap-4">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[18px] bg-[#FFF4E8] p-2 border border-slate-100">
                    {s.logo ? (
                      <img src={resolveBackendMediaUrl(s.logo)} alt={s.name} className="max-h-full max-w-full object-contain" />
                    ) : (
                      <ImageIcon className="h-8 w-8 text-slate-300" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-extrabold text-[#2D1B1B] truncate">{s.name}</h3>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                        s.fundingStatus === "Funded" ? "bg-[#DCFCE7] text-[#166534]" :
                        s.fundingStatus === "Raising" ? "bg-[#FFF4E8] text-[#B45309]" :
                        "bg-[#DBEAFE] text-[#1E40AF]"
                      }`}>
                        {s.fundingStatus}
                      </span>
                      <span className="rounded-full bg-slate-100 text-slate-600 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider">
                        {s.fundingStage}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-[#6C5E5B] border-t border-slate-100 pt-3">
                  <span className="inline-flex items-center gap-1 font-medium">
                    <Calendar className="h-3.5 w-3.5 text-amber-500" />
                    {s.founded}
                  </span>
                  <span className="font-bold text-amber-500">{s.fundingAmount || "—"}</span>
                  <span className="rounded bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">{s.industry}</span>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[#6C5E5B] line-clamp-3">
                  {s.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] font-medium text-slate-400">Card Preview</span>
                <span className="text-xs font-semibold text-amber-600 inline-flex items-center gap-1">
                  View Details <ExternalLink className="h-3 w-3" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Startup Form Dialog */}
      <StartupDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        editingStartup={editingStartup}
        onSave={(updatedStartup) => {
          let newList: FundedStartup[] = [];
          if (editingStartup) {
            newList = fundedStartups.map((item) => (item.id === updatedStartup.id ? updatedStartup : item)).slice(0, 15);
          } else {
            newList = [updatedStartup, ...fundedStartups].slice(0, 15);
          }
          setFundedStartups(newList);
          autoSaveList(newList);
          setIsDialogOpen(false);
        }}
      />
    </div>
  );
}

function StartupDialog({
  open,
  onOpenChange,
  editingStartup,
  onSave,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  editingStartup: FundedStartup | null;
  onSave: (startup: FundedStartup) => void;
}) {
  const uploadImage = useUploadStartupEventImage();

  const [name, setName] = useState("");
  const [logo, setLogo] = useState("");
  const [fundingStatus, setFundingStatus] = useState("Funded");
  const [fundingStage, setFundingStage] = useState("Seed");
  const [founded, setFounded] = useState("2021");
  const [fundingAmount, setFundingAmount] = useState("");
  const [industry, setIndustry] = useState("");
  const [description, setDescription] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (editingStartup) {
      setName(editingStartup.name || "");
      setLogo(editingStartup.logo || "");
      setFundingStatus(editingStartup.fundingStatus || "Funded");
      setFundingStage(editingStartup.fundingStage || "Seed");
      setFounded(editingStartup.founded || "2021");
      setFundingAmount(editingStartup.fundingAmount || "");
      setIndustry(editingStartup.industry || "");
      setDescription(editingStartup.description || "");
    } else {
      setName(""); setLogo(""); setFundingStatus("Funded"); setFundingStage("Seed");
      setFounded("2021"); setFundingAmount(""); setIndustry(""); setDescription("");
    }
  }, [editingStartup, open]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await uploadImage.mutateAsync(formData);
      setLogo(res.image_url);
      toast.success("Logo uploaded!");
    } catch {
      toast.error("Upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      id: editingStartup?.id || Math.random().toString(36).slice(2, 10),
      name,
      logo,
      fundingStatus,
      fundingStage,
      founded,
      fundingAmount,
      industry,
      description,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{editingStartup ? "Edit Funded Startup" : "Add Funded Startup"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label>Startup Name *</Label>
            <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. AgriTech Innovations" />
          </div>

          <div>
            <ImageUploadField
              label="Startup Logo"
              value={logo}
              onChange={setLogo}
              onUpload={async (fd) => {
                const res = await uploadImage.mutateAsync({ entityType: "funding", formData: fd });
                return res;
              }}
              shape="square"
              placeholder="https://... or S3 bucket URL"
              helperText="Supports JPG, PNG or WebP files. You can choose a local file or paste an S3 bucket / image URL."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Funding Status</Label>
              <Select value={fundingStatus} onValueChange={setFundingStatus}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {FUNDING_STATUSES.map((st) => <SelectItem key={st} value={st}>{st}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Funding Stage</Label>
              <Select value={fundingStage} onValueChange={setFundingStage}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {FUNDING_STAGES.map((st) => <SelectItem key={st} value={st}>{st}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Founded Year</Label>
              <Input value={founded} onChange={(e) => setFounded(e.target.value)} placeholder="2021" />
            </div>
            <div className="space-y-1.5 col-span-2">
              <Label>Funding Amount</Label>
              <Input value={fundingAmount} onChange={(e) => setFundingAmount(e.target.value)} placeholder="e.g. ₹50 L" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Industry / Category</Label>
            <Input value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="e.g. Agriculture / AI" />
          </div>

          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="Brief startup description" />
          </div>

          <Button type="submit" className="w-full">
            {editingStartup ? "Update Startup" : "Add Startup"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
