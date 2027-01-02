import { useEffect, useRef, useState } from 'react';

const EDGE_GAP = 16;

type Layout = { height: number; top: number };

/**
 * Anak pertama wrapper tertahan di layar sementara baris kartunya bergeser ke samping mengikuti scroll.
 * Isi yang muat ditahan di tengah di bawah header; yang tidak muat (ponsel) ditahan saat kartu menyentuh bawah layar.
 */
export function useScrollPinnedSlider<T extends HTMLElement>() {
    const wrapperRef = useRef<HTMLDivElement>(null);
    const trackRef = useRef<T>(null);
    const [enabled, setEnabled] = useState(false);
    const [layout, setLayout] = useState<Layout>();

    useEffect(() => {
        const media = window.matchMedia(
            '(prefers-reduced-motion: no-preference)',
        );
        const update = () => setEnabled(media.matches);
        update();
        media.addEventListener('change', update);

        return () => media.removeEventListener('change', update);
    }, []);

    useEffect(() => {
        const wrapper = wrapperRef.current;
        const track = trackRef.current;
        const sticky = wrapper?.firstElementChild;

        if (!enabled || !track || !(sticky instanceof HTMLElement)) {
            setLayout(undefined);

            return;
        }

        const measure = () => {
            const header = document.querySelector('header');
            const offset = header
                ? header.offsetHeight + parseFloat(getComputedStyle(header).top)
                : 0;
            const style = getComputedStyle(sticky);
            const padTop = parseFloat(style.paddingTop);
            const content =
                sticky.offsetHeight - padTop - parseFloat(style.paddingBottom);
            const room = window.innerHeight - offset;
            const top =
                content + 2 * EDGE_GAP <= room
                    ? offset + (room - content) / 2 - padTop
                    : window.innerHeight - EDGE_GAP - content - padTop;
            setLayout({
                height:
                    sticky.offsetHeight + track.scrollWidth - track.clientWidth,
                top,
            });
        };
        // Observer juga mengukur sekali saat mulai, setelah layout: memanggil measure() langsung memicu forced reflow.
        // Tinggi section berubah saat tombol panah disembunyikan atau font selesai dimuat.
        const observer = new ResizeObserver(measure);
        observer.observe(sticky);
        window.addEventListener('resize', measure);

        return () => {
            observer.disconnect();
            window.removeEventListener('resize', measure);
            track.scrollLeft = 0;
        };
    }, [enabled]);

    useEffect(() => {
        const wrapper = wrapperRef.current;
        const track = trackRef.current;

        if (!layout || !wrapper || !track) {
            return;
        }

        let frame = 0;
        const sync = () => {
            frame = 0;
            const distance = track.scrollWidth - track.clientWidth;
            const progress =
                distance > 0
                    ? Math.min(
                          Math.max(
                              (layout.top -
                                  wrapper.getBoundingClientRect().top) /
                                  distance,
                              0,
                          ),
                          1,
                      )
                    : 0;
            track.scrollLeft = progress * distance;
        };
        const onScroll = () => {
            frame ||= requestAnimationFrame(sync);
        };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });

        return () => {
            window.removeEventListener('scroll', onScroll);
            cancelAnimationFrame(frame);
        };
    }, [layout]);

    return {
        wrapperRef,
        trackRef,
        pinned: layout !== undefined,
        height: layout?.height,
        top: layout?.top,
    };
}
