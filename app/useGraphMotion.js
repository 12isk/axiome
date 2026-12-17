import { useEffect, useRef } from "react";
import { gsap } from "gsap";

export function useGraphMotion(variant) {
  const ref = useRef(null);

  useEffect(() => {
    const graph = ref.current;
    if (!graph) return;

    const shell = graph.closest(".shell");
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      let animation;
      const quiet = new MutationObserver(() => {
        if (shell?.classList.contains("quiet")) {
          quiet.disconnect();
          animation?.revert();
        }
      });

      function reveal() {
        if (shell?.classList.contains("quiet")) return;
        const traces = graph.querySelectorAll("[data-graph-trace]");
        const marks = graph.querySelectorAll("[data-graph-mark]");
        animation = gsap.context(() => {
          const timeline = gsap.timeline({
            defaults: { ease: "power2.out" },
            onComplete: () => quiet.disconnect(),
          });
          for (const trace of traces) {
            const length = trace.getTotalLength();
            if (!length) continue;
            timeline.fromTo(trace, {
              strokeDasharray: `${length} ${length}`,
              strokeDashoffset: length,
            }, {
              strokeDashoffset: 0,
              duration: 0.48,
              clearProps: "strokeDasharray,strokeDashoffset",
            }, 0);
          }
          if (marks.length) {
            timeline.from(marks, {
              opacity: 0.3,
              duration: 0.28,
              stagger: { amount: 0.14 },
              clearProps: "opacity",
            }, 0.06);
          }
        }, graph);
        if (shell) quiet.observe(shell, { attributes: true, attributeFilter: ["class"] });
      }

      const viewport = new IntersectionObserver(([entry]) => {
        if (entry.intersectionRatio < 0.25) return;
        viewport.disconnect();
        reveal();
      }, { threshold: 0.25 });
      viewport.observe(graph);

      return () => {
        viewport.disconnect();
        quiet.disconnect();
        animation?.revert();
      };
    });
    return () => media.revert();
  }, [variant]);

  return ref;
}
