"use client";

import { useEffect } from "react";
import { CHAPTERS } from "@/lib/chapters";
import { useApp } from "@/lib/store";
import { ambientAudio } from "@/lib/audio";

/**
 * Binds the soundscape to the story: the drone glides to each
 * chapter's root note as the camera crosses into its world.
 */
export default function AudioController() {
  useEffect(
    () =>
      useApp.subscribe(
        (s) => s.chapter,
        (chapter) => {
          ambientAudio.setNote(CHAPTERS[chapter].note);
          ambientAudio.setProfile(CHAPTERS[chapter].sound);
        }
      ),
    []
  );

  useEffect(() => () => ambientAudio.dispose(), []);

  return null;
}
