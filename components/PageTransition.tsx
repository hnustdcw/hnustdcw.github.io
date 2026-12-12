"use client";

import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import { LayoutRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { usePathname } from "next/navigation";
import { useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

const shown = { opacity: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none" } };
const hidden = { opacity: 0, y: 8, filter: "blur(3px)" };
const still = { opacity: 1, y: 0, filter: "none" };

function RouteView({ pathname, enter, children }: { pathname: string; enter: boolean; children: ReactNode }) {
  const present = useIsPresent();
  const reducedMotion = useReducedMotion();
  const router = useContext(LayoutRouterContext);
  const committedRouter = useRef(router);

  useLayoutEffect(() => {
    if (present) committedRouter.current = router;
  }, [present, router]);

  return (
    <motion.div
      data-route-path={pathname}
      data-exiting={!present || undefined}
      inert={!present}
      initial={enter && !reducedMotion ? hidden : false}
      animate={reducedMotion ? still : shown}
      exit={reducedMotion ? undefined : hidden}
      transition={{ duration: reducedMotion ? 0 : .2, ease: "easeInOut" }}
    >
      {/* Keep the outgoing Next.js route tree mounted during the exit. */}
      <LayoutRouterContext.Provider value={present ? router : committedRouter.current}>
        {children}
      </LayoutRouterContext.Provider>
    </motion.div>
  );
}

export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <AnimatePresence mode="wait">
      <RouteView key={pathname} pathname={pathname} enter={mounted}>{children}</RouteView>
    </AnimatePresence>
  );
}
