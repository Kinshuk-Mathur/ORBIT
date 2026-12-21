import Image from "next/image";
import frames from "@/assets/three-frames.png";
import { Grainient } from "@/components/home/grainient/Grainient";
import { HomeHeader } from "@/components/home/HomeHeader";
import { PromptComposer } from "@/components/home/PromptComposer";
import { QuickActions } from "@/components/home/QuickActions";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <div className={styles.home}>
      <Grainient className={styles.background} />
      <HomeHeader />
      <main className={styles.workspace}>
        <Image
          src={frames}
          alt=""
          className={styles.frames}
          width={84}
          height={64}
          loading="eager"
          unoptimized
        />
        <h1 className={styles.heading}>
          <span>What will you</span>{" "}
          <span className={styles.emphasis}>create?</span>
        </h1>
        <PromptComposer />
        <QuickActions />
      </main>
    </div>
  );
}
