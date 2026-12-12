import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { AnimatedLogo } from "@/components/mikn/AnimatedLogo";
import AtenaLogo from "@/assets/img/atena-placeholder.svg";
import MikanDevLogo from "@/assets/img/mikan-vtube.svg";

const ease = "easeInOut" as const;

const botVariants = {
  hidden: {},
  shown: { transition: { delayChildren: 1, staggerChildren: 0.2 } },
};

const iconVariants = {
  hidden: { opacity: 0, scale: 0.92 },
  shown: { opacity: 1, scale: 1, transition: { duration: 0.9, ease } },
};

const textVariants = {
  hidden: { opacity: 0, x: -4 },
  shown: { opacity: 1, x: 0, transition: { duration: 0.9, ease } },
};

type Phase = { name: "intro" } | { name: "bot"; animate: boolean };

export function BrandLogo() {
  const [phase, setPhase] = useState<Phase>({ name: "intro" });

  return (
    <span className="grid h-10 items-center">
      {(phase.name === "intro" || phase.animate) && (
        <AnimatePresence>
          {phase.name === "intro" && (
            <motion.span
              key="mikandev"
              className="col-start-1 row-start-1 flex"
              exit={{ opacity: 0, scale: 0.98, transition: { delay: 0.5, duration: 0.8, ease } }}
            >
              <AnimatedLogo
                src={MikanDevLogo}
                alt="MikanDev"
                className="h-10 w-auto"
                onComplete={(animated) => setPhase({ name: "bot", animate: animated })}
              />
            </motion.span>
          )}
        </AnimatePresence>
      )}
      {phase.name === "bot" && (
        <motion.span
          className="col-start-1 row-start-1 flex items-center gap-2"
          variants={botVariants}
          initial={phase.animate ? "hidden" : false}
          animate="shown"
        >
          <motion.img
            src={AtenaLogo}
            alt=""
            draggable={false}
            className="size-10 rounded-full"
            variants={iconVariants}
          />
          <motion.span className="text-2xl font-bold text-white" variants={textVariants}>
            Atena
          </motion.span>
        </motion.span>
      )}
    </span>
  );
}
