import { useCallback, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence } from "motion/react";
import { OpeningScene } from "@/components/invitation/OpeningScene";
import { Invitation } from "@/components/invitation/Invitation";
import { MusicControl, MusicProvider } from "@/components/invitation/Music";

// The sharing preview image returns once the cover picture is added to this project again.
const shareDescription =
  "Together with our families, we joyfully invite you to celebrate our special day. Tap to open our wedding invitation.";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Imran & Muskan | Wedding Invitation" },
      { name: "description", content: shareDescription },
      { property: "og:title", content: "Imran & Muskan | Wedding Invitation" },
      { property: "og:description", content: shareDescription },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Imran & Muskan | Wedding Invitation" },
      { name: "twitter:description", content: shareDescription },
    ],
  }),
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
