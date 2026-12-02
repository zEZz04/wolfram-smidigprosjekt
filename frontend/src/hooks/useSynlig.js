import { useEffect, useRef } from "react";

/**
 * Legger klassen "er-synlig" på elementet første gang det kommer inn i skjermen.
 * Brukes sammen med CSS-klassen "vis" for å animere innhold inn når man scroller.
 */
export default function useSynlig(terskel = 0.15) {
    const ref = useRef(null);

    useEffect(() => {
        const element = ref.current;
        if (!element) return;

        if (!("IntersectionObserver" in window)) {
            element.classList.add("er-synlig");
            return;
        }

        const observer = new IntersectionObserver(
            ([oppforing]) => {
                if (oppforing.isIntersecting) {
                    element.classList.add("er-synlig");
                    observer.disconnect();
                }
            },
            { threshold: terskel, rootMargin: "0px 0px -10% 0px" },
        );

        observer.observe(element);
        return () => observer.disconnect();
    }, [terskel]);

    return ref;
}