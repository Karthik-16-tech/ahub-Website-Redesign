import { useState } from "react";
import { Plus, Pencil, Trash2, Upload, Loader2, Download, Search, Eye, RefreshCw, Briefcase, Users } from "lucide-react";
import { toast } from "sonner";
import {
  useInternshipListings,
  useCreateInternshipListing,
  useUpdateInternshipListing,
  useDeleteInternshipListing,
  useUploadInternshipLogo,
  useJoinUsSubmissions,
  useDeleteJoinUsSubmission,
} from "@/hooks/useCMS";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ImageUploadField } from "@/components/admin/common/ImageUploadField";
import { resolveBackendMediaUrl } from "@/lib/media";


type InternshipListing = {
  id: string;
  companyName: string;
  role: string;
  logo: string;
  duration: string;
  location: string;
  domain: string;
  status: "Open" | "Applied" | "New";
  detailedInfo?: {
    date: string;
    description: string;
    responsibilities: string[];
    skills: string[];
    prerequisites: string[];
    process: string;
    benefits?: string[];
  };
};

const uid = () => Math.random().toString(36).slice(2, 10);

const emptyInternship: InternshipListing = {
  id: "",
  companyName: "",
  role: "",
  logo: "",
  duration: "8 Weeks",
  location: "Remote",
  domain: "Design",
  status: "New",
};

const DEFAULT_INTERNSHIPS: InternshipListing[] = [
  {
    id: "ib-ai",
    companyName: "InterviewBuddy",
    role: "UI/UX Designer Intern",
    logo: "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/interview+buddy.png",
    duration: "12 Weeks",
    location: "Remote",
    domain: "Design",
    status: "Applied",
    detailedInfo: {
      date: "February 20, 2025",
      description: "Design is where a product’s life-cycle begins and as such determines the success of the product to a measurable degree, making the role of a UI/UX Designer indispensable. One’s responsibilities would involve working with multiple teams to learn & understand user requirements to design interfaces and experiences that resonate perfectly with consumers expectations.",
      responsibilities: [
        "Understand the product requirements.",
        "Conduct user research & create detailed, comprehensive and well-structured documentation as required.",
        "Adhere to style standards on fonts, colours and images.",
        "Gather & evaluate user requirements in collaboration with product managers & engineers.",
        "Illustrate design ideas using storyboards, process flows & sitemaps.",
        "Design graphic user interface elements, like menus, tabs & widgets.",
        "Build page navigation buttons and search fields.",
        "Develop UI mockups and prototypes that clearly illustrate how sites function and look like.",
        "Prepare & present rough drafts to internal teams & key stakeholders.",
        "Identify & troubleshoot UX problems (e.g. responsiveness).",
        "Conduct layout adjustments based on user feedback."
      ],
      skills: [
        "Knowledge of wireframe tools (e.g. Wireframe.cc and InVision).",
        "Up-to-date knowledge of design software like Adobe Illustrator and Photoshop.",
        "Team spirit: strong communication skills to collaborate with various stakeholders.",
        "Good time-management skills.",
        "Basic knowledge on HTML/CSS.",
        "BSc in Design, Computer Science or relevant field."
      ],
      prerequisites: [
        "Excellent Communication - Verbal and Written.",
        "Good knowledge about Google Sheets and Google Drive.",
        "Ability to understand the elements of a product and comprehend the logic behind actions & flows.",
        "Ability to quickly learn new concepts & approaches as required."
      ],
      process: "Interested candidates should submit their resume to interviewbuddy.net or visit our website interviewbuddy.net"
    }
  },
  {
    id: "rhodium-ops",
    companyName: "Rhodium Tech",
    role: "Designated Operations Person",
    logo: "/src/assets/testimonals/rhodium tech.jpg",
    duration: "Full Time",
    location: "On-site",
    domain: "Operations",
    status: "Open",
    detailedInfo: {
      date: "February 20, 2025",
      description: "Rhodium Tech is recruiting a Designated Operations Person to oversee industrial spare query handling, port operations, and office functions in addition to monitoring fieldwork. The job provides first-hand experience in logistics, procurement, and operations management. Good communication skills and a personal computer and vehicle are a must, and freshers are also encouraged to apply.",
      responsibilities: [
        "Enquiries of Industrial Spares/Items.",
        "Port Operations – Berthing Schedule and Vessel Status",
        "Representing Negotiations on behalf of the company.",
        "Bank Related Works.",
        "Office Paper Work includes Orders and Invoices.",
        "Supervising the field works."
      ],
      skills: [
        "Should be punctual",
        "Office timings are 0830-1830 hours",
        "Should be able to manage port operations and supervise other field works",
        "Good Communication Skills",
        "Should have personal computer and vehicle"
      ],
      prerequisites: [
        "Undergraduate (PASS/FAIL) with minimum English speaking skills."
      ],
      benefits: [
        "Hands-on experience in logistics and operational management.",
        "Exposure to port operations, procurement, and field supervision.",
        "Opportunity to develop negotiation and communication skills.",
        "Certification of experience upon completion.",
        "Potential for future growth based on performance."
      ],
      process: "Interested candidates should submit their resume to rhodium.tech6@gmail.com. Or can contact Ph: +91-7731878897"
    }
  },
  {
    id: "g2v-eng",
    companyName: "G2V Solar",
    role: "Engineering CAD Intern",
    logo: "/src/assets/testimonals/g2v_solar_solutions_pvt_ltd_logo.jpg",
    duration: "Full Time",
    location: "On-site",
    domain: "Engineering",
    status: "Open",
    detailedInfo: {
      date: "February 20, 2025",
      description: "G2V Solar is seeking a motivated Engineering CAD Intern to assist our design and engineering team in creating detailed solar PV system layouts and technical drawings. This role offers hands-on experience with industry-standard CAD tools and an opportunity to work on real-world renewable energy projects.",
      responsibilities: [
        "CAD Drawing & Drafting: Assist in preparing 2D and 3D CAD models for solar PV systems; Create detailed engineering drawings for mounting structures, electrical layouts, and site plans; Ensure compliance with company guidelines and project specifications.",
        "Design Support & Optimization: Collaborate with the design team to develop solar PV layouts based on site survey data; Perform basic shading analysis and evaluate solar panel placements for optimal efficiency; Assist in modifying designs based on feedback from engineers and project managers.",
        "Documentation & Compliance: Maintain updated records of drawings and design iterations; Assist in preparing documentation for project approvals and regulatory compliance.",
        "Software Utilization: Work with software tools such as AutoCAD, SketchUp, SolidWorks, and PVsyst (training will be provided if necessary); Support engineers in preparing simulations and reports for solar system performance analysis.",
        "Interdepartmental Coordination: Communicate with the procurement, project management, and installation teams to ensure design feasibility; Participate in meetings and contribute to discussions regarding system design improvements.",
        "Site Visits & Field Work (If required): Assist in on-site data collection, including measurements and feasibility assessments; Support the installation team in verifying design implementation on-site."
      ],
      skills: [
        "Proficiency in AutoCAD (mandatory).",
        "Proficiency in MS Excel.",
        "Familiarity with SketchUp, SolidWorks, PVsyst, or other relevant design software is a plus.",
        "Basic understanding of electrical and structural aspects of solar PV systems.",
        "Analytical & Problem-Solving Skills: Ability to analyze design problems and suggest improvements.",
        "Communication: Strong verbal and written communication skills.",
        "Attention to Detail: Accuracy in drafting and documentation.",
        "Team Player: Ability to work collaboratively in a fast-paced environment."
      ],
      prerequisites: [
        "Pursuing or recently completed a Diploma/Degree in Mechanical, Civil, Electrical, or Renewable Energy Engineering."
      ],
      benefits: [
        "Hands-on experience in the growing renewable energy industry.",
        "Exposure to real-world solar projects and technical design processes.",
        "Mentorship from experienced engineers.",
        "Certificate of internship completion.",
        "Potential for future employment based on performance."
      ],
      process: "Interested candidates should submit their resume to inc@g2vsolar.com with the subject line “Application for Engineering CAD Intern.”"
    }
  },
  {
    id: "pb-da",
    companyName: "Pick A Book",
    role: "Data Analyst Intern",
    logo: "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/pick+a+book.png",
    duration: "8 Weeks",
    location: "Remote",
    domain: "Data Science",
    status: "Open",
  },
  {
    id: "ta-ml",
    companyName: "Tierra Automations",
    role: "ML Ops Intern",
    logo: "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/antar+iot.png",
    duration: "12 Weeks",
    location: "Hybrid",
    domain: "AI/ML",
    status: "Open",
  },
  {
    id: "sw-pd",
    companyName: "Swaya",
    role: "Product Design Intern",
    logo: "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/sweya.png",
    duration: "8 Weeks",
    location: "Remote",
    domain: "Product Design",
    status: "New",
  },
];

function resolveAdminLogo(path: string | null | undefined): string {
  if (!path) return "";
  return resolveBackendMediaUrl(path);
}

export function InternshipRegistrationTab() {
  const [activeBox, setActiveBox] = useState<"listings" | "registrations">("listings");

  return (
    <div className="space-y-6">
      {/* Two Box Selector */}
      <div className="grid gap-4 sm:grid-cols-2">
        <button
          onClick={() => setActiveBox("listings")}
          className={`group rounded-xl border-2 p-6 text-left transition-all ${
            activeBox === "listings"
              ? "border-[#e75710] bg-orange-50 shadow-md"
              : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm"
          }`}
        >
          <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${
            activeBox === "listings" ? "bg-[#e75710] text-white" : "bg-orange-100 text-[#e75710]"
          }`}>
            <Briefcase size={24} />
          </div>
          <h3 className="mt-4 text-lg font-bold text-slate-900">Internship Listings</h3>
          <p className="mt-1 text-sm text-slate-500">Manage company cards, logos, roles, and internship details</p>
        </button>

        <button
          onClick={() => setActiveBox("registrations")}
          className={`group rounded-xl border-2 p-6 text-left transition-all ${
            activeBox === "registrations"
              ? "border-[#e75710] bg-orange-50 shadow-md"
              : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm"
          }`}
        >
          <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${
            activeBox === "registrations" ? "bg-[#e75710] text-white" : "bg-orange-100 text-[#e75710]"
          }`}>
            <Users size={24} />
          </div>
          <h3 className="mt-4 text-lg font-bold text-slate-900">Registrations</h3>
          <p className="mt-1 text-sm text-slate-500">View and manage student internship applications</p>
        </button>
      </div>

      {activeBox === "listings" ? <ListingsPanel /> : <RegistrationsPanel />}
    </div>
  );
}

/* ── Listings Panel ──────────────────────────────────────── */

function ListingsPanel() {
  const { data: listings, isLoading } = useInternshipListings();
  const createListing = useCreateInternshipListing();
  const updateListing = useUpdateInternshipListing();
  const deleteListing = useDeleteInternshipListing();
  const uploadLogo = useUploadInternshipLogo();

  const [editing, setEditing] = useState<InternshipListing | null>(null);
  const [showForm, setShowForm] = useState(false);

  const mergedListings: InternshipListing[] = [...(listings || [])];
  for (const def of DEFAULT_INTERNSHIPS) {
    const exists = (listings || []).some(
      (l: InternshipListing) => l.id === def.id || l.companyName.toLowerCase() === def.companyName.toLowerCase()
    );
    if (!exists) {
      mergedListings.push(def);
    }
  }

  const addListing = () => {
    setEditing({ ...emptyInternship, id: uid() });
    setShowForm(true);
  };

  const editListing = (item: InternshipListing) => {
    setEditing({ ...item });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this internship listing?")) return;
    try {
      await deleteListing.mutateAsync(id);
      toast.success("Internship deleted!");
    } catch (err: any) {
      toast.error(err.response?.data?.detail || err.message);
    }
  };

  const handleSave = async (formData: InternshipListing) => {
    try {
      const exists = (listings || []).some((l: InternshipListing) => l.id === formData.id);
      if (exists) {
        await updateListing.mutateAsync({ id: formData.id, listingData: formData });
        toast.success("Internship updated!");
      } else {
        await createListing.mutateAsync(formData);
        toast.success("Internship created!");
      }
      setShowForm(false);
      setEditing(null);
    } catch (err: any) {
      toast.error(err.response?.data?.detail || err.message);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="animate-spin text-slate-400" size={32} />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Internship Listings ({mergedListings.length})</CardTitle>
          <CardDescription>Manage internship opportunities shown on the website</CardDescription>
        </div>
        <Button onClick={addListing} className="bg-[#e75710] hover:bg-[#d04f0e]">
          <Plus size={15} className="mr-1.5" /> Add Internship
        </Button>
      </CardHeader>
      <CardContent>
        {mergedListings.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 py-16 text-sm text-slate-400">
            <Briefcase size={32} className="mb-2 opacity-40" />
            No internship listings yet. Click "Add Internship" to create one.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {mergedListings.map((item: InternshipListing) => (
              <div
                key={item.id}
                onClick={() => editListing(item)}
                className="group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md hover:border-[#e75710]/50 transition-all duration-300"
              >
                {/* Status Badge & Actions */}
                <div className="flex items-center justify-between">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                    item.status === "Open" ? "bg-green-100 text-green-700" :
                    item.status === "Applied" ? "bg-blue-100 text-blue-700" :
                    "bg-slate-100 text-slate-600"
                  }`}>
                    {item.status}
                  </span>
                  <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => editListing(item)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                      title="Edit Internship"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="rounded-lg p-1.5 text-red-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                      title="Delete Internship"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Center: Large Centered Logo Container */}
                <div className="mt-4 flex justify-center">
                  <div className="flex h-32 w-32 items-center justify-center rounded-[20px] bg-[#FFF8F2] border border-[#F5E6D3]/30 p-4 shadow-sm group-hover:scale-105 transition duration-300">
                    {item.logo ? (
                      <img
                        src={resolveAdminLogo(item.logo)}
                        alt={`${item.companyName} logo`}
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <Briefcase size={36} className="text-slate-300" />
                    )}
                  </div>
                </div>

                {/* Company Name & Role */}
                <div className="mt-6 text-center">
                  <p className="text-xs font-semibold text-[#6C5E5B] tracking-wide">{item.companyName}</p>
                  <h3 className="mt-1 text-base font-extrabold text-[#2D1B1B] leading-tight group-hover:text-[#e75710] transition-colors">
                    {item.role}
                  </h3>
                  <p className="mt-1 text-[10px] font-medium text-slate-400 uppercase tracking-wider">{item.domain}</p>
                </div>

                {/* Metadata */}
                <div className="mt-4 flex items-center justify-center gap-4 border-t border-slate-100 pt-4 text-xs font-medium text-[#6C5E5B]">
                  <div className="flex items-center gap-1">
                    <span>{item.duration}</span>
                  </div>
                  <div className="h-3 w-px bg-slate-200" />
                  <div className="flex items-center gap-1">
                    <span>{item.location}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      {showForm && editing && (
        <ListingForm
          listing={editing}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditing(null); }}
          isSubmitting={createListing.isPending || updateListing.isPending}
          uploadLogo={uploadLogo}
        />
      )}
    </Card>
  );
}

/* ── Listing Form Dialog ─────────────────────────────────── */

function ListingForm({
  listing,
  onSave,
  onClose,
  isSubmitting,
  uploadLogo,
}: {
  listing: InternshipListing;
  onSave: (item: InternshipListing) => void;
  onClose: () => void;
  isSubmitting: boolean;
  uploadLogo: any;
}) {
  const [form, setForm] = useState(listing);
  const [logoPreview, setLogoPreview] = useState(listing.logo);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    try {
      const data = await uploadLogo.mutateAsync(formData);
      const url = data.image_url || data.url;
      setForm((prev) => ({ ...prev, logo: url }));
      setLogoPreview(url);
      toast.success("Logo uploaded");
    } catch {
      toast.error("Upload failed");
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{listing.id && form.companyName ? "Edit" : "Add"} Internship</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Logo Upload */}
          <div>
            <ImageUploadField
              label="Company Logo"
              value={form.logo}
              onChange={(url) => {
                setForm((prev) => ({ ...prev, logo: url }));
                setLogoPreview(url);
              }}
              onUpload={async (fd) => {
                const data = await uploadLogo.mutateAsync(fd);
                return data;
              }}
              shape="square"
              placeholder="https://... or S3 bucket URL"
              helperText="Supports JPG, PNG or WebP files. You can choose a local file or paste an S3 bucket / image URL."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-700">Company Name *</label>
              <Input value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} className="mt-1" placeholder="InterviewBuddy" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-700">Role *</label>
              <Input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="mt-1" placeholder="UI/UX Designer Intern" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-700">Duration</label>
              <Input value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} className="mt-1" placeholder="8 Weeks" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-700">Location</label>
              <Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="mt-1" placeholder="Remote" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-700">Domain</label>
              <Input value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value })} className="mt-1" placeholder="Design" />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-700">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as any })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#e75710]/50"
            >
              <option value="Open">Open</option>
              <option value="Applied">Applied</option>
              <option value="New">New</option>
            </select>
          </div>

          {/* Detailed Info */}
          <div className="border-t border-slate-200 pt-4">
            <h4 className="text-sm font-bold text-slate-900 mb-3">Detailed Information (Optional)</h4>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-slate-700">Description</label>
                <textarea
                  rows={3}
                  value={form.detailedInfo?.description || ""}
                  onChange={(e) => setForm({
                    ...form,
                    detailedInfo: {
                      date: form.detailedInfo?.date || new Date().toLocaleDateString(),
                      description: e.target.value,
                      responsibilities: form.detailedInfo?.responsibilities || [],
                      skills: form.detailedInfo?.skills || [],
                      prerequisites: form.detailedInfo?.prerequisites || [],
                      process: form.detailedInfo?.process || "",
                      benefits: form.detailedInfo?.benefits || [],
                    }
                  })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#e75710]/50 resize-none"
                  placeholder="Describe the internship..."
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700">Responsibilities (one per line)</label>
                <textarea
                  rows={3}
                  value={(form.detailedInfo?.responsibilities || []).join("\n")}
                  onChange={(e) => setForm({
                    ...form,
                    detailedInfo: {
                      date: form.detailedInfo?.date || new Date().toLocaleDateString(),
                      description: form.detailedInfo?.description || "",
                      responsibilities: e.target.value.split("\n").filter(Boolean),
                      skills: form.detailedInfo?.skills || [],
                      prerequisites: form.detailedInfo?.prerequisites || [],
                      process: form.detailedInfo?.process || "",
                      benefits: form.detailedInfo?.benefits || [],
                    }
                  })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#e75710]/50 resize-none"
                  placeholder="Task 1&#10;Task 2"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700">Skills (one per line)</label>
                <textarea
                  rows={2}
                  value={(form.detailedInfo?.skills || []).join("\n")}
                  onChange={(e) => setForm({
                    ...form,
                    detailedInfo: {
                      date: form.detailedInfo?.date || new Date().toLocaleDateString(),
                      description: form.detailedInfo?.description || "",
                      responsibilities: form.detailedInfo?.responsibilities || [],
                      skills: e.target.value.split("\n").filter(Boolean),
                      prerequisites: form.detailedInfo?.prerequisites || [],
                      process: form.detailedInfo?.process || "",
                      benefits: form.detailedInfo?.benefits || [],
                    }
                  })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#e75710]/50 resize-none"
                  placeholder="React&#10;Python"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700">Prerequisites (one per line)</label>
                <textarea
                  rows={2}
                  value={(form.detailedInfo?.prerequisites || []).join("\n")}
                  onChange={(e) => setForm({
                    ...form,
                    detailedInfo: {
                      date: form.detailedInfo?.date || new Date().toLocaleDateString(),
                      description: form.detailedInfo?.description || "",
                      responsibilities: form.detailedInfo?.responsibilities || [],
                      skills: form.detailedInfo?.skills || [],
                      prerequisites: e.target.value.split("\n").filter(Boolean),
                      process: form.detailedInfo?.process || "",
                      benefits: form.detailedInfo?.benefits || [],
                    }
                  })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#e75710]/50 resize-none"
                  placeholder="Requirement 1&#10;Requirement 2"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700">Application Process</label>
                <textarea
                  rows={2}
                  value={form.detailedInfo?.process || ""}
                  onChange={(e) => setForm({
                    ...form,
                    detailedInfo: {
                      date: form.detailedInfo?.date || new Date().toLocaleDateString(),
                      description: form.detailedInfo?.description || "",
                      responsibilities: form.detailedInfo?.responsibilities || [],
                      skills: form.detailedInfo?.skills || [],
                      prerequisites: form.detailedInfo?.prerequisites || [],
                      process: e.target.value,
                      benefits: form.detailedInfo?.benefits || [],
                    }
                  })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#e75710]/50 resize-none"
                  placeholder="Submit resume to..."
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700">Benefits (one per line)</label>
                <textarea
                  rows={2}
                  value={(form.detailedInfo?.benefits || []).join("\n")}
                  onChange={(e) => setForm({
                    ...form,
                    detailedInfo: {
                      date: form.detailedInfo?.date || new Date().toLocaleDateString(),
                      description: form.detailedInfo?.description || "",
                      responsibilities: form.detailedInfo?.responsibilities || [],
                      skills: form.detailedInfo?.skills || [],
                      prerequisites: form.detailedInfo?.prerequisites || [],
                      process: form.detailedInfo?.process || "",
                      benefits: e.target.value.split("\n").filter(Boolean),
                    }
                  })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#e75710]/50 resize-none"
                  placeholder="Benefit 1&#10;Benefit 2"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6 border-t border-slate-100 pt-4">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button
            onClick={() => onSave(form)}
            disabled={!form.companyName || !form.role || isSubmitting}
            className="bg-[#e75710] hover:bg-[#d04f0e]"
          >
            {isSubmitting ? <Loader2 className="animate-spin mr-1.5" size={15} /> : null}
            {listing.id && form.companyName ? "Update" : "Add"} Listing
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* ── Registrations Panel ─────────────────────────────────── */

function RegistrationsPanel() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<any>(null);

  const { data, isLoading, refetch } = useJoinUsSubmissions("internship_registration", { search, status: statusFilter, page });
  const deleteSubmission = useDeleteJoinUsSubmission();

  const submissions = data?.submissions || [];
  const total = data?.total || 0;

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this submission?")) return;
    try {
      await deleteSubmission.mutateAsync(id);
      toast.success("Submission deleted");
    } catch {
      toast.error("Failed to delete");
    }
  };

  const exportCSV = () => {
    window.open(`http://localhost:8000/api/admin/join-us/submissions/export/csv?form_type=internship_registration`, "_blank");
  };

  const exportExcel = () => {
    window.open(`http://localhost:8000/api/admin/join-us/submissions/export/excel?form_type=internship_registration`, "_blank");
  };

  const formatDate = (d: string) => {
    try { return new Date(d).toLocaleString(); } catch { return d; }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Registration Submissions ({total})</CardTitle>
        <CardDescription>View and manage student internship applications</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search submissions..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-sm outline-none focus:border-[#e75710]/50"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none"
          >
            <option value="">All Status</option>
            <option value="new">New</option>
            <option value="read">Read</option>
            <option value="archived">Archived</option>
          </select>
          <button onClick={() => refetch()} className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">
            <RefreshCw size={14} /> Refresh
          </button>
          <div className="h-6 w-px bg-slate-200" />
          <button onClick={exportCSV} className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">
            <Download size={14} /> CSV
          </button>
          <button onClick={exportExcel} className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">
            <Download size={14} /> Excel
          </button>
        </div>

        {/* Table */}
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">#</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">Date</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">Name</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">Email</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">Domain</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">Status</th>
                  <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  <tr><td colSpan={7} className="px-4 py-12 text-center text-sm text-slate-400">Loading...</td></tr>
                ) : submissions.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-12 text-center text-sm text-slate-400">No submissions found</td></tr>
                ) : (
                  submissions.map((s: any, i: number) => (
                    <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-4 py-3 text-xs text-slate-400">{(page - 1) * 50 + i + 1}</td>
                      <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{formatDate(s.created_at)}</td>
                      <td className="px-4 py-3 text-sm font-medium text-slate-900">{s.data?.fullName || s.data?.name || "-"}</td>
                      <td className="px-4 py-3 text-xs text-slate-600">{s.data?.email || "-"}</td>
                      <td className="px-4 py-3 text-xs text-slate-600">{s.data?.domain || "-"}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          s.status === "new" ? "bg-blue-100 text-blue-700" :
                          s.status === "read" ? "bg-green-100 text-green-700" :
                          "bg-slate-100 text-slate-600"
                        }`}>
                          {s.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => setSelected(s)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
                            <Eye size={14} />
                          </button>
                          <button onClick={() => handleDelete(s.id)} className="rounded-lg p-1.5 text-red-300 hover:bg-red-50 hover:text-red-500">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Detail Modal */}
        {selected && (
          <Dialog open onOpenChange={() => setSelected(null)}>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Submission Details</DialogTitle>
              </DialogHeader>
              <div className="max-h-[60vh] overflow-y-auto space-y-3">
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="text-[10px] font-medium uppercase tracking-wider text-slate-500 mb-2">Metadata</div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div><span className="text-slate-500">ID:</span> {selected.id}</div>
                    <div><span className="text-slate-500">Status:</span> {selected.status}</div>
                    <div className="col-span-2"><span className="text-slate-500">Date:</span> {formatDate(selected.created_at)}</div>
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="text-[10px] font-medium uppercase tracking-wider text-slate-500 mb-2">Form Data</div>
                  <div className="space-y-2">
                    {Object.entries(selected.data || {}).filter(([k]) => !k.startsWith("_")).map(([key, val]) => (
                      <div key={key} className="flex gap-2 text-xs">
                        <span className="w-28 shrink-0 font-medium text-slate-600 capitalize">{key.replace(/_/g, " ")}:</span>
                        {typeof val === "string" && val.startsWith("data:image/") ? (
                          <img src={val} alt={key} className="h-20 w-20 rounded-lg border border-slate-200 object-cover" />
                        ) : (
                          <span className="text-slate-800 break-all">{String(val || "-")}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex justify-end">
                <Button variant="outline" onClick={() => setSelected(null)}>Close</Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </CardContent>
    </Card>
  );
}