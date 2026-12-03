"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

export function Hero({ headline, subtext, image, video }: { headline: string; subtext: string; image: string; video?: string }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [playing, setPlaying] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.18]);
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);

  return (
    <section ref={ref} className="relative min-h-[100svh] overflow-hidden bg-ink" aria-label="Introduction">
      <motion.div className="absolute inset-0" style={reduce ? undefined : { scale, y }}>
        <div className={`absolute inset-0 ${reduce ? "" : "animate-kenburns"}`}>
          <Image src={image} alt="Contemporary residence at dusk" fill priority quality={65} fetchPriority="high" sizes="100vw" className="object-cover" />
          {playing && video ? (
            <video
              className="absolute inset-0 h-full w-full object-cover"
              src={video}
              autoPlay
              muted
              loop
              playsInline
              preload="none"
              onError={() => setPlaying(false)}
              aria-hidden
            />
          ) : null}
        </div>
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/20 to-ink" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/50 to-transparent" />
      <div className="grain absolute inset-0" />

      <div className="container-x relative flex min-h-[100svh] flex-col justify-end pb-24 pt-32 md:pb-28 md:pt-36">
        <h1 className="display whitespace-pre-line text-[clamp(2.3rem,8.4vw,9.5rem)] leading-[0.9]">
          {headline.toUpperCase()}
        </h1>
        <div className="mt-10 flex flex-col gap-8 md:mt-14 md:flex-row md:items-end md:justify-between">
          <p className="max-w-md text-base text-ivory/80 md:text-lg">{subtext}</p>
          <div className="hero-actions flex flex-wrap gap-3">
            <Link href="/properties" className="btn btn-solid">Explore properties</Link>
            <Link href="/contact?type=sell" className="btn">List your property</Link>
            {video && (
              <button type="button" onClick={() => setPlaying(!playing)} className="btn">
                {playing ? "Stop background video" : "Play background video"}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex" aria-hidden>
        <span className="text-[0.6rem] uppercase tracking-[0.4em] text-mist">Scroll</span>
        <span className="relative block h-12 w-px overflow-hidden bg-ivory/15">
          <span className="animate-scrollcue absolute inset-0 bg-gold" />
        </span>
      </div>
    </section>
  );
}
