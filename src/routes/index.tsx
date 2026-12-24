import { useCallback, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence } from "motion/react";
import { OpeningScene } from "@/components/invitation/OpeningScene";
import { Invitation } from "@/components/invitation/Invitation";
import { MusicControl, MusicProvider } from "@/components/invitation/Music";
import { getSiteOrigin } from "@/lib/site-origin";
import { wedding } from "@/config/wedding";

// What WhatsApp and other apps show when the invitation link is shared.
const shareTitle = "The Eternal Duas | Wedding Invitation";
const shareDescription =
  "With the blessings of Allah, we joyfully invite you to celebrate our special day. Join us in our beautiful journey of love, duas and togetherness.";
const shareImagePath = "/wedding-invitation-preview.jpg";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => {
    const siteUrl: string | null = wedding.site.url;
    const shareImage = `${siteUrl ?? getSiteOrigin()}${shareImagePath}`;
    return {
      meta: [
        { title: shareTitle },
        { name: "description", content: shareDescription },
        { property: "og:title", content: shareTitle },
        { property: "og:description", content: shareDescription },
        { property: "og:type", content: "website" },
        // A full address once it is set in the wedding settings.
        { property: "og:url", content: siteUrl ? `${siteUrl}/` : "/" },
        { property: "og:image", content: shareImage },
        { property: "og:image:secure_url", content: shareImage },
        { property: "og:image:type", content: "image/jpeg" },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        { property: "og:image:alt", content: "Imran & Muskan wedding invitation card with gold borders and a wax seal" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: shareTitle },
        { name: "twitter:description", content: shareDescription },
        { name: "twitter:image", content: shareImage },
      ],
    };
  },
  component: WeddingExperience,
});

function WeddingExperience() {
  const [entered, setEntered] = useState(false);
  const completeOpening = useCallback(() => setEntered(true), []);

  return (
    <MusicProvider>
      <AnimatePresence mode="wait">
        {!entered ? <OpeningScene key="entrance" onComplete={completeOpening} /> : <Invitation key="invitation" />}
      </AnimatePresence>
      <MusicControl />
    </MusicProvider>
  );
}
