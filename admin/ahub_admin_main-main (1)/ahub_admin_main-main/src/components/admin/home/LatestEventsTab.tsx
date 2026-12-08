import { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, Loader2, Calendar, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  useEvents,
  useCreateEvent,
  useUpdateEvent,
  useDeleteEvent,
  useUploadMedia,
} from "@/hooks/useCMS";
import { resolveBackendMediaUrl } from "@/lib/media";
import { ImageUploadField } from "@/components/admin/common/ImageUploadField";


// Default 7 events shown when the backend has no events yet
// These mirror the eventsCalendar.ts data from the frontend
const DEFAULT_EVENTS = [
  {
    _isDefault: true,
    id: "default-1",
    title: "Drone Race 2026",
    description: "FLY. LEARN. WIN. Get ready, Vizag! DRONE RACE 2026 is here to test your speed, skill, and strategy.",
    tag: "Competition",
    event_date: "2026-07-11T10:00:00Z",
    location: "Andhra University Grounds, Vizag",
    image_url: "src/assets/latest events/FLY. LEARN. WIN.Get ready, Vizag! DRONE RACE 2026 is here to test your speed, skill, and strate.jpg",
  },
  {
    _isDefault: true,
    id: "default-2",
    title: "IDEA BOUT 2026",
    description: "IDEA BOUT 2026 – Where Ideas Become Startups. Are you ready to transform your innovative concepts into reality?",
    tag: "Competition",
    event_date: "2026-06-24T10:00:00Z",
    location: "Incubation Council, North Campus – Andhra University",
    image_url: "src/assets/latest events/IDEA BOUT 2026- Where Ideas Become StartupsAre you ready to transform your innovative concepts .jpg",
  },
  {
    _isDefault: true,
    id: "default-3",
    title: "Been There, Done That",
    description: "Classroom session with experienced entrepreneurs sharing real startup lessons and global study insights.",
    tag: "Panel",
    event_date: "2026-05-31T16:00:00Z",
    location: "GMR Seminar Hall, AU Science & Technology Bhavan",
    image_url: "src/assets/latest events/You land, and just like that, you are a foreigner, signed up to live and study in a place that d.jpg",
  },
  {
    _isDefault: true,
    id: "default-4",
    title: "Natural Farming & Organic Products Exhibition",
    description: "Exhibition and sale of cow-based natural farming and organic natural products.",
    tag: "Exhibition",
    event_date: "2026-04-21T09:00:00Z",
    location: "Gajuwaka Exhibition Grounds, Vizag",
    image_url: "src/assets/latest events/ఇప్పుడు గాజువాకలోగో-ఆధారిత ప్రకృతి  వ్యవసాయం, మరియు సేంద్రీయ సహజ ఉత్పత్తులు ప్రదర్శన,  అమ్మకాల స.jpg",
  },
  {
    _isDefault: true,
    id: "default-5",
    title: "Pre-AI Summit",
    description: "Pre-AI Summit – Student Registration Open! Andhra University students, here is your chance to dive into AI innovation.",
    tag: "Flagship",
    event_date: "2026-02-07T09:30:00Z",
    location: "AU Convention Center, Beach Road, Visakhapatnam",
    image_url: "src/assets/latest events/Pre-AI Summit – Student Registration Open!Andhra University students, here is your chance to div.jpg",
  },
  {
    _isDefault: true,
    id: "default-6",
    title: "Find Your First Customers",
    description: "Want to learn how real startups get their first customers? Practical strategies for customer acquisition.",
    tag: "Workshop",
    event_date: "2025-12-10T15:00:00Z",
    location: "AHUB Incubation Center, Andhra University",
    image_url: "src/assets/latest events/🚀 Want to learn how real startups get their first customersMost people build something… and th.webp",
  },
  {
    _isDefault: true,
    id: "default-7",
    title: "Spark Nation Hackathon",
    description: "The poster of the Codium Spark Nation Hackathon program was unveiled by Andhra University Vice-Chancellor.",
    tag: "Hackathon",
    event_date: "2025-10-24T09:00:00Z",
    location: "Andhra University Campus, Visakhapatnam",
    image_url: "src/assets/latest events/The poster of the Codium Spark Nation Hackathon program was unveiled by Andhra University Vice-C.jpg",
  },
];

function EditDialog({
  open,
  onOpenChange,
  event,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  event: any | null;
}) {
  const createEvent = useCreateEvent();
  const updateEvent = useUpdateEvent();
  const uploadImage = useUploadMedia();
  const isPending = createEvent.isPending || updateEvent.isPending;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tag, setTag] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (!event) return;
    setTitle(event.title ?? "");
    setDescription(event.description ?? "");
    setTag(event.tag ?? "");
    setDate(event.event_date ? new Date(event.event_date).toISOString().slice(0, 16) : "");
    setLocation(event.location ?? "");
    setImageUrl(event.image_url ?? null);
  }, [event]);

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
    const payload = {
      title,
      description,
      tag: tag || null,
      event_date: date ? new Date(date).toISOString() : new Date().toISOString(),
      location: location || "AHUB Incubation Center, Andhra University",
      image_url: imageUrl,
    };

    try {
      if (event?.id && !event._isDefault) {
        await updateEvent.mutateAsync({ id: String(event.id), formData: payload as any });
        toast.success(`${title} updated!`);
      } else {
        await createEvent.mutateAsync(payload as any);
        toast.success(`${title} created!`);
      }
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err.response?.data?.detail || err.message || "Save failed");
    }
  };

  const isNew = !event?.id || event?._isDefault;

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onOpenChange(false); }}>
      <DialogContent className="max-w-xl rounded-3xl bg-white max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isNew ? "Create" : "Edit"} Event</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <ImageUploadField
              label="Event Cover Image"
              value={imageUrl}
              onChange={setImageUrl}
              onUpload={(fd) => uploadImage.mutateAsync(fd)}
              shape="wide"
              placeholder="https://... or S3 bucket URL"
              helperText="Supports JPG, PNG or WebP files. You can choose a local file or paste an S3 bucket / image URL."
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label>Title *</Label>
              <Input required value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <Label>Tag</Label>
              <Input value={tag} onChange={(e) => setTag(e.target.value)} placeholder="e.g. Workshop, Hackathon" />
            </div>
            <div>
              <Label>Event Date *</Label>
              <Input type="datetime-local" required value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>

          <div>
            <Label>Location *</Label>
            <Input required value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Andhra University, Vizag" />
          </div>

          <div>
            <Label>Description *</Label>
            <Textarea required value={description} onChange={(e) => setDescription(e.target.value)} rows={4} />
          </div>

          <div className="flex justify-end gap-2 border-t pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button
              type="submit"
              disabled={isPending || isUploading}
              className="bg-[#FF6B00] hover:bg-[#E05A00] text-white"
            >
              {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {isNew ? "Save to Database" : "Update Event"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function LatestEventsTab() {
  const { data: events, isLoading } = useEvents();
  const deleteEvent = useDeleteEvent();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<any | null>(null);

  // If API returns events, show those. Otherwise show default events as starting point.
  const apiItems: any[] = events ?? [];
  const items = apiItems.length > 0 ? apiItems : DEFAULT_EVENTS;
  const usingDefaults = apiItems.length === 0 && !isLoading;

  const handleDelete = async (item: any) => {
    if (item._isDefault) {
      toast.info("This is a default event. Click Edit to add it to the database first.");
      return;
    }
    if (!confirm(`Delete "${item.title}"?`)) return;
    try {
      await deleteEvent.mutateAsync(String(item.id));
      toast.success("Event deleted");
    } catch (err: any) {
      toast.error(err.message || "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-slate-100 shadow-sm rounded-3xl overflow-hidden bg-white">
        <CardHeader className="border-b border-slate-50 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg font-extrabold text-slate-900">Latest Events</CardTitle>
            <CardDescription className="text-slate-400">
              {usingDefaults
                ? "Showing default events — click Edit on any card to save it to the database."
                : "Manage the events carousel shown on the home page."}
            </CardDescription>
          </div>
          <Button
            size="sm"
            className="bg-[#FF6B00] hover:bg-[#E05A00] text-white"
            onClick={() => { setEditingEvent(null); setDialogOpen(true); }}
          >
            <Plus size={14} className="mr-1" /> Add Event
          </Button>
        </CardHeader>

        <CardContent className="p-6">
          {isLoading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
            </div>
          ) : (
            <>
              {usingDefaults && (
                <div className="mb-4 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-700">
                  <strong>Default events shown below.</strong> Click <strong>Edit</strong> on any card to save it to the database and make it fully editable.
                </div>
              )}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item: any, idx: number) => (
                  <div key={item.id ?? idx} className={`group relative overflow-hidden rounded-2xl border-2 bg-white transition-all duration-200 hover:shadow-lg border-slate-100 shadow-sm ${item._isDefault ? "border-dashed border-orange-200 hover:border-orange-300" : "hover:border-[#F59E42]/50"}`}>
                    {item._isDefault && (
                      <div className="absolute top-2 right-2 rounded-full bg-orange-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-orange-500">
                        Default
                      </div>
                    )}
                    {item.image_url ? (
                      <div className="h-32 w-full overflow-hidden bg-slate-100">
                        <img src={resolveBackendMediaUrl(item.image_url)} alt={item.title} className="h-full w-full object-cover" />
                      </div>
                    ) : (
                      <div className="h-32 w-full bg-gradient-to-br from-orange-50 to-amber-50 flex items-center justify-center">
                        <Calendar className="h-8 w-8 text-orange-200" />
                      </div>
                    )}
                    <div className="px-5 pt-4 pb-2">
                      {item.tag && (
                        <span className="text-[9px] font-bold uppercase tracking-widest text-[#FF7A00] bg-orange-50 px-2 py-0.5 rounded-full border border-orange-100">
                          {item.tag}
                        </span>
                      )}
                      <h3 className="font-bold text-slate-900 text-sm mt-2 leading-tight">{item.title}</h3>
                      <p className="text-[11px] text-slate-500 leading-relaxed mt-1 line-clamp-2">{item.description}</p>
                      {item.event_date && (
                        <p className="text-[10px] text-slate-400 mt-2">
                          {new Date(item.event_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                        </p>
                      )}
                      {item.location && (
                        <p className="text-[10px] text-slate-400 truncate">{item.location}</p>
                      )}
                    </div>
                    <div className="px-5 pb-4 flex items-center justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 rounded-lg border-orange-200 text-[#F97316] hover:bg-orange-50 text-[11px] font-semibold px-3"
                        onClick={() => { setEditingEvent(item); setDialogOpen(true); }}
                      >
                        <Edit2 size={11} className="mr-1" />
                        {item._isDefault ? "Edit & Save" : "Edit"}
                      </Button>
                      {!item._isDefault && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 rounded-lg border-red-200 text-red-500 hover:bg-red-50 text-[11px] font-semibold px-3"
                          onClick={() => handleDelete(item)}
                        >
                          <Trash2 size={11} />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <EditDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        event={editingEvent}
      />
    </div>
  );
}
