import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import { getActiveSiteContent } from "@/lib/content-loader";
import { getFullAddress } from "@/lib/utils";
import { PublicShell } from "@/components/PublicShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us | Five Manhattan Locations",
  description:
    "Contact Emperor Dumpling across Times Square, Herald Square, Chelsea, Midtown East, and Upper East Side, or reach our catering team.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const { content, isDraftPreview } = await getActiveSiteContent(params);
  const previewSuffix = isDraftPreview ? "?preview=draft" : "";

  return (
    <PublicShell content={content} isDraftPreview={isDraftPreview}>
      <section className="border-b border-[#E4DBCD] bg-[#FAF7F2] py-14">
        <div className="editorial-container">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
            Get in Touch
          </p>
          <h1 className="mt-2 font-serif-display text-4xl font-semibold text-[#1C1917] sm:text-5xl">
            Contact Emperor Dumpling
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#44403C]">
            Connect directly with your neighborhood storefront for takeout or
            dine-in questions, or submit a group catering request.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="editorial-container space-y-12">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="border border-[#E4DBCD] bg-white p-6 sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8B1E1E]">
                General Inquiries
              </p>
              <h2 className="mt-2 font-serif-display text-2xl font-semibold text-[#1C1917]">
                Brand & Media Contact
              </h2>
              <p className="mt-3 text-sm text-[#44403C]">
                Email:{" "}
                {content.settings.generalEmail.trim() ? (
                  <a
                    href={`mailto:${content.settings.generalEmail}`}
                    className="font-semibold text-[#8B1E1E] underline"
                  >
                    {content.settings.generalEmail}
                  </a>
                ) : (
                  <span className="italic text-[#78716C]">
                    Pending confirmation (update in Admin CMS)
                  </span>
                )}
              </p>
              <p className="mt-2 text-xs text-[#78716C]">
                Official Domains: {content.settings.primaryDomain} ·{" "}
                {content.settings.secondaryDomain}
              </p>
            </div>

            <div className="border border-[#E4DBCD] bg-[#F2EBE0]/60 p-6 sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8B1E1E]">
                Corporate & Private Events
              </p>
              <h2 className="mt-2 font-serif-display text-2xl font-semibold text-[#1C1917]">
                Catering Desk
              </h2>
              <p className="mt-2 text-sm text-[#44403C]">
                Planning an office lunch or Manhattan celebration? Use our
                dedicated catering inquiry form.
              </p>
              <Link
                href={`/catering${previewSuffix}#inquiry-form`}
                className="mt-4 inline-flex items-center bg-[#8B1E1E] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#6C1414]"
              >
                Open Catering Inquiry Form
              </Link>
            </div>
          </div>

          <div>
            <h2 className="font-serif-display text-3xl font-semibold text-[#1C1917]">
              Storefront Contacts
            </h2>
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {content.locations.map((loc) => (
                <div
                  key={loc.slug}
                  className="flex flex-col justify-between border border-[#E4DBCD] bg-white p-6"
                >
                  <div>
                    <h3 className="font-serif-display text-2xl font-semibold text-[#1C1917]">
                      {loc.name}
                    </h3>
                    <div className="mt-4 space-y-2.5 text-sm text-[#44403C]">
                      <p className="flex items-start gap-2">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8B1E1E]" />
                        <span>{getFullAddress(loc)}</span>
                      </p>
                      <p className="flex items-start gap-2">
                        <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#8B1E1E]" />
                        <span>
                          {loc.hours.trim() || "Hours pending confirmation"}
                        </span>
                      </p>
                      <p className="flex items-start gap-2">
                        <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#8B1E1E]" />
                        <span>
                          {loc.phone.trim() || "Phone pending confirmation"}
                        </span>
                      </p>
                      <p className="flex items-start gap-2">
                        <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#8B1E1E]" />
                        <span>
                          {loc.email.trim() || "Email pending confirmation"}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="mt-6 flex items-center gap-3 border-t border-[#EFE8DC] pt-4 text-xs font-semibold">
                    <Link
                      href={`/locations/${loc.slug}${previewSuffix}`}
                      className="text-[#1C1917] underline"
                    >
                      View Location Page
                    </Link>
                    <a
                      href={loc.mapsDirectionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#8B1E1E] underline"
                    >
                      Directions
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
