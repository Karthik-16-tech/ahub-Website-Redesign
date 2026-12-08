import { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, Loader2, Upload, ImageIcon, ExternalLink, Calendar, MapPin, Instagram, Star, Sparkles, Image as ImageIconLucide } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import {
  useStartupEvents,
  useCreateStartupEvent,
  useUpdateStartupEvent,
  useDeleteStartupEvent,
  useUploadStartupEventImage,
  useStartupEventsCollage,
  useUpdateStartupEventsCollage,
} from "@/hooks/useCMS";
import { resolveBackendMediaUrl } from "@/lib/media";
import { ImageUploadField } from "@/components/admin/common/ImageUploadField";


type StartupEvent = {
  id: number;
  title: string;
  image_url: string | null;
  image_url_1?: string | null;
  image_url_2?: string | null;
  image_url_3?: string | null;
  images?: string[] | string | null;
  month: string;
  day: string;
  year: string;
  event_type: string;
  category: string;
  location: string;
  time: string;
  description: string;
  detailed_description: string | null;
  status: string;
  instagram_link: string | null;
  featured: boolean;
  registration_link: string | null;
  panel_details: string | null;
  display_order: number;
};


const CATEGORIES = ["all", "workshops", "webinars", "hackathons", "networking", "pitch sessions", "demo days"];
const STATUSES = ["Upcoming", "Live", "Completed"];

const DEFAULT_HERO_COLLAGE = {
  main: "https://dtfhihp4ovn79.cloudfront.net/startup_events/startup-saturdays-sep-2025.jpg",
  card1: "https://dtfhihp4ovn79.cloudfront.net/startup_events/agriculture-entrepreneurship.webp",
  card2: "https://dtfhihp4ovn79.cloudfront.net/startup_events/IMG_3899.jpg",
  card3: "https://dtfhihp4ovn79.cloudfront.net/startup_events/startup-saturdays-nov-2024-1.jpg",
};

const DEFAULT_EVENT_GALLERIES: Record<string, string[]> = {
  agri: [
    "https://dtfhihp4ovn79.cloudfront.net/startup_events/agriculture-entrepreneurship-1.webp",
    "https://dtfhihp4ovn79.cloudfront.net/startup_events/agriculture-entrepreneurship-2.webp",
    "https://dtfhihp4ovn79.cloudfront.net/startup_events/agriculture-entrepreneurship.webp",
  ],
  teck: [
    "https://dtfhihp4ovn79.cloudfront.net/startup_events/andhra-teck-league-2023-1.webp",
    "https://dtfhihp4ovn79.cloudfront.net/startup_events/andhra-teck-league-2023-2.webp",
    "https://dtfhihp4ovn79.cloudfront.net/startup_events/andhra-teck-league-2023.webp",
  ],
  hackap: [
    "https://dtfhihp4ovn79.cloudfront.net/startup_events/hackap-arts-culture-1.jpg",
    "https://dtfhihp4ovn79.cloudfront.net/startup_events/hackap-arts-culture-2.jpg",
    "https://dtfhihp4ovn79.cloudfront.net/startup_events/hackap-arts-culture.jpg",
  ],
  ignite: [
    "https://dtfhihp4ovn79.cloudfront.net/startup_events/ignite-program-2026-1.jpg",
    "https://dtfhihp4ovn79.cloudfront.net/startup_events/ignite-program-2026-2.jpg",
    "https://dtfhihp4ovn79.cloudfront.net/startup_events/ignite-program-2026-3.jpg",
  ],
  energy: [
    "https://dtfhihp4ovn79.cloudfront.net/startup_events/startup-saturdays-nov-2024-1.jpg",
    "https://dtfhihp4ovn79.cloudfront.net/startup_events/startup-saturdays-nov-2024-2.jpg",
    "https://dtfhihp4ovn79.cloudfront.net/startup_events/startup-saturdays-nov-2024.jpg",
  ],
  saturdays: [
    "https://dtfhihp4ovn79.cloudfront.net/startup_events/startup-saturdays-nov-2024-1.jpg",
    "https://dtfhihp4ovn79.cloudfront.net/startup_events/startup-saturdays-nov-2024-2.jpg",
    "https://dtfhihp4ovn79.cloudfront.net/startup_events/startup-saturdays-nov-2024.jpg",
  ],
};

function getFallbackGallery(title: string = ""): string[] {
  const t = title.toLowerCase();
  for (const [key, list] of Object.entries(DEFAULT_EVENT_GALLERIES)) {
    if (t.includes(key)) return list;
  }
  return [];
}


/* ── 1. BOX ONE: Hero Section Collage Images ── */
function HeroCollageCard() {
  const { data: collage, isLoading } = useStartupEventsCollage();
  const updateCollage = useUpdateStartupEventsCollage();
  const uploadImage = useUploadStartupEventImage();

  const [images, setImages] = useState<{ main: string; card1: string; card2: string; card3: string }>(DEFAULT_HERO_COLLAGE);

  useEffect(() => {
    if (collage) {
      setImages({
        main: collage.main || DEFAULT_HERO_COLLAGE.main,
        card1: collage.card1 || DEFAULT_HERO_COLLAGE.card1,
        card2: collage.card2 || DEFAULT_HERO_COLLAGE.card2,
        card3: collage.card3 || DEFAULT_HERO_COLLAGE.card3,
      });
    }
  }, [collage]);

  const slots = [
    { key: "main" as const, label: "Main Large Banner" },
    { key: "card1" as const, label: "Collage Card 1 (Top)" },
    { key: "card2" as const, label: "Collage Card 2 (Middle)" },
    { key: "card3" as const, label: "Collage Card 3 (Bottom)" },
  ];

  return (
    <Card className="border-slate-200 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-md font-bold text-slate-900">
          <Sparkles className="h-4 w-4 text-amber-500" /> Hero Section Collage Images
        </CardTitle>
        <CardDescription className="text-xs text-slate-500">
          Box 1 — Manage the 4 prominent photos displayed in the hero section banner at the top of the Startup Events page.
          Images default to official S3 bucket links and can be customized with new file uploads or S3 links anytime.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-6">
            <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {slots.map((s) => {
              const url = images[s.key] || DEFAULT_HERO_COLLAGE[s.key];
              return (
                <ImageUploadField
                  key={s.key}
                  label={s.label}
                  value={url}
                  fallbackPreview={DEFAULT_HERO_COLLAGE[s.key]}
                  onChange={async (newUrl) => {
                    const updated = { ...images, [s.key]: newUrl };
                    setImages(updated);
                    await updateCollage.mutateAsync(updated);
                    toast.success(`Updated ${s.label}`);
                  }}
                  onUpload={async (fd) => {
                    const res = await uploadImage.mutateAsync({ entityType: "events", formData: fd });
                    return res;
                  }}
                  shape="wide"
                  placeholder="https://... or S3 bucket URL"
                  helperText="Upload image file or enter S3 / CloudFront link."
                />
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ── Event Card Row Component ── */
function EventRow({
  event,
  onEdit,
  onDelete,
}: {
  event: StartupEvent;
  onEdit: (e: StartupEvent) => void;
  onDelete: (id: number) => void;
}) {
  return (
    <div className={`group flex items-center gap-4 rounded-xl border p-3 transition-shadow hover:shadow-sm ${
      event.featured ? "border-amber-200 bg-amber-50/20" : "border-slate-100 bg-white"
    }`}>
      <div className="flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-slate-50 relative">
        {event.image_url ? (
          <img src={resolveBackendMediaUrl(event.image_url)} alt={event.title} className="h-full w-full object-cover" />
        ) : (
          <ImageIcon className="h-5 w-5 text-slate-300" />
        )}
        {event.featured && (
          <span className="absolute top-1 left-1 rounded-full bg-amber-500 p-0.5 text-white shadow-xs">
            <Star className="h-3 w-3 fill-white" />
          </span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          {event.featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
              <Star className="h-2.5 w-2.5 fill-amber-500 text-amber-500" /> Featured
            </span>
          )}
          <p className="truncate text-sm font-semibold text-slate-900">{event.title}</p>
          <span className={`inline-flex shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
            event.status === "Completed" ? "bg-emerald-50 text-emerald-600" :
            event.status === "Live" ? "bg-red-50 text-red-600" :
            "bg-amber-50 text-amber-600"
          }`}>
            {event.status}
          </span>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1"><Calendar size={10} /> {event.month} {event.day}, {event.year}</span>
          <span className="inline-flex items-center gap-1"><MapPin size={10} /> {event.location}</span>
          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">{event.event_type}</span>
          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">{event.category}</span>
        </div>
        {event.instagram_link && (
          <a href={event.instagram_link} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-[11px] text-pink-500 hover:text-pink-600">
            <Instagram size={10} /> Instagram
            <ExternalLink size={8} />
          </a>
        )}
      </div>
      <div className="flex shrink-0 gap-1 opacity-0 transition-opacity group-hover:opacity-100">
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onEdit(event)}>
          <Edit2 className="h-3.5 w-3.5 text-slate-500" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onDelete(event.id)}>
          <Trash2 className="h-3.5 w-3.5 text-red-400" />
        </Button>
      </div>
    </div>
  );
}

/* ── 2. BOX TWO: Featured Events Card ── */
function FeaturedEventsCard({
  events,
  isLoading,
  onAddFeatured,
  onEdit,
  onDelete,
}: {
  events: StartupEvent[];
  isLoading: boolean;
  onAddFeatured: () => void;
  onEdit: (e: StartupEvent) => void;
  onDelete: (id: number) => void;
}) {
  const featuredEvents = events.filter((e) => e.featured);

  return (
    <Card className="border-amber-200 bg-amber-50/10 shadow-sm">
      <CardHeader className="flex flex-row items-start justify-between gap-4 pb-3">
        <div>
          <CardTitle className="flex items-center gap-2 text-md font-bold text-amber-900">
            <Star className="h-4 w-4 fill-amber-500 text-amber-500" /> Featured Events
          </CardTitle>
          <CardDescription className="text-xs text-amber-800/80">
            Box 2 — Events highlighted in the main Featured Events banner & carousel on the frontend website.
          </CardDescription>
        </div>
        <Button
          size="sm"
          variant="outline"
          className="shrink-0 border-amber-300 bg-white text-amber-900 hover:bg-amber-50"
          onClick={onAddFeatured}
        >
          <Plus className="mr-1.5 h-3.5 w-3.5" /> Add Featured Event
        </Button>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-amber-500" />
          </div>
        ) : featuredEvents.length === 0 ? (
          <div className="rounded-xl border border-dashed border-amber-200 py-8 text-center text-xs text-amber-700">
            No featured events selected. Click "Add Featured Event" to create or feature an event.
          </div>
        ) : (
          <div className="space-y-2">
            {featuredEvents.map((event) => (
              <EventRow
                key={event.id}
                event={event}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ── 3. BOX THREE: Regular Startup Events Card ── */
function RegularEventsCard({
  events,
  isLoading,
  onAddEvent,
  onEdit,
  onDelete,
}: {
  events: StartupEvent[];
  isLoading: boolean;
  onAddEvent: () => void;
  onEdit: (e: StartupEvent) => void;
  onDelete: (id: number) => void;
}) {
  const [search, setSearch] = useState("");

  const regularEvents = events.filter((e) => !e.featured);

  const filteredEvents = regularEvents.filter(
    (e) =>
      !search ||
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.event_type.toLowerCase().includes(search.toLowerCase()) ||
      e.category.toLowerCase().includes(search.toLowerCase()) ||
      e.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Card className="border-slate-200 shadow-sm">
      <CardHeader className="flex flex-row items-start justify-between gap-4 pb-4">
        <div>
          <CardTitle className="text-md font-bold text-slate-900">Startup Events</CardTitle>
          <CardDescription className="text-xs text-slate-500">
            Box 3 — All regular startup events (workshops, hackathons, seminars, etc.).
          </CardDescription>
        </div>
        <Button
          size="sm"
          className="shrink-0"
          onClick={onAddEvent}
        >
          <Plus className="mr-1.5 h-4 w-4" /> Add Event
        </Button>
      </CardHeader>

      <CardContent className="space-y-4">
        <Input
          placeholder="Search startup events…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-400">
            No events found. Add one to get started.
          </div>
        ) : (
          <div className="space-y-2">
            {filteredEvents.map((event) => (
              <EventRow
                key={event.id}
                event={event}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ── Event Form Dialog ── */
function EventFormDialog({
  open,
  onOpenChange,
  editingEvent,
  defaultFeatured = false,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  editingEvent: StartupEvent | null;
  defaultFeatured?: boolean;
}) {
  const createEvent = useCreateStartupEvent();
  const updateEvent = useUpdateStartupEvent();
  const uploadImage = useUploadStartupEventImage();
  const isPending = createEvent.isPending || updateEvent.isPending;

  const [title, setTitle] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageUrl1, setImageUrl1] = useState<string | null>(null);
  const [imageUrl2, setImageUrl2] = useState<string | null>(null);
  const [imageUrl3, setImageUrl3] = useState<string | null>(null);
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [year, setYear] = useState("");
  const [eventType, setEventType] = useState("");
  const [category, setCategory] = useState("all");
  const [location, setLocation] = useState("");
  const [time, setTime] = useState("");
  const [description, setDescription] = useState("");
  const [detailedDescription, setDetailedDescription] = useState("");
  const [status, setStatus] = useState("Upcoming");
  const [instagramLink, setInstagramLink] = useState("");
  const [featured, setFeatured] = useState(false);
  const [registrationLink, setRegistrationLink] = useState("");
  const [panelDetails, setPanelDetails] = useState("");

  const resetForm = (event: StartupEvent | null) => {
    if (event) {
      setTitle(event.title || "");
      setImageUrl(event.image_url || null);
      
      let parsedImages: string[] = [];
      if (Array.isArray(event.images)) {
        parsedImages = event.images;
      } else if (typeof event.images === "string") {
        try { parsedImages = JSON.parse(event.images); } catch {}
      }

      const titleLower = (event.title || "").toLowerCase();
      let fallbackList = getFallbackGallery(titleLower);
      if (fallbackList.length === 0 && event.image_url) {
        fallbackList = [event.image_url, event.image_url, event.image_url];
      }

      setImageUrl1(event.image_url_1 || parsedImages[0] || fallbackList[0] || null);
      setImageUrl2(event.image_url_2 || parsedImages[1] || fallbackList[1] || null);
      setImageUrl3(event.image_url_3 || parsedImages[2] || fallbackList[2] || null);
      
      setMonth(event.month || "");
      setDay(event.day || "");
      setYear(event.year || "");
      setEventType(event.event_type || "");
      setCategory(event.category || "all");
      setLocation(event.location || "");
      setTime(event.time || "");
      setDescription(event.description || "");
      setDetailedDescription(event.detailed_description || "");
      setStatus(event.status || "Upcoming");
      setInstagramLink(event.instagram_link || "");
      setFeatured(!!event.featured);
      setRegistrationLink(event.registration_link || "");
      setPanelDetails(event.panel_details || "");
    } else {
      setTitle(""); setImageUrl(null); setImageUrl1(null); setImageUrl2(null); setImageUrl3(null);
      setMonth(""); setDay(""); setYear("");
      setEventType(""); setCategory("all"); setLocation(""); setTime("");
      setDescription(""); setDetailedDescription(""); setStatus("Upcoming");
      setInstagramLink(""); setFeatured(defaultFeatured); setRegistrationLink(""); setPanelDetails("");
    }
  };

  useEffect(() => { resetForm(editingEvent); }, [editingEvent, defaultFeatured]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const secondaryImages = [imageUrl1, imageUrl2, imageUrl3].filter(Boolean);
    const data = {
      title, image_url: imageUrl,
      image_url_1: imageUrl1 || null,
      image_url_2: imageUrl2 || null,
      image_url_3: imageUrl3 || null,
      images: secondaryImages.length > 0 ? secondaryImages : null,
      month, day, year,
      event_type: eventType, category, location, time,
      description, detailed_description: detailedDescription || null,
      status, instagram_link: instagramLink || null,
      featured, registration_link: registrationLink || null,
      panel_details: panelDetails || null,
      display_order: editingEvent?.display_order ?? 0,
    };

    try {
      if (editingEvent) {
        await updateEvent.mutateAsync({ id: editingEvent.id, eventData: data });
        toast.success("Event updated!");
      } else {
        await createEvent.mutateAsync(data);
        toast.success("Event created!");
      }
      onOpenChange(false);
    } catch {
      toast.error("Failed to save event");
    }
  };


  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{editingEvent ? "Edit Event" : "Add Event"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {/* Featured Toggle */}
          <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/40 p-3">
            <div className="space-y-0.5">
              <Label className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" /> Featured Event
              </Label>
              <p className="text-[11px] text-amber-700">Display this event in Box 2 and the Featured Events carousel banner.</p>
            </div>
            <Switch checked={featured} onCheckedChange={setFeatured} />
          </div>

          {/* Image Preview & Upload */}
          <div className="space-y-4 rounded-xl border border-slate-100 bg-slate-50/50 p-3.5">
            <ImageUploadField
              label="Primary Card Cover Image"
              value={imageUrl}
              onChange={setImageUrl}
              onUpload={async (fd) => {
                const res = await uploadImage.mutateAsync({ entityType: "events", formData: fd });
                return res;
              }}
              shape="wide"
              placeholder="https://... or S3 bucket URL"
              helperText="Main preview image shown on the event card listing."
            />

            <div className="border-t border-slate-200/70 pt-3">
              <p className="text-xs font-bold text-slate-800 mb-2">Event Side Gallery (3 Images for Popup / Detail View)</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <ImageUploadField
                  label="Image 1 (Left / Primary)"
                  value={imageUrl1}
                  fallbackPreview={getFallbackGallery(title)[0] || imageUrl || undefined}
                  onChange={setImageUrl1}
                  onUpload={async (fd) => {
                    const res = await uploadImage.mutateAsync({ entityType: "events", formData: fd });
                    return res;
                  }}
                  shape="wide"
                  placeholder="https://dtfhihp4ovn79.cloudfront.net/... or S3 URL"
                  helperText="Large left image"
                />
                <ImageUploadField
                  label="Image 2 (Right Top)"
                  value={imageUrl2}
                  fallbackPreview={getFallbackGallery(title)[1] || imageUrl || undefined}
                  onChange={setImageUrl2}
                  onUpload={async (fd) => {
                    const res = await uploadImage.mutateAsync({ entityType: "events", formData: fd });
                    return res;
                  }}
                  shape="wide"
                  placeholder="https://dtfhihp4ovn79.cloudfront.net/... or S3 URL"
                  helperText="Upper right image"
                />
                <ImageUploadField
                  label="Image 3 (Right Bottom)"
                  value={imageUrl3}
                  fallbackPreview={getFallbackGallery(title)[2] || imageUrl || undefined}
                  onChange={setImageUrl3}
                  onUpload={async (fd) => {
                    const res = await uploadImage.mutateAsync({ entityType: "events", formData: fd });
                    return res;
                  }}
                  shape="wide"
                  placeholder="https://dtfhihp4ovn79.cloudfront.net/... or S3 URL"
                  helperText="Lower right image"
                />
              </div>
            </div>
          </div>

          {/* Title */}
          <div className="space-y-1.5">
            <Label>Title *</Label>
            <Input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Event title" />
          </div>

          {/* Date Row */}
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Month *</Label>
              <Input required value={month} onChange={(e) => setMonth(e.target.value)} placeholder="JAN" />
            </div>
            <div className="space-y-1.5">
              <Label>Day *</Label>
              <Input required value={day} onChange={(e) => setDay(e.target.value)} placeholder="15" />
            </div>
            <div className="space-y-1.5">
              <Label>Year</Label>
              <Input value={year} onChange={(e) => setYear(e.target.value)} placeholder="2024" />
            </div>
          </div>

          {/* Type & Category */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Event Type *</Label>
              <Input required value={eventType} onChange={(e) => setEventType(e.target.value)} placeholder="Workshop, Hackathon, Upcoming Event…" />
            </div>
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Location & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Location / Venue *</Label>
              <Input required value={location} onChange={(e) => setLocation(e.target.value)} placeholder="āhub, Vizag" />
            </div>
            <div className="space-y-1.5">
              <Label>Time *</Label>
              <Input required value={time} onChange={(e) => setTime(e.target.value)} placeholder="10:00 AM / All Day" />
            </div>
          </div>

          {/* Status */}
          <div className="space-y-1.5">
            <Label>Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {/* Panel / Sub-Title Details (Featured events) */}
          <div className="space-y-1.5">
            <Label>Sub-header / Panel Details (For Featured Banner)</Label>
            <Input value={panelDetails} onChange={(e) => setPanelDetails(e.target.value)} placeholder="e.g. Interactive sessions on startup growth strategies..." />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label>Short Description *</Label>
            <Textarea required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Brief description of the event" rows={2} />
          </div>

          {/* Detailed Description */}
          <div className="space-y-1.5">
            <Label>Detailed Description</Label>
            <Textarea value={detailedDescription} onChange={(e) => setDetailedDescription(e.target.value)} placeholder="Full event details, agenda, etc." rows={4} />
          </div>

          {/* External Links */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5"><Instagram size={14} className="text-pink-500" /> Instagram Link</Label>
              <Input value={instagramLink} onChange={(e) => setInstagramLink(e.target.value)} placeholder="https://www.instagram.com/p/..." />
            </div>
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5"><ExternalLink size={14} className="text-blue-500" /> Registration Link</Label>
              <Input value={registrationLink} onChange={(e) => setRegistrationLink(e.target.value)} placeholder="https://forms.gle/..." />
            </div>
          </div>

          <Button type="submit" disabled={isPending} className="w-full">
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {editingEvent ? "Update Event" : "Create Event"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* ── Main Startup Events Tab ── */
export function StartupEventsTab() {
  const { data: events, isLoading } = useStartupEvents();
  const deleteEvent = useDeleteStartupEvent();

  const eventList: StartupEvent[] = events ?? [];

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<StartupEvent | null>(null);
  const [defaultFeaturedFlag, setDefaultFeaturedFlag] = useState(false);

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this event?")) return;
    try {
      await deleteEvent.mutateAsync(id);
      toast.success("Event deleted");
    } catch {
      toast.error("Delete failed");
    }
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Box 1: Hero Section Collage Images */}
      <HeroCollageCard />

      {/* Box 2: Featured Events Card */}
      <FeaturedEventsCard
        events={eventList}
        isLoading={isLoading}
        onAddFeatured={() => {
          setEditingEvent(null);
          setDefaultFeaturedFlag(true);
          setIsDialogOpen(true);
        }}
        onEdit={(e) => {
          setEditingEvent(e);
          setIsDialogOpen(true);
        }}
        onDelete={handleDelete}
      />

      {/* Box 3: Regular Startup Events Card */}
      <RegularEventsCard
        events={eventList}
        isLoading={isLoading}
        onAddEvent={() => {
          setEditingEvent(null);
          setDefaultFeaturedFlag(false);
          setIsDialogOpen(true);
        }}
        onEdit={(e) => {
          setEditingEvent(e);
          setIsDialogOpen(true);
        }}
        onDelete={handleDelete}
      />

      <EventFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        editingEvent={editingEvent}
        defaultFeatured={defaultFeaturedFlag}
      />
    </div>
  );
}
