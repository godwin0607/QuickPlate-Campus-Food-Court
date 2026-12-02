import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  LayoutGrid,
  MoveHorizontal,
  RotateCw,
  Search,
  ShoppingBag,
  Star,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { STALLS, formatSlotLabel } from '../data/initialData';
import { MenuItem, PickupMode } from '../types/foodcourt';
import { DishVisual } from './DishVisual';
import { SlotSelector } from './SlotSelector';

interface StudentPortalProps {
  currentWaitMinutes: number;
  pickupMode: PickupMode;
  onChangePickupMode: (mode: PickupMode) => void;
  slotBookings: number[];
  selectedSlot: number;
  onSelectSlot: (index: number) => void;
  menuItems: MenuItem[];
  cart: Record<number, number>;
  cartCount: number;
  cartTotal: number;
  onAddToCart: (itemId: number, delta: number) => void;
  onReorderPreset: () => void;
  onOpenCheckout: () => void;
}

const SPOTLIGHT_REVIEWS: Record<
  number,
  { reviewer: string; quote: string; rating: string; reviewsCount: string }
> = {
  1: {
    reviewer: 'Kiran Rao · CSE 3rd Yr',
    quote:
      'Crisp golden edges, piping hot masala, and zero waiting when you lock the 12:30 PM pickup slot between lectures.',
    rating: '4.9',
    reviewsCount: '1.1k Reviews',
  },
  3: {
    reviewer: 'Meera Nair · ECE 2nd Yr',
    quote:
      'Proper smoky wok flavor with crisp vegetables. Always ready right when our lab session wraps up.',
    rating: '4.7',
    reviewsCount: '640 Reviews',
  },
  4: {
    reviewer: 'Dev Sharma · Mech 4th Yr',
    quote:
      'Flaky paratha packed with smoky chicken and mint chutney—easily the fastest filling lunch on campus.',
    rating: '4.8',
    reviewsCount: '890 Reviews',
  },
  7: {
    reviewer: 'Ananya Iyer · Design 3rd Yr',
    quote:
      'Thick, chilled, and rich espresso kick before afternoon studio. Group orders make splitting coffee effortless.',
    rating: '4.8',
    reviewsCount: '720 Reviews',
  },
};

export function StudentPortal({
  currentWaitMinutes,
  pickupMode,
  onChangePickupMode,
  slotBookings,
  selectedSlot,
  onSelectSlot,
  menuItems,
  cart,
  cartCount,
  cartTotal,
  onAddToCart,
  onReorderPreset,
  onOpenCheckout,
}: StudentPortalProps) {
  const [selectedStall, setSelectedStall] = useState<number>(-1);
  const [vegOnly, setVegOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewLayout, setViewLayout] = useState<'carousel' | 'grid'>('carousel');
  const [spotlightId, setSpotlightId] = useState<number>(1);
  const [isSpotlightPaused, setIsSpotlightPaused] = useState(false);
  const [hoveredCardId, setHoveredCardId] = useState<number | null>(null);

  const carouselRef = useRef<HTMLDivElement | null>(null);
  const menuDeckRef = useRef<HTMLElement | null>(null);

  const spotlightPool = useMemo(() => {
    const preferredIds = [1, 4, 3, 7];
    const picked = preferredIds
      .map((id) => menuItems.find((item) => item.id === id))
      .filter((item): item is MenuItem => Boolean(item));
    return picked.length > 0 ? picked : menuItems.slice(0, 4);
  }, [menuItems]);

  const spotlightItem = useMemo(
    () =>
      menuItems.find((item) => item.id === spotlightId) ||
      spotlightPool[0] ||
      menuItems[0],
    [menuItems, spotlightId, spotlightPool]
  );

  // Smooth auto-cycle in the hero spotlight unless paused by user interaction
  useEffect(() => {
    if (isSpotlightPaused || spotlightPool.length <= 1) return;
    const timer = window.setInterval(() => {
      setSpotlightId((prev) => {
        const idx = spotlightPool.findIndex((item) => item.id === prev);
        const nextIdx = (idx + 1) % spotlightPool.length;
        return spotlightPool[nextIdx].id;
      });
    }, 5500);

    return () => window.clearInterval(timer);
  }, [isSpotlightPaused, spotlightPool]);

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      if (selectedStall >= 0 && item.stallIndex !== selectedStall) return false;
      if (vegOnly && !item.isVeg) return false;
      if (
        searchQuery.trim() &&
        !item.name.toLowerCase().includes(searchQuery.trim().toLowerCase()) &&
        !(STALLS[item.stallIndex] || '')
          .toLowerCase()
          .includes(searchQuery.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [menuItems, searchQuery, selectedStall, vegOnly]);

  const cycleSpotlight = (dir: -1 | 1) => {
    setIsSpotlightPaused(true);
    const idx = spotlightPool.findIndex((item) => item.id === spotlightItem?.id);
    const nextIdx =
      (idx + dir + spotlightPool.length) % Math.max(1, spotlightPool.length);
    if (spotlightPool[nextIdx]) {
      setSpotlightId(spotlightPool[nextIdx].id);
    }
  };

  const scrollCarousel = (dir: -1 | 1) => {
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({
      left: dir * 300,
      behavior: 'smooth',
    });
  };

  const scrollToMenuDeck = () => {
    menuDeckRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const reviewMeta = spotlightItem
    ? SPOTLIGHT_REVIEWS[spotlightItem.id] || {
        reviewer: 'Campus Student Pick',
        quote: spotlightItem.description,
        rating: '4.7',
        reviewsCount: '410 Reviews',
      }
    : null;

  const spotlightQty = spotlightItem ? cart[spotlightItem.id] || 0 : 0;
  const spotlightSoldOut = spotlightItem
    ? spotlightItem.outOfStock || spotlightItem.stock <= 0
    : false;

  return (
    <div className="space-y-6 pb-24 lg:pb-8">
      {/* SECTION 1: Dynamic Motion Spotlight Hero with Textured Stone Canvas & Organic White Wave */}
      <section
        onMouseEnter={() => setIsSpotlightPaused(true)}
        onMouseLeave={() => setIsSpotlightPaused(false)}
        className="relative rounded-[30px] overflow-hidden bg-stone-grain border border-[#E5DFD7] shadow-[0_14px_40px_rgba(36,8,5,0.06)]"
      >
        <div className="px-5 sm:px-8 pt-6 sm:pt-8 pb-14 sm:pb-16">
          {/* Quiet Live Hero Top Line */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#5C4742]">
              <span className="inline-flex items-center gap-1.5 font-bold text-[#9A3412] tabular-nums">
                <Clock className="w-3.5 h-3.5 text-[#F59E0B]" />
                ~{currentWaitMinutes} min live prep
              </span>
              <span aria-hidden="true">·</span>
              <span>{STALLS.length} campus stalls open</span>
            </div>

            {/* Interactive Spotlight Switcher */}
            <div className="flex items-center gap-1.5">
              {spotlightPool.map((dish) => {
                const isCurrent = spotlightItem?.id === dish.id;
                return (
                  <button
                    key={dish.id}
                    type="button"
                    onClick={() => {
                      setIsSpotlightPaused(true);
                      setSpotlightId(dish.id);
                    }}
                    aria-label={`Spotlight ${dish.name}`}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      isCurrent
                        ? 'w-6 bg-[#240805]'
                        : 'w-2 bg-[#C8BFB5] hover:bg-[#8E8176]'
                    }`}
                  />
                );
              })}
              <button
                type="button"
                onClick={() => cycleSpotlight(-1)}
                aria-label="Previous spotlight dish"
                className="ml-1.5 w-7 h-7 rounded-full bg-white/90 hover:bg-white border border-[#E2DAD0] flex items-center justify-center text-[#240805] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => cycleSpotlight(1)}
                aria-label="Next spotlight dish"
                className="w-7 h-7 rounded-full bg-white/90 hover:bg-white border border-[#E2DAD0] flex items-center justify-center text-[#240805] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {spotlightItem && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center">
              {/* Left Column: Kinetic Floating Dish Platter + Circular Saffron Price Stamp */}
              <div className="md:col-span-5 relative flex items-center justify-center py-3">
                {/* Decorative organic garnish silhouettes (subtle botanical vectors) */}
                <svg
                  viewBox="0 0 260 260"
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full max-w-[290px] mx-auto pointer-events-none opacity-80"
                >
                  {/* Cinnamon / Spice stick */}
                  <rect
                    x="14"
                    y="48"
                    width="34"
                    height="6"
                    rx="3"
                    fill="#9A5B32"
                    transform="rotate(-32 14 48)"
                  />
                  <rect
                    x="22"
                    y="58"
                    width="28"
                    height="5"
                    rx="2.5"
                    fill="#B37043"
                    transform="rotate(-18 22 58)"
                  />
                  {/* Bay leaf / Herb accent */}
                  <ellipse
                    cx="220"
                    cy="214"
                    rx="14"
                    ry="8"
                    fill="#A5B867"
                    transform="rotate(-24 220 214)"
                  />
                  {/* Peppercorn / Spice dots */}
                  <circle cx="42" cy="198" r="3" fill="#4A2C1D" />
                  <circle cx="56" cy="212" r="2.2" fill="#4A2C1D" />
                  <circle cx="206" cy="48" r="2.5" fill="#4A2C1D" />
                </svg>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={spotlightItem.id}
                    initial={{ opacity: 0, x: -36, rotate: -7, scale: 0.9 }}
                    animate={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 32, rotate: 5, scale: 0.92 }}
                    transition={{ type: 'spring', stiffness: 220, damping: 22 }}
                    className="relative"
                  >
                    <div className="w-52 h-52 sm:w-60 sm:h-60 rounded-full border-[6px] border-white bg-white shadow-[0_22px_42px_rgba(36,8,5,0.22)] overflow-hidden">
                      <DishVisual
                        item={spotlightItem}
                        className="w-full h-full"
                        eager
                      />
                    </div>

                    {/* Circular Saffron Price Stamp */}
                    <motion.div
                      initial={{ scale: 0.75, rotate: -14 }}
                      animate={{ scale: 1, rotate: -6 }}
                      transition={{
                        type: 'spring',
                        stiffness: 280,
                        damping: 18,
                        delay: 0.08,
                      }}
                      className="absolute -top-2 -right-3 w-18 h-18 sm:w-20 sm:h-20 rounded-full bg-[#F3B249] text-[#240805] border-[3px] border-white shadow-lg flex flex-col items-center justify-center"
                    >
                      <span className="text-[9px] font-extrabold tracking-widest uppercase leading-none">
                        Price
                      </span>
                      <span className="text-lg sm:text-xl font-extrabold tabular-nums leading-tight mt-0.5">
                        ₹{spotlightItem.price}/-
                      </span>
                    </motion.div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Right Column: Expressive Script Kicker, Chunky Title, Floating White Card & Dual CTAs */}
              <div className="md:col-span-7 space-y-3.5">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={spotlightItem.id}
                    initial={{ opacity: 0, x: 28 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-3"
                  >
                    <div>
                      <div className="font-accent-italic text-lg sm:text-xl text-[#5D291C] leading-none">
                        {STALLS[spotlightItem.stallIndex] || 'Campus Kitchen'}
                      </div>
                      <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight text-[#240805] leading-[1.06] text-balance mt-1">
                        {spotlightItem.name}
                      </h1>
                    </div>

                    {reviewMeta && (
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A2C23]">
                        <div className="inline-flex items-center gap-0.5 text-[#F59E0B]">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]"
                            />
                          ))}
                        </div>
                        <span className="font-extrabold text-[#240805] tabular-nums">
                          {reviewMeta.rating}
                        </span>
                        <span className="text-[#7A635C]">
                          {reviewMeta.reviewsCount}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#5C4742] tabular-nums">
                          {spotlightItem.prepMinutes} min prep
                        </span>
                      </div>
                    )}

                    {/* Clean Floating White Highlight Card (Reference style) */}
                    {reviewMeta && (
                      <div className="bg-white rounded-2xl p-4 shadow-[0_12px_30px_rgba(36,8,5,0.06)] border border-[#EAE3DA] space-y-1.5">
                        <div className="text-[11px] font-extrabold tracking-wide uppercase text-[#240805]">
                          {reviewMeta.reviewer}
                        </div>
                        <p className="text-xs text-[#4A352F] leading-relaxed">
                          {reviewMeta.quote}
                        </p>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Dual Hero CTAs + Popular Combo */}
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  {spotlightSoldOut ? (
                    <span className="px-5 py-2.5 rounded-full text-xs font-bold bg-[#E5E7EB] text-[#6B7280]">
                      Currently sold out
                    </span>
                  ) : spotlightQty > 0 ? (
                    <div className="inline-flex items-center rounded-full bg-[#F3B249] border border-[#DF992C] overflow-hidden shadow-xs">
                      <button
                        type="button"
                        onClick={() => onAddToCart(spotlightItem.id, -1)}
                        aria-label={`Decrease ${spotlightItem.name} quantity`}
                        className="px-3.5 py-2 text-sm font-extrabold text-[#240805] hover:bg-[#E7A336] cursor-pointer"
                      >
                        −
                      </button>
                      <span className="px-2 text-xs font-extrabold text-[#240805] tabular-nums">
                        {spotlightQty} in tray
                      </span>
                      <button
                        type="button"
                        onClick={() => onAddToCart(spotlightItem.id, 1)}
                        aria-label={`Increase ${spotlightItem.name} quantity`}
                        className="px-3.5 py-2 text-sm font-extrabold text-[#240805] hover:bg-[#E7A336] cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onAddToCart(spotlightItem.id, 1)}
                      className="px-5 py-2.5 rounded-full text-xs font-extrabold tracking-wide uppercase bg-[#F3B249] hover:bg-[#E7A336] text-[#240805] shadow-xs transition-all whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Order now
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={scrollToMenuDeck}
                    className="px-5 py-2.5 rounded-full text-xs font-extrabold tracking-wide uppercase bg-white hover:bg-[#F9F6F2] text-[#240805] border border-[#D8CFC4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Explore menu
                  </button>

                  <button
                    type="button"
                    onClick={onReorderPreset}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-[#5D291C] hover:bg-white/80 transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
                  >
                    <RotateCw className="w-3.5 h-3.5 text-[#D97706]" />
                    Dosa + Coffee · ₹80
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Organic Curved White Wave Transition at Hero Bottom */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 leading-none pointer-events-none"
        >
          <svg
            viewBox="0 0 1200 72"
            preserveAspectRatio="none"
            className="w-full h-9 sm:h-12 fill-white"
          >
            <path d="M0,44 C210,8 410,68 640,34 C870,0 1040,56 1200,26 L1200,72 L0,72 Z" />
          </svg>
        </div>
      </section>

      {/* Mobile-only Pickup Schedule Card (hidden on lg+ where OrderTraySidebar is visible) */}
      <section className="lg:hidden bg-white rounded-[24px] border border-[#EAE3DA] p-4 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-[#240805]">Pickup schedule</span>
          <span className="font-semibold text-[#5C4742] tabular-nums">
            {pickupMode === 'pre'
              ? formatSlotLabel(selectedSlot)
              : `~${currentWaitMinutes} min`}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 bg-[#F2EFEA] rounded-xl">
          <button
            type="button"
            onClick={() => onChangePickupMode('now')}
            className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              pickupMode === 'now'
                ? 'bg-[#240805] text-white'
                : 'text-[#5C4742]'
            }`}
          >
            Order now
          </button>
          <button
            type="button"
            onClick={() => onChangePickupMode('pre')}
            className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              pickupMode === 'pre'
                ? 'bg-[#240805] text-white'
                : 'text-[#5C4742]'
            }`}
          >
            Reserve slot
          </button>
        </div>

        {pickupMode === 'pre' && (
          <SlotSelector
            slotBookings={slotBookings}
            selectedSlot={selectedSlot}
            onSelectSlot={onSelectSlot}
          />
        )}
      </section>

      {/* SECTION 2: Pop-Out Dynamic Motion Menu Deck (Crisp White Wave Surface -> Stone Wave Footer) */}
      <section
        ref={menuDeckRef}
        id="dynamic-menu-deck"
        className="relative bg-white rounded-[30px] border border-[#EAE3DA] px-5 sm:px-7 pt-6 pb-12 shadow-[0_8px_28px_rgba(36,8,5,0.04)] overflow-hidden"
      >
        {/* Header & Carousel / Grid Controls */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
          <div>
            <span className="font-accent-italic text-base text-[#9A3412]">
              Freshly plated
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#240805]">
              Campus Menu
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {/* Carousel vs Grid View Switch */}
            <div className="inline-flex items-center p-1 rounded-xl bg-[#F2EFEA] border border-[#E7E0D7]">
              <button
                type="button"
                onClick={() => setViewLayout('carousel')}
                aria-label="Motion carousel view"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  viewLayout === 'carousel'
                    ? 'bg-[#240805] text-white'
                    : 'text-[#5C4742] hover:text-[#240805]'
                }`}
              >
                <MoveHorizontal className="w-3.5 h-3.5" />
                Reel
              </button>
              <button
                type="button"
                onClick={() => setViewLayout('grid')}
                aria-label="Full grid view"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  viewLayout === 'grid'
                    ? 'bg-[#240805] text-white'
                    : 'text-[#5C4742] hover:text-[#240805]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                Grid
              </button>
            </div>

            {viewLayout === 'carousel' && filteredItems.length > 0 && (
              <div className="hidden sm:flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => scrollCarousel(-1)}
                  aria-label="Scroll menu left"
                  className="w-8 h-8 rounded-full border border-[#E2DAD0] bg-white hover:bg-[#F2EFEA] flex items-center justify-center text-[#240805] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollCarousel(1)}
                  aria-label="Scroll menu right"
                  className="w-8 h-8 rounded-full border border-[#E2DAD0] bg-white hover:bg-[#F2EFEA] flex items-center justify-center text-[#240805] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Stall Filter Tabs + Search + Veg Filter */}
        <div className="space-y-3 mb-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedStall(-1)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                selectedStall === -1
                  ? 'bg-[#240805] text-white shadow-xs'
                  : 'bg-[#F2EFEA] text-[#5C4742] hover:text-[#240805]'
              }`}
            >
              All Stalls ({menuItems.length})
            </button>

            {STALLS.map((stallName, idx) => {
              const active = selectedStall === idx;
              const count = menuItems.filter((m) => m.stallIndex === idx).length;
              return (
                <button
                  key={stallName}
                  type="button"
                  onClick={() => setSelectedStall(idx)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    active
                      ? 'bg-[#240805] text-white shadow-xs'
                      : 'bg-[#F2EFEA] text-[#5C4742] hover:text-[#240805]'
                  }`}
                >
                  {stallName} ({count})
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-[#7A635C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search dosa, chicken roll, cold coffee..."
                aria-label="Search menu dishes"
                className="w-full pl-9 pr-3 py-2 text-xs bg-[#FAF8F5] border border-[#E5DFD7] rounded-xl text-[#240805] placeholder:text-[#9E8B84] focus:outline-none focus:border-[#F3B249]"
              />
            </div>

            <button
              type="button"
              onClick={() => setVegOnly((prev) => !prev)}
              aria-pressed={vegOnly}
              className={`px-3.5 py-2 text-xs font-bold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                vegOnly
                  ? 'border-[#16A34A] bg-[#ECFDF5] text-[#15803D]'
                  : 'border-[#E5DFD7] bg-[#FAF8F5] text-[#5C4742] hover:text-[#240805]'
              }`}
            >
              Veg only
            </button>
          </div>
        </div>

        {/* Empty State */}
        {filteredItems.length === 0 ? (
          <div className="mt-6 bg-[#FAF8F5] rounded-2xl border border-[#EAE3DA] p-8 text-center">
            <p className="text-sm font-bold text-[#240805]">
              No matching dishes found
            </p>
            <p className="text-xs text-[#5C4742] mt-1">
              Try clearing your search or switching back to all stalls.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedStall(-1);
                setVegOnly(false);
                setSearchQuery('');
              }}
              className="mt-4 px-4 py-2 text-xs font-bold text-white bg-[#240805] hover:bg-[#3A110B] rounded-xl cursor-pointer"
            >
              Show all dishes
            </button>
          </div>
        ) : (
          /* Pop-Out Motion Cards — Horizontal Reel or Full Grid */
          <div
            ref={carouselRef}
            className={
              viewLayout === 'carousel'
                ? 'flex gap-4 overflow-x-auto no-scrollbar pt-16 pb-4 snap-x snap-mandatory scroll-smooth'
                : 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-4 gap-y-16 pt-16 pb-4'
            }
          >
            {filteredItems.map((item, idx) => {
              const qtyInCart = cart[item.id] || 0;
              const isSoldOut = item.outOfStock || item.stock <= 0;
              const isLowStock = !isSoldOut && item.stock <= 5;
              const isHighlighted =
                !isSoldOut &&
                (hoveredCardId === item.id ||
                  qtyInCart > 0 ||
                  spotlightItem?.id === item.id);

              return (
                <motion.article
                  key={item.id}
                  layout="position"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.28,
                    delay: Math.min(idx * 0.04, 0.24),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  onMouseEnter={() => setHoveredCardId(item.id)}
                  onMouseLeave={() =>
                    setHoveredCardId((prev) => (prev === item.id ? null : prev))
                  }
                  className={`group relative flex flex-col justify-between rounded-[28px] px-5 pt-2 pb-5 transition-colors duration-300 ${
                    viewLayout === 'carousel'
                      ? 'w-[255px] sm:w-[270px] shrink-0 snap-start'
                      : 'w-full'
                  } ${
                    isSoldOut
                      ? 'bg-[#EAE7EB] opacity-65'
                      : isHighlighted
                        ? 'bg-[#F3B249] shadow-[0_14px_30px_rgba(243,178,73,0.28)]'
                        : 'bg-[#E2DCE8] hover:bg-[#F3B249]'
                  }`}
                >
                  {/* Floating Overhead Dish Platter + Overlapping Price Circle */}
                  <div className="relative -mt-14 mb-3 flex justify-center">
                    <button
                      type="button"
                      onClick={() => {
                        setIsSpotlightPaused(true);
                        setSpotlightId(item.id);
                      }}
                      aria-label={`Spotlight ${item.name}`}
                      className="relative cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#240805] rounded-full"
                    >
                      <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-full border-4 border-white bg-white shadow-[0_16px_28px_rgba(36,8,5,0.2)] overflow-hidden transition-transform duration-300 ease-out group-hover:-translate-y-2 group-hover:scale-[1.05] group-hover:rotate-2">
                        <DishVisual item={item} className="w-full h-full" />
                      </div>

                      {/* Overlapping Circular Price Badge */}
                      <div
                        className={`absolute -right-3 bottom-1 w-14 h-14 rounded-full border-2 border-white shadow-md flex flex-col items-center justify-center transition-transform duration-300 group-hover:scale-105 ${
                          isHighlighted
                            ? 'bg-white text-[#240805]'
                            : 'bg-white text-[#240805]'
                        }`}
                      >
                        <span className="text-[8px] font-extrabold tracking-wider uppercase text-[#7A635C] leading-none">
                          Price
                        </span>
                        <span className="text-xs font-extrabold tabular-nums leading-tight mt-0.5">
                          ₹{item.price}/-
                        </span>
                      </div>
                    </button>
                  </div>

                  {/* Card Text Hierarchy (matching reference) */}
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-accent-italic text-sm text-[#4A261B]">
                        {STALLS[item.stallIndex] || 'Campus Stall'}
                      </span>

                      <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#3D241E] tabular-nums">
                        <span
                          className={`inline-flex items-center justify-center w-3 h-3 rounded-[2px] border bg-white/80 shrink-0 ${
                            item.isVeg ? 'border-[#16A34A]' : 'border-[#B45309]'
                          }`}
                          aria-hidden="true"
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              item.isVeg ? 'bg-[#16A34A]' : 'bg-[#B45309]'
                            }`}
                          />
                        </span>
                        <span>{item.prepMinutes}m</span>
                      </div>
                    </div>

                    <h3 className="text-xl font-extrabold tracking-tight text-[#240805] leading-tight truncate">
                      {item.name}
                    </h3>

                    <p className="text-xs text-[#3A221B]/90 leading-relaxed line-clamp-3">
                      {item.description}
                    </p>
                  </div>

                  {/* Card Footer: Stock Status + Order Now / Stepper */}
                  <div className="pt-4 mt-2 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[#3D241E] tabular-nums">
                      {isSoldOut
                        ? 'Sold out'
                        : isLowStock
                          ? `Only ${item.stock} left`
                          : item.isVeg
                            ? 'Pure Veg'
                            : 'Fresh grill'}
                    </span>

                    {isSoldOut ? (
                      <span className="px-3 py-1.5 rounded-full text-[11px] font-bold bg-white/60 text-[#6B7280]">
                        Unavailable
                      </span>
                    ) : qtyInCart > 0 ? (
                      <div className="inline-flex items-center rounded-full bg-[#240805] text-white overflow-hidden shadow-xs">
                        <button
                          type="button"
                          onClick={() => onAddToCart(item.id, -1)}
                          aria-label={`Decrease ${item.name} quantity`}
                          className="px-2.5 py-1.5 text-xs font-extrabold hover:bg-[#3E140E] cursor-pointer"
                        >
                          −
                        </button>
                        <span className="px-1.5 text-xs font-extrabold tabular-nums">
                          {qtyInCart}
                        </span>
                        <button
                          type="button"
                          onClick={() => onAddToCart(item.id, 1)}
                          aria-label={`Increase ${item.name} quantity`}
                          className="px-2.5 py-1.5 text-xs font-extrabold hover:bg-[#3E140E] cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAddToCart(item.id, 1)}
                        className={`px-4 py-1.5 rounded-full text-[11px] font-extrabold uppercase tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs ${
                          isHighlighted
                            ? 'bg-[#240805] hover:bg-[#3A110B] text-white'
                            : 'bg-[#F3B249] hover:bg-[#E7A336] text-[#240805]'
                        }`}
                      >
                        Order now
                      </button>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {/* Subtle Organic Wave Footer Accent */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 leading-none pointer-events-none"
        >
          <svg
            viewBox="0 0 1200 44"
            preserveAspectRatio="none"
            className="w-full h-6 fill-[#F2EFEA]"
          >
            <path d="M0,22 C280,44 540,4 860,28 C1040,40 1140,14 1200,18 L1200,44 L0,44 Z" />
          </svg>
        </div>
      </section>

      {/* Mobile-only Sticky Cart Bar */}
      <AnimatePresence>
        {cartCount > 0 && (
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden fixed bottom-4 left-4 right-4 z-20"
          >
            <button
              type="button"
              onClick={onOpenCheckout}
              className="w-full bg-[#240805] hover:bg-[#330D08] text-white border border-[#5A2018] rounded-full px-4 py-3 shadow-xl flex items-center justify-between gap-4 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 font-semibold text-sm tabular-nums">
                <span className="w-7 h-7 rounded-full bg-[#F3B249]/20 text-[#F3B249] flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4" />
                </span>
                <span>
                  {cartCount} item{cartCount > 1 ? 's' : ''} · ₹{cartTotal}
                </span>
              </div>
              <span className="px-3.5 py-1.5 rounded-full bg-[#F3B249] text-[#240805] text-xs font-extrabold whitespace-nowrap">
                Checkout →
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
