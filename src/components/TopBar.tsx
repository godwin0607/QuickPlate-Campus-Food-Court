import { StudentScreen } from '../types/foodcourt';

interface TopBarProps {
  studentScreen: StudentScreen;
  cartCount: number;
  cartTotal: number;
  activeOrderCount: number;
  onNavigateMenu: () => void;
  onNavigateOrders: () => void;
  onPrimaryAction: () => void;
}

export function TopBar({
  studentScreen,
  cartCount,
  cartTotal,
  activeOrderCount,
  onNavigateMenu,
  onNavigateOrders,
  onPrimaryAction,
}: TopBarProps) {
  const isMenuActive = studentScreen === 'menu' || studentScreen === 'checkout';
  const isOrdersActive = studentScreen === 'orders' || studentScreen === 'track';

  const primaryLabel =
    cartCount > 0 ? `View Cart (${cartCount}) · ₹${cartTotal}` : 'Order Food';

  return (
    <header className="sticky top-0 z-30 bg-[#240805] text-[#FFFBF7] border-b border-[#3E140E] shadow-sm">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand logo lockup */}
        <button
          type="button"
          onClick={onNavigateMenu}
          className="flex items-center gap-3 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316]"
        >
          <img
            src="/assets/aistudio/image_f4b679d6.png"
            alt="Food Court logo"
            className="w-10 h-10 rounded-xl object-cover border border-[#4B1912]"
          />
          <span className="text-lg font-extrabold tracking-tight text-white">
            Food Court
          </span>
        </button>

        {/* Zone 2: Clean single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          <button
            type="button"
            onClick={onNavigateMenu}
            className={`py-1.5 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
              isMenuActive
                ? 'border-[#F3B249] text-white font-semibold'
                : 'border-transparent text-[#D6C3BC] hover:text-white'
            }`}
          >
            Menu
          </button>

          <button
            type="button"
            onClick={onNavigateOrders}
            className={`py-1.5 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer tabular-nums ${
              isOrdersActive
                ? 'border-[#F3B249] text-white font-semibold'
                : 'border-transparent text-[#D6C3BC] hover:text-white'
            }`}
          >
            Orders{activeOrderCount > 0 ? ` (${activeOrderCount})` : ''}
          </button>
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onPrimaryAction}
            className="px-5 py-2 text-xs sm:text-sm font-extrabold text-[#240805] bg-[#F3B249] hover:bg-[#E7A336] rounded-full transition-colors whitespace-nowrap shrink-0 tabular-nums cursor-pointer shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3B249]"
          >
            {primaryLabel}
          </button>
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <div className="md:hidden border-t border-[#3E140E] px-4 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar text-xs font-medium">
        <button
          type="button"
          onClick={onNavigateMenu}
          className={`px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 ${
            isMenuActive ? 'bg-[#3E140E] text-[#FF9F1C] font-semibold' : 'text-[#D6C3BC]'
          }`}
        >
          Menu
        </button>
        <button
          type="button"
          onClick={onNavigateOrders}
          className={`px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 tabular-nums ${
            isOrdersActive ? 'bg-[#3E140E] text-[#FF9F1C] font-semibold' : 'text-[#D6C3BC]'
          }`}
        >
          Orders{activeOrderCount > 0 ? ` (${activeOrderCount})` : ''}
        </button>
      </div>
    </header>
  );
}
