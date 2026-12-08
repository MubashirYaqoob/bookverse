import { BRAND_CONFIG } from "@bookverse/config";
import { EditorialNavbar } from "@/components/editorial/navbar";
import { HeroSection } from "@/components/editorial/hero-section";
import { LibraryPreview } from "@/components/editorial/library-preview";
import { CommunitiesPreview } from "@/components/editorial/communities-preview";
import { PeoplePreview } from "@/components/editorial/people-preview";
import { EditorialFooter } from "@/components/editorial/editorial-footer";

export default function HomePage() {
  const brandCodename =
    process.env.NEXT_PUBLIC_BRAND_CODENAME ?? BRAND_CONFIG.codename;

  return (
    <div className="flex min-h-screen flex-col">
      <EditorialNavbar brandCodename={brandCodename} />
      <main className="flex-1">
        <HeroSection />
        <LibraryPreview />
        <CommunitiesPreview />
        <PeoplePreview />
      </main>
      <EditorialFooter brandCodename={brandCodename} />
    </div>
  );
}
