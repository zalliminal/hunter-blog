// components/support/SupportPageClient.tsx
// Server component shell that composes the client support sections.
// (No mounted gate: content is server-rendered immediately.)
import type { Locale } from "@/lib/i18n";
import SupportHero from "@/components/support/SupportHero";
import SupportCards from "@/components/support/SupportCards";
import LiveStats from "@/components/support/LiveStats";
import LatestSupporters from "@/components/support/LatestSupporters";
import ThankYouCard from "@/components/support/ThankYouCard";

type Props = {
  locale: Locale;
  isFa: boolean;
  fontClassName?: string;
};

export default function SupportPageClient({
  locale,
  isFa,
  fontClassName,
}: Props) {
  return (
    <div className={fontClassName} dir={isFa ? "rtl" : "ltr"}>
      {/* Hero Section */}
      <section className="container mx-auto py-8 md:py-12">
        <SupportHero locale={locale} isFa={isFa} />
      </section>

      {/* Main Content */}
      <div className="container mx-auto space-y-16 pb-16 md:space-y-24">
        <section>
          <SupportCards isFa={isFa} locale={locale} />
        </section>
        <section>
          <LiveStats isFa={isFa} />
        </section>
        <section>
          <LatestSupporters isFa={isFa} />
        </section>
        <section>
          <ThankYouCard isFa={isFa} />
        </section>
      </div>
    </div>
  );
}
