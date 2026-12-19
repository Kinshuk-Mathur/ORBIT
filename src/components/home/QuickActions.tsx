import { Fragment } from "react";
import styles from "./QuickActions.module.css";

const actions = [
  { label: "Edit a video", short: "Edit video" },
  { label: "Add captions", short: "Captions" },
  { label: "Color grade" },
  { label: "Explore styles", short: "Styles" },
];

export function QuickActions() {
  return (
    <div className={styles.actions} role="group" aria-label="Quick actions">
      {actions.map(({ label, short }, index) => (
        <Fragment key={label}>
          {index > 0 && <span aria-hidden="true">/</span>}
          <button type="button" disabled>
            {short ? (
              <>
                <span className="sm:hidden">{short}</span>
                <span className="hidden sm:inline">{label}</span>
              </>
            ) : (
              label
            )}
          </button>
        </Fragment>
      ))}
    </div>
  );
}
