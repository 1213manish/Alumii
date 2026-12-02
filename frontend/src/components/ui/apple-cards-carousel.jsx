"use client";
import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
  createContext,
  useContext,
} from "react";
import { X } from "lucide-react";
import { cn } from "../../lib/utils";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useAnimation,
} from "framer-motion";
import { useOutsideClick } from "../../hooks/use-outside-click";

export const CarouselContext = createContext({
  onCardClose: () => {},
  currentIndex: 0,
});

// ─── Premium Spring Config ───
const SPRING_CONFIG = { damping: 30, stiffness: 200, mass: 0.8 };

export const Carousel = ({ items, initialScroll = 0 }) => {
  const containerRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [containerWidth, setContainerWidth] = useState(0);

  // Motion values for physics-based scrolling
  const x = useMotionValue(0);
  const springX = useSpring(x, SPRING_CONFIG);

  // Calculate card dimensions
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
  const CARD_WIDTH = isMobile ? 224 : 352;
  const CARD_GAP = 16;
  const CARD_TOTAL = CARD_WIDTH + CARD_GAP;
  const TOTAL_WIDTH = items.length * CARD_TOTAL;

  // Measure container on mount/resize
  useEffect(() => {
    const measure = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.offsetWidth);
      }
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Infinite loop: when motion value goes past boundaries, snap it back
  useEffect(() => {
    const unsubscribe = x.on("change", (latest) => {
      if (latest < -TOTAL_WIDTH) {
        x.jump(latest + TOTAL_WIDTH);
      } else if (latest > 0) {
        x.jump(latest - TOTAL_WIDTH);
      }
    });
    return () => unsubscribe();
  }, [x, TOTAL_WIDTH]);

  // Auto-scroll: advance one card every 2 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      const isModalOpen =
        typeof document !== "undefined" &&
        document.querySelector("[data-carousel-modal]") !== null;
      if (isHovered || isDragging || isModalOpen) return;

      const current = x.get();
      x.set(current - CARD_TOTAL);
    }, 2000);

    return () => clearInterval(timer);
  }, [isHovered, isDragging, x, CARD_TOTAL]);

  const handleCardClose = useCallback(
    (index) => {
      const target = -(index * CARD_TOTAL);
      x.set(target);
      setCurrentIndex(index);
    },
    [x, CARD_TOTAL]
  );

  // Triplicate for infinite visual buffer
  const loopedItems = [...items, ...items, ...items];

  return (
    <CarouselContext.Provider
      value={{ onCardClose: handleCardClose, currentIndex }}
    >
      <div
        ref={containerRef}
        className="relative w-full overflow-hidden"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Left fade gradient */}
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-16 md:w-32 z-20 bg-gradient-to-r from-slate-950 to-transparent" />
        {/* Right fade gradient */}
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-16 md:w-32 z-20 bg-gradient-to-l from-slate-950 to-transparent" />

        <motion.div
          className="flex gap-4 py-6 md:py-10 cursor-grab active:cursor-grabbing"
          style={{ x: springX }}
          drag="x"
          dragConstraints={{ left: -TOTAL_WIDTH * 2, right: TOTAL_WIDTH }}
          dragElastic={0.05}
          dragTransition={{ bounceStiffness: 300, bounceDamping: 30 }}
          onDragStart={() => setIsDragging(true)}
          onDragEnd={() => {
            setIsDragging(false);
            // Snap to nearest card after drag
            const currentX = x.get();
            const snapped = Math.round(currentX / CARD_TOTAL) * CARD_TOTAL;
            x.set(snapped);
          }}
        >
          {loopedItems.map((item, index) => (
            <motion.div
              key={"card-" + index}
              className="flex-shrink-0 rounded-3xl"
              initial={{ opacity: 0, y: 40, scale: 0.9 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
                transition: {
                  duration: 0.6,
                  delay: 0.05 * (index % items.length),
                  ease: [0.16, 1, 0.3, 1],
                },
              }}
            >
              {item}
            </motion.div>
          ))}
        </motion.div>
      </div>
    </CarouselContext.Provider>
  );
};

// ─── Card Component with Rich Motion ───
export const Card = ({ card, index, layout = false }) => {
  const [open, setOpen] = useState(false);
  const modalRef = useRef(null);
  const { onCardClose } = useContext(CarouselContext);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === "Escape") handleClose();
    }
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useOutsideClick(modalRef, () => handleClose());

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    onCardClose(index);
  };

  return (
    <>
      {/* ─── Expanded Modal ─── */}
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 h-screen overflow-auto" data-carousel-modal>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 h-full w-full bg-black/80 backdrop-blur-xl"
            />
            <motion.div
              initial={{ opacity: 0, y: 60, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 40, scale: 0.95 }}
              transition={{
                type: "spring",
                damping: 28,
                stiffness: 260,
                mass: 0.8,
              }}
              ref={modalRef}
              className="relative z-[60] mx-auto my-10 h-fit max-w-3xl rounded-3xl bg-slate-950 p-6 font-sans md:p-10 border border-white/10 shadow-2xl shadow-brand-500/5"
            >
              <motion.button
                className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 border border-white/10 transition-colors cursor-pointer backdrop-blur-sm"
                onClick={handleClose}
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                transition={{ type: "spring", stiffness: 400, damping: 15 }}
              >
                <X className="h-4 w-4 text-white" />
              </motion.button>
              <motion.p
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15, duration: 0.4 }}
                className="text-xs md:text-sm font-bold uppercase tracking-wider text-amber-400 font-sans"
              >
                {card.category}
              </motion.p>
              <motion.p
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25, duration: 0.4 }}
                className="mt-2 pr-10 text-xl font-bold text-white md:text-3xl [text-wrap:balance] leading-snug font-sans"
              >
                {card.title}
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.5 }}
                className="mt-6 border-t border-white/5 pt-6"
              >
                {card.content}
              </motion.div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── Card Button ─── */}
      <motion.button
        onClick={handleOpen}
        className="relative z-10 flex h-80 w-56 flex-col items-start justify-end overflow-hidden rounded-3xl bg-slate-950 md:h-[28rem] md:w-[22rem] border border-white/5 group cursor-pointer"
        whileHover={{
          scale: 1.04,
          y: -8,
          borderColor: "rgba(242, 133, 36, 0.3)",
          boxShadow: "0 25px 50px -12px rgba(242, 133, 36, 0.15), 0 0 0 1px rgba(242, 133, 36, 0.1)",
        }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      >
        {/* Gradient overlay */}
        <motion.div
          className="pointer-events-none absolute inset-0 z-30"
          initial={{
            background: "linear-gradient(to top, rgb(2 6 23) 0%, rgba(2,6,23,0.2) 50%, transparent 100%)",
          }}
          whileHover={{
            background: "linear-gradient(to top, rgb(2 6 23) 0%, rgba(2,6,23,0.4) 60%, transparent 100%)",
          }}
          transition={{ duration: 0.4 }}
        />

        {/* Text content */}
        <div className="relative z-40 p-5 md:p-7 text-left">
          <motion.p
            className="font-sans text-base md:text-xl font-bold text-amber-400 uppercase tracking-wide leading-snug"
            whileHover={{ x: 4 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
          >
            {card.category}
          </motion.p>
          <motion.p
            className="mt-1.5 max-w-xs font-sans text-xs md:text-sm font-normal text-slate-300/90 leading-relaxed [text-wrap:balance]"
          >
            {card.title}
          </motion.p>
        </div>

        {/* Image */}
        <BlurImage
          src={card.src}
          alt={card.title}
          className="absolute inset-0 z-10 object-cover w-full h-full opacity-70 group-hover:opacity-85 transition-opacity duration-500"
        />
      </motion.button>
    </>
  );
};

// ─── BlurImage with loading transition ───
export const BlurImage = ({ src, className, alt, ...rest }) => {
  const [isLoading, setLoading] = useState(true);
  return (
    <motion.img
      className={cn(
        "transition-all duration-500",
        isLoading ? "blur-sm scale-105" : "blur-0 scale-100",
        className
      )}
      onLoad={() => setLoading(false)}
      src={src}
      loading="lazy"
      decoding="async"
      alt={alt ? alt : "Background of a beautiful view"}
      whileHover={{ scale: 1.08 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      {...rest}
    />
  );
};
