import { ArrowRightIcon, PlusIcon, ReferenceIcon } from "@/components/icons";
import styles from "./PromptComposer.module.css";

export function PromptComposer() {
  return (
    <section className={styles.composer} aria-label="Edit prompt">
      <textarea
        aria-label="Describe your edit"
        className="hidden sm:block"
        placeholder="Describe your edit or drop your footage here..."
        readOnly
        rows={2}
      />
      <textarea
        aria-label="Describe your edit"
        className="sm:hidden"
        placeholder="Describe your edit or drop media here..."
        readOnly
        rows={2}
      />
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
