import React, { useState } from "react";
import { Upload, Loader2, Link2, X } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { resolveBackendMediaUrl } from "@/lib/media";
import { toast } from "sonner";

export interface ImageUploadFieldProps {
  label?: string;
  value: string | null | undefined;
  onChange: (url: string) => void;
  onUpload?: (formData: FormData) => Promise<{ image_url?: string; url?: string; file_url?: string } | any>;
  isUploading?: boolean;
  fallbackPreview?: string;
  placeholder?: string;
  shape?: "square" | "circle" | "rounded" | "wide";
  accept?: string;
  helperText?: string;
  className?: string;
}

export function ImageUploadField({
  label = "Image",
  value,
  onChange,
  onUpload,
  isUploading: externalIsUploading,
  fallbackPreview,
  placeholder = "https://... or S3 bucket URL",
  shape = "rounded",
  accept = "image/*",
  helperText,
  className = "",
}: ImageUploadFieldProps) {
  const [localBlobPreview, setLocalBlobPreview] = useState<string | null>(null);
  const [internalIsUploading, setInternalIsUploading] = useState(false);

  const isUploading = externalIsUploading || internalIsUploading;

  const displayPreview =
    localBlobPreview ||
    resolveBackendMediaUrl(value) ||
    resolveBackendMediaUrl(fallbackPreview);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Instant local preview
    const blobUrl = URL.createObjectURL(file);
    setLocalBlobPreview(blobUrl);

    if (onUpload) {
      setInternalIsUploading(true);
      try {
        const formData = new FormData();
        formData.append("file", file);
        const result = await onUpload(formData);
        const uploadedUrl =
          result?.image_url || result?.url || result?.file_url || (typeof result === "string" ? result : "");
        if (uploadedUrl) {
          onChange(uploadedUrl);
          toast.success("Image uploaded successfully");
        }
      } catch (err: any) {
        toast.error(err?.response?.data?.detail || err?.message || "Image upload failed");
      } finally {
        setInternalIsUploading(false);
      }
    }
  };

  const handleUrlChange = (newUrl: string) => {
    setLocalBlobPreview(null);
    onChange(newUrl);
  };

  const getShapeClass = () => {
    switch (shape) {
      case "circle":
        return "h-14 w-14 rounded-full";
      case "wide":
        return "h-16 w-24 rounded-xl";
      case "square":
        return "h-14 w-14 rounded-xl";
      case "rounded":
      default:
        return "h-14 w-14 rounded-2xl";
    }
  };

  return (
    <div className={`space-y-2 rounded-2xl border border-slate-100 bg-slate-50/60 p-3.5 ${className}`}>
      {label && <Label className="text-xs font-semibold text-slate-800">{label}</Label>}

      <div className="flex items-center gap-3">
        {/* Live Preview Thumbnail */}
        <div
          className={`flex items-center justify-center overflow-hidden border border-slate-200 bg-white shadow-sm flex-shrink-0 ${getShapeClass()}`}
        >
          {displayPreview ? (
            <img
              src={displayPreview}
              alt="Preview"
              className="h-full w-full object-cover"
              onError={(e) => {
                // Fallback icon on broken image
                (e.target as HTMLElement).style.display = "none";
              }}
            />
          ) : (
            <Upload className="h-5 w-5 text-slate-300" />
          )}
        </div>

        {/* File Picker Control */}
        <div className="flex-1 min-w-0 space-y-1">
          <input
            type="file"
            accept={accept}
            onChange={handleFileSelect}
            className="w-full text-xs text-slate-500 file:mr-2 file:rounded-lg file:border-0 file:bg-orange-50 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-[#FF6B00] hover:file:bg-orange-100 cursor-pointer"
          />
          {isUploading && (
            <div className="flex items-center gap-1.5 text-[11px] text-[#FF6B00]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Uploading image...
            </div>
          )}
        </div>
      </div>

      {/* S3 / CloudFront / Direct Image URL input */}
      <div className="space-y-1 pt-1">
        <div className="flex items-center justify-between">
          <Label className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
            <Link2 size={10} className="text-[#FF6B00]" /> Or S3 / CloudFront Image URL
          </Label>
          {value && (
            <button
              type="button"
              onClick={() => handleUrlChange("")}
              className="text-[10px] text-slate-400 hover:text-red-500 flex items-center gap-0.5"
            >
              <X size={10} /> Clear
            </button>
          )}
        </div>
        <Input
          type="text"
          value={value || ""}
          onChange={(e) => handleUrlChange(e.target.value)}
          placeholder={placeholder}
          className="h-8 text-xs bg-white border-slate-200 focus:border-[#FF6B00] focus:ring-[#FF6B00]"
        />
      </div>

      {helperText && <p className="text-[10px] text-slate-400">{helperText}</p>}
    </div>
  );
}
