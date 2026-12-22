import { Camera } from "lucide-react";
import { toOptimizedImageUrl } from "@/lib/optimized-images";

interface MediaFrameProps {
  src?: string;
  alt: string;
  placeholderLabel: string;
  placeholderNote?: string;
  aspectClass?: string;
  className?: string;
  priority?: boolean;
  darkSurface?: boolean;
  cropMode?: "default" | "plate-circle" | "plate-tight";
}

export function MediaFrame({
  src,
  alt,
  placeholderLabel,
  placeholderNote = "Photography preview",
  aspectClass = "aspect-[4/3]",
  className = "",
  priority = false,
  darkSurface = false,
  cropMode = "default",
}: MediaFrameProps) {
  const optimizedSrc = toOptimizedImageUrl(src?.trim());

  if (optimizedSrc) {
    if (cropMode === "plate-circle") {
      return (
        <div
          className={`relative flex items-center justify-center overflow-hidden bg-[#F4EFE6] p-3 ${aspectClass} ${className}`}
        >
          <div className="h-full aspect-square overflow-hidden rounded-full border border-[#DFD5C5] bg-white shadow-sm">
            <img
              src={optimizedSrc}
              alt={alt}
              loading={priority ? "eager" : "lazy"}
              decoding="async"
              fetchPriority={priority ? "high" : undefined}
              className="h-full w-full scale-[1.24] object-cover transition-transform duration-700 ease-out group-hover:scale-[1.3]"
            />
          </div>
        </div>
      );
    }

    const scaleClass =
      cropMode === "plate-tight"
        ? "scale-[1.18] group-hover:scale-[1.23]"
        : "group-hover:scale-[1.03]";

    return (
      <div
        className={`relative overflow-hidden bg-[#EAE2D5] ${aspectClass} ${className}`}
      >
        <img
          src={optimizedSrc}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : undefined}
          className={`h-full w-full object-cover transition-transform duration-700 ease-out ${scaleClass}`}
        />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={`relative overflow-hidden border border-dashed ${
        darkSurface
          ? "border-[#57534E] bg-[#262220] text-[#E7E0D6]"
          : "border-[#CBBFA9] bg-[#F2EBE0] text-[#44403C]"
      } ${aspectClass} ${className} flex flex-col items-center justify-center p-6 text-center`}
    >
      <div
        className={`mb-3 flex h-10 w-10 items-center justify-center border ${
          darkSurface
            ? "border-[#B88E44]/50 text-[#D4AF6A]"
            : "border-[#B88E44]/50 bg-[#FAF7F2] text-[#8B1E1E]"
        }`}
      >
        <Camera className="h-4 w-4" aria-hidden="true" />
      </div>
      <p className="font-serif-display text-lg font-medium tracking-wide">
        {placeholderLabel}
      </p>
      <p
        className={`mt-1 max-w-xs text-xs leading-relaxed ${
          darkSurface ? "text-[#A8A29E]" : "text-[#78716C]"
        }`}
      >
        {placeholderNote}
      </p>
    </div>
  );
}
