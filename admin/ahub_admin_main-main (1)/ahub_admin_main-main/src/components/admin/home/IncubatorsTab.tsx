import { useState, useEffect } from "react";
import { Edit2, Loader2, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  useIncubators,
  useCreateIncubator,
  useUpdateIncubator,
  useDeleteIncubator,
  useUploadMedia,
} from "@/hooks/useCMS";
import { resolveBackendMediaUrl } from "@/lib/media";
import { ImageUploadField } from "@/components/admin/common/ImageUploadField";


/* ── The 4 fixed incubators ── */
const FIXED_SLOTS = [
  {
    name: "āHub",
    tagline: "Andhra University's Flagship Innovation Centre",
    short:
      "A state-of-the-art NIDHI iTBI facility at the Andhra University Incubation Council, built to turn research-led ideas into investable, market-ready ventures.",
    long:
      "Modern infrastructure, dedicated incubation bays, and structured mentorship connect founders with capital, corporates, and academic expertise—supporting deep tech, health, and enterprise innovation from day one.",
    blurb:
      "Workshops, demo days, and investor connects help teams move from prototype to product–market fit inside a high-trust institutional environment.",
    image: "/src/assets/incubators/ahub.jpg",
    card: "/src/assets/incubators/au element ahub.jpg",
    url: "/ecosystem/infrastructure",
    stats: [
      { value: "120+", label: "Startups" },
      { value: "80+", label: "Mentors" },
      { value: "₹50Cr+", label: "Funding" },
    ],
  },
  {
    name: "AU Element āHub",
    tagline: "Deep-Tech & Materials Innovation",
    short:
      "A specialised incubation hub for founders working across materials science, chemistry, and elemental technologies—bridging lab research with commercial outcomes.",
    long:
      "AU Element āHub provides domain labs, technical advisory, and industry linkages so teams can validate IP, run structured pilots, and build defensible products with academic rigour.",
    blurb:
      "Founders access expert mentors, shared R&D infrastructure, and partner networks tailored to science-led, high-impact ventures.",
    image: "/src/assets/incubators/au element ahub.jpg",
    card: "/src/assets/incubators/marine ahub.jpg",
    url: "/ecosystem/infrastructure",
    stats: [
      { value: "40+", label: "Ventures" },
      { value: "25+", label: "Labs" },
      { value: "15+", label: "Partners" },
    ],
  },
  {
    name: "Marine āHub",
    tagline: "Advancing the Blue Economy",
    short:
      "Hosted at the Department of Marine Living Resources, Andhra University, Marine āHub nurtures innovation in aquaculture, marine biotechnology, and sustainable ocean industries.",
    long:
      "Entrepreneurs gain access to specialised research facilities, field expertise, and academic mentorship to develop solutions for fisheries, coastal livelihoods, and the growing blue-economy sector.",
    blurb:
      "From lab validation to market pilots, Marine āHub connects science-driven founders with the resources needed to scale responsible, impact-focused marine ventures.",
    image: "/src/assets/incubators/marine ahub.jpg",
    card: "/src/assets/incubators/nasscom ahub.jpg",
    url: "/ecosystem/infrastructure",
    stats: [
      { value: "30+", label: "Ventures" },
      { value: "12+", label: "Research Labs" },
      { value: "20+", label: "Industry Ties" },
    ],
  },
  {
    name: "NASSCOM āHub",
    tagline: "Digital & AI Startup Acceleration",
    short:
      "An industry-aligned incubator in partnership with NASSCOM, focused on scalable software, AI, and digital products built for India and global markets.",
    long:
      "Startups receive structured go-to-market support, enterprise connects, and technology mentorship—helping teams refine products, win pilots, and prepare for institutional funding.",
    blurb:
      "NASSCOM āHub links founders to ecosystem programs, corporate innovation tracks, and a national network of operators and investors.",
    image: "https://dtfhihp4ovn79.cloudfront.net/incubators/nasscom+ahub.jpg",
    card: "https://dtfhihp4ovn79.cloudfront.net/incubators/ahub.jpg",
    url: "/ecosystem/infrastructure",
    stats: [
      { value: "50+", label: "Tech Startups" },
      { value: "100+", label: "Mentors" },
      { value: "35+", label: "Enterprise Pilots" },
    ],
  },
];

const EMPTY_STATS = [
  { value: "", label: "" },
  { value: "", label: "" },
  { value: "", label: "" },
];

function parseDbDescription(description: string | null | undefined) {
  if (!description) return {};
  try {
    return JSON.parse(description);
  } catch {
    return { short: description };
  }
}

function resolveLogoUrl(url: string | null | undefined, isDefault: boolean): string {
  if (!url) return "";
  return resolveBackendMediaUrl(url);
}

function dbItemToSlot(dbMatch: any, isCustom = false) {
  const parsedDesc = parseDbDescription(dbMatch.description);

  return {
    _isDb: true,
    _isCustom: isCustom,
    id: dbMatch.id,
    _default: isCustom ? null : FIXED_SLOTS.find((s) => s.name.toLowerCase().trim() === String(dbMatch.heading ?? "").toLowerCase().trim()),
    name: dbMatch.heading ?? "",
    tagline: dbMatch.subheading ?? "",
    image: dbMatch.image_url ?? "",
    short: parsedDesc.short ?? "",
    long: parsedDesc.long ?? "",
    blurb: parsedDesc.blurb ?? "",
    card: parsedDesc.card ?? "",
    url: parsedDesc.url ?? parsedDesc.link ?? "",
    stats: parsedDesc.stats ?? EMPTY_STATS,
    display_order: dbMatch.display_order ?? 0,
  };
}

/* ── Merged slots: fixed + custom DB entries ── */
function getMergedSlots(dbItems: any[]) {
  const dbByName = new Map(
    dbItems.map((d: any) => [String(d.heading ?? "").toLowerCase().trim(), d])
  );
  const fixedNames = new Set(FIXED_SLOTS.map((s) => s.name.toLowerCase().trim()));

  const fixedMerged = FIXED_SLOTS.map((slot) => {
    const dbMatch = dbByName.get(slot.name.toLowerCase().trim());

    if (dbMatch) {
      return { ...dbItemToSlot(dbMatch, false), _default: slot };
    }

    return { ...slot, _isDb: false, _isCustom: false, _default: slot };
  });

  const customItems = dbItems
    .filter((d) => !fixedNames.has(String(d.heading ?? "").toLowerCase().trim()))
    .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0))
    .map((d) => dbItemToSlot(d, true));

  return [...fixedMerged, ...customItems];
}

function EditDialog({
  open,
  onOpenChange,
  slot,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  slot: any | null;
}) {
  const createItem = useCreateIncubator();
  const updateItem = useUpdateIncubator();
  const uploadImage = useUploadMedia();
  const isPending = createItem.isPending || updateItem.isPending;
  const isNew = slot?._isNew === true;

  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [shortDesc, setShortDesc] = useState("");
  const [longDesc, setLongDesc] = useState("");
  const [blurb, setBlurb] = useState("");
  const [url, setUrl] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [cardUrl, setCardUrl] = useState<string | null>(null);

  const [stats, setStats] = useState<{ value: string; label: string }[]>(EMPTY_STATS);

  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isUploadingCard, setIsUploadingCard] = useState(false);

  useEffect(() => {
    if (!slot) return;
    setName(slot.name ?? "");
    setTagline(slot.tagline ?? "");
    setShortDesc(slot.short ?? "");
    setLongDesc(slot.long ?? "");
    setBlurb(slot.blurb ?? "");
    setUrl(slot.url ?? slot._default?.url ?? "/ecosystem/infrastructure");

    if (slot.stats && Array.isArray(slot.stats)) {
      setStats([
        { value: slot.stats[0]?.value || "", label: slot.stats[0]?.label || "" },
        { value: slot.stats[1]?.value || "", label: slot.stats[1]?.label || "" },
        { value: slot.stats[2]?.value || "", label: slot.stats[2]?.label || "" },
      ]);
    } else if (slot._default?.stats) {
      setStats(slot._default.stats);
    } else {
      setStats(EMPTY_STATS);
    }

    setImageUrl(
      slot._isDb && slot.image && !slot.image.startsWith("/src/") ? slot.image : null
    );
    setCardUrl(
      slot._isDb && slot.card && !slot.card.startsWith("/src/") ? slot.card : null
    );
  }, [slot]);

  const handleUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "cover" | "card"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const setUploading = target === "cover" ? setIsUploadingImage : setIsUploadingCard;
    const setUrl = target === "cover" ? setImageUrl : setCardUrl;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const result = await uploadImage.mutateAsync(formData);
      setUrl(result.image_url || result.url || result.file_url || result.path);
      toast.success(`${target === "cover" ? "Cover" : "Card"} image uploaded`);
    } catch {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const descJson = JSON.stringify({
      short: shortDesc,
      long: longDesc,
      blurb: blurb,
      card: cardUrl ?? slot?._default?.card ?? slot?.card ?? "",
      stats: stats,
      url: url || "/ecosystem/infrastructure",
    });

    const fixedIndex = slot?._default
      ? FIXED_SLOTS.findIndex((s) => s.name === slot._default.name)
      : -1;

    const payload = {
      heading: name,
      subheading: tagline,
      description: descJson,
      image_url: imageUrl,
      display_order: isNew
        ? FIXED_SLOTS.length + (slot?._customIndex ?? 0)
        : fixedIndex >= 0
          ? fixedIndex
          : slot?.display_order ?? FIXED_SLOTS.length,
    };

    try {
      if (slot?._isDb && slot?.id) {
        await updateItem.mutateAsync({ id: String(slot.id), formData: payload as any });
        toast.success(`${name} updated!`);
      } else {
        await createItem.mutateAsync(payload as any);
        toast.success(`${name} created!`);
      }
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err.response?.data?.detail || err.message || "Save failed");
    }
  };

  const coverPreview = imageUrl
    ? resolveBackendMediaUrl(imageUrl)
    : slot
      ? resolveLogoUrl(slot._default?.image ?? slot.image, !slot._isCustom)
      : "";

  const cardPreview = cardUrl
    ? resolveBackendMediaUrl(cardUrl)
    : slot
      ? resolveLogoUrl(slot._default?.card ?? slot.card, !slot._isCustom)
      : "";

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onOpenChange(false); }}>
      <DialogContent className="max-w-2xl rounded-3xl bg-white max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isNew ? "Add Incubator" : `Edit: ${slot?.name ?? ""}`}
          </DialogTitle>
        </DialogHeader>

        {!isNew && !slot?._isDb && (
          <p className="text-xs text-amber-700 bg-amber-50 rounded-xl px-3 py-2 border border-amber-200">
            This incubator uses default data. Upload a new image or change fields and click Save — it will be stored in the database.
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <ImageUploadField
              label="Cover Image"
              value={imageUrl}
              onChange={setImageUrl}
              onUpload={(fd) => uploadImage.mutateAsync(fd)}
              fallbackPreview={slot?._default?.image}
              shape="wide"
              placeholder="https://... or S3 bucket URL"
              helperText="Supports JPG, PNG or WebP files. You can choose a local file or paste an S3 bucket / image URL."
            />
            <ImageUploadField
              label="Card Image (carousel)"
              value={cardUrl}
              onChange={setCardUrl}
              onUpload={(fd) => uploadImage.mutateAsync(fd)}
              fallbackPreview={slot?._default?.card || slot?._default?.image}
              shape="wide"
              placeholder="https://... or S3 bucket URL"
              helperText="Supports JPG, PNG or WebP files. You can choose a local file or paste an S3 bucket / image URL."
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>Incubator Name *</Label>
              <Input required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <Label>Tagline *</Label>
              <Input required value={tagline} onChange={(e) => setTagline(e.target.value)} />
            </div>
          </div>

          <div>
            <Label>Short Description (Card)</Label>
            <Textarea required value={shortDesc} onChange={(e) => setShortDesc(e.target.value)} rows={2} />
          </div>

          <div>
            <Label>Long Description</Label>
            <Textarea required value={longDesc} onChange={(e) => setLongDesc(e.target.value)} rows={3} />
          </div>

          <div>
            <Label>Call to Action Blurb</Label>
            <Input required value={blurb} onChange={(e) => setBlurb(e.target.value)} />
          </div>

          <div>
            <Label>Visit Button Redirection Link (URL)</Label>
            <Input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="e.g. /ecosystem/infrastructure or https://ahub.in"
            />
            <p className="text-[11px] text-slate-500 mt-1">Destination link when users click the "Visit" button on this incubator card.</p>
          </div>

          <div className="pt-2 border-t mt-4">
            <Label className="mb-2 block">Statistics (3 Items)</Label>
            <div className="grid grid-cols-3 gap-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="space-y-2 p-3 bg-slate-50 rounded-xl border">
                  <div>
                    <Label className="text-xs text-slate-500">Value (e.g. 120+)</Label>
                    <Input
                      className="h-8 text-sm"
                      value={stats[i].value}
                      onChange={(e) => {
                        const newStats = [...stats];
                        newStats[i].value = e.target.value;
                        setStats(newStats);
                      }}
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-slate-500">Label (e.g. Startups)</Label>
                    <Input
                      className="h-8 text-sm"
                      value={stats[i].label}
                      onChange={(e) => {
                        const newStats = [...stats];
                        newStats[i].label = e.target.value;
                        setStats(newStats);
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t pt-4 mt-6">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button
              type="submit"
              disabled={isPending || isUploadingImage || isUploadingCard}
              className="bg-[#FF6B00] hover:bg-[#E05A00] text-white"
            >
              {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {isNew ? "Create Incubator" : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function IncubatorCard({
  item,
  onEdit,
  onDelete,
}: {
  item: any;
  onEdit: (item: any) => void;
  onDelete?: (item: any) => void;
}) {
  const isDb = item._isDb;
  const isCustom = item._isCustom;
  const imageSrc = isDb && item.image && !item.image.startsWith("/src/")
    ? resolveBackendMediaUrl(item.image)
    : resolveLogoUrl(item._default?.image ?? item.image, !isCustom);

  const badgeClass = isCustom
    ? "bg-violet-50 border-violet-200 text-violet-700"
    : isDb
      ? "bg-emerald-50 border-emerald-200 text-emerald-700"
      : "bg-amber-50 border-amber-200 text-amber-600";

  const badgeLabel = isCustom ? "Custom" : isDb ? "Saved" : "Default";

  return (
    <div className="group relative overflow-hidden rounded-2xl border-2 bg-white transition-all duration-200 hover:shadow-lg hover:border-[#F59E42]/50 border-slate-100 shadow-sm flex flex-col">
      <div className={`absolute top-2.5 right-2.5 z-10 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${badgeClass}`}>
        {badgeLabel}
      </div>

      <div className="h-32 w-full overflow-hidden bg-slate-100">
        {imageSrc ? (
          <img src={imageSrc} alt={item.name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-300">
            <Upload className="h-6 w-6" />
          </div>
        )}
      </div>

      <div className="px-5 pt-4 pb-2 flex-1">
        <h3 className="font-bold text-slate-900 text-lg leading-tight">{item.name || "New Incubator"}</h3>
        <p className="text-xs font-semibold text-[#FF7A00] mt-1">{item.tagline || "Add a tagline"}</p>
        <p className="text-[12px] text-slate-600 leading-relaxed mt-2 line-clamp-2">{item.short || "No description yet."}</p>
      </div>

      <div className="px-5 pb-4 pt-2 flex items-center gap-2">
        <Button
          variant="outline"
          className="flex-1 h-8 rounded-lg border-orange-200 text-[#F97316] hover:bg-orange-50 text-xs font-semibold"
          onClick={() => onEdit(item)}
        >
          <Edit2 size={12} className="mr-2" /> Edit
        </Button>
        {isCustom && onDelete && (
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 rounded-lg border-red-200 text-red-500 hover:bg-red-50"
            onClick={() => onDelete(item)}
          >
            <Trash2 size={12} />
          </Button>
        )}
      </div>
    </div>
  );
}

export function IncubatorsTab() {
  const { data: incubators, isLoading } = useIncubators();
  const deleteIncubator = useDeleteIncubator();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<any | null>(null);

  const dbItems: any[] = incubators ?? [];
  const mergedSlots = getMergedSlots(dbItems);
  const customCount = mergedSlots.filter((s) => s._isCustom).length;

  const handleAddNew = () => {
    setEditingSlot({
      _isNew: true,
      _isDb: false,
      _isCustom: true,
      _customIndex: customCount,
      name: "",
      tagline: "",
      short: "",
      long: "",
      blurb: "",
      url: "/ecosystem/infrastructure",
      image: "",
      card: "",
      stats: EMPTY_STATS,
    });
    setDialogOpen(true);
  };

  const handleDelete = async (item: any) => {
    if (!item.id || !confirm(`Delete "${item.name}"? This cannot be undone.`)) return;
    try {
      await deleteIncubator.mutateAsync(String(item.id));
      toast.success("Incubator deleted");
    } catch (err: any) {
      toast.error(err.response?.data?.detail || err.message || "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-slate-100 shadow-sm rounded-3xl overflow-hidden bg-white">
        <CardHeader className="border-b border-slate-50 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg font-extrabold text-slate-900">Incubators Showcase</CardTitle>
            <CardDescription className="text-slate-400">
              Manage incubator cards shown on the home page. Edit the 4 default incubators or add new ones.
              <br />
              <span className="text-emerald-600 font-semibold">Green "Saved"</span> = customized in DB. &nbsp;
              <span className="text-violet-600 font-semibold">Purple "Custom"</span> = added manually. &nbsp;
              <span className="text-amber-600 font-semibold">Amber "Default"</span> = using original data.
            </CardDescription>
          </div>
          <Button
            size="sm"
            className="bg-[#FF6B00] hover:bg-[#E05A00] text-white shrink-0"
            onClick={handleAddNew}
          >
            <Plus size={14} className="mr-1" /> Add Incubator
          </Button>
        </CardHeader>

        <CardContent className="p-6">
          {isLoading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-2">
              {mergedSlots.map((slot) => (
                <IncubatorCard
                  key={slot._isCustom ? `custom-${(slot as any).id}` : slot._default?.name ?? slot.name}
                  item={slot}
                  onEdit={(item) => { setEditingSlot(item); setDialogOpen(true); }}
                  onDelete={handleDelete}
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
