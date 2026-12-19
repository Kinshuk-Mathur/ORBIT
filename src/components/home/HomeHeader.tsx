import Image from "next/image";
import shutter from "@/assets/shutter.png";
import { FolderIcon } from "@/components/icons";
import styles from "./HomeHeader.module.css";

export function HomeHeader() {
  return (
    <header className={`${styles.header} flex items-center justify-between`}>
      <Image
        src={shutter}
        alt="ORBIT"
        width={44}
        height={42}
        className={styles.logo}
        unoptimized
        loading="eager"
      />
      <div className={`${styles.controls} flex items-center`}>
        <button
          type="button"
          className="flex items-center gap-2 font-medium"
          disabled
        >
          <FolderIcon />
          Projects
        </button>
        <button
          type="button"
          className={styles.avatar}
          aria-label="Profile for K"
          disabled
        >
          K
        </button>
      </div>
    </header>
  );
}
