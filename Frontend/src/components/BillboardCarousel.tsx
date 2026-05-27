import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Image } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getActiveBillboards } from "@/api/billboardApi";
import type { BillboardImage } from "@/types";

export function BillboardCarousel() {
  const [billboards, setBillboards] = useState<BillboardImage[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadBillboards() {
      try {
        const data = await getActiveBillboards();
        setBillboards(data);
      } catch (error) {
        console.error("Failed to load billboards:", error);
      } finally {
        setIsLoading(false);
      }
    }

    loadBillboards();
  }, []);

  useEffect(() => {
    if (billboards.length <= 1) return;

    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % billboards.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [billboards.length]);

  if (isLoading) {
    return (
      <div className="rounded-2xl border-2 border-border bg-card p-6 [box-shadow:var(--shadow-brutal-sm)]">
        <p className="text-sm text-muted-foreground font-bold">
          Loading billboards...
        </p>
      </div>
    );
  }

  if (billboards.length === 0) {
    return (
      <div className="rounded-2xl border-2 border-border bg-secondary p-6 [box-shadow:var(--shadow-brutal-sm)]">
        <div className="flex items-center gap-3">
          <Image className="w-5 h-5 text-primary" />
          <p className="font-bold">No billboard images available yet.</p>
        </div>
      </div>
    );
  }

  const currentBillboard = billboards[currentIndex];

  const goPrevious = () => {
    setCurrentIndex((prev) =>
      prev === 0 ? billboards.length - 1 : prev - 1
    );
  };

  const goNext = () => {
    setCurrentIndex((prev) => (prev + 1) % billboards.length);
  };

  const content = (
    <div className="relative overflow-hidden rounded-2xl border-2 border-border bg-card [box-shadow:var(--shadow-brutal-lg)]">
      <img
        src={currentBillboard.image_url}
        alt={currentBillboard.title}
        className="w-full h-48 md:h-64 object-cover"
      />

      <div className="absolute inset-x-0 bottom-0 bg-background/90 border-t-2 border-border p-4">
        <h2 className="font-display text-xl font-bold">
          {currentBillboard.title}
        </h2>

        {currentBillboard.link_url && (
          <p className="text-xs text-muted-foreground font-medium break-all">
            {currentBillboard.link_url}
          </p>
        )}
      </div>

      {billboards.length > 1 && (
        <>
          <Button
            type="button"
            size="icon"
            variant="outline"
            className="absolute left-3 top-1/2 -translate-y-1/2"
            onClick={goPrevious}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>

          <Button
            type="button"
            size="icon"
            variant="outline"
            className="absolute right-3 top-1/2 -translate-y-1/2"
            onClick={goNext}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </>
      )}
    </div>
  );

  if (currentBillboard.link_url) {
    return (
      <a
        href={currentBillboard.link_url}
        target="_blank"
        rel="noreferrer"
        className="block"
      >
        {content}
      </a>
    );
  }

  return content;
}