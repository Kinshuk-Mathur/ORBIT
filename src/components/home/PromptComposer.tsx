"use client";

import { useState } from "react";
import { ArrowRightIcon, PlusIcon, ReferenceIcon } from "@/components/icons";
import styles from "./PromptComposer.module.css";

export function PromptComposer() {
  const [prompt, setPrompt] = useState("");

  return (
    <section className={styles.composer} aria-label="Edit prompt">
      <div className={styles.promptField} data-value={prompt}>
        <textarea
          aria-label="Describe your edit"
          className="hidden sm:block"
          placeholder="Describe your edit or drop your footage here..."
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          rows={2}
        />
        <textarea
          aria-label="Describe your edit"
          className="sm:hidden"
          placeholder="Describe your edit or drop media here..."
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          rows={2}
        />
      </div>
      <div className={`${styles.toolbar} flex items-center font-medium`}>
        <button type="button" className="flex items-center gap-2" disabled>
          <PlusIcon />
          Add media
        </button>
        <span className={styles.divider} aria-hidden="true" />
        <button type="button" className={styles.reference} disabled>
          <ReferenceIcon />
          Reference
        </button>
        <button
          type="button"
          className={styles.submit}
          aria-label="Start editing"
          disabled
        >
          <ArrowRightIcon />
        </button>
      </div>
    </section>
  );
}
