import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Clock,
  CreditCard,
  ShoppingBag,
  Smartphone,
  Store,
  Users,
  X,
} from 'lucide-react';
import { formatSlotLabel } from '../data/initialData';
import { MenuItem, Order, PaymentMethod, PickupMode } from '../types/foodcourt';
import { SlotSelector } from './SlotSelector';

interface OrderTraySidebarProps {
  pickupMode: PickupMode;
  onChangePickupMode: (mode: PickupMode) => void;
  slotBookings: number[];
  selectedSlot: number;
  onSelectSlot: (index: number) => void;
  currentWaitMinutes: number;
  menuItems: MenuItem[];
  cart: Record<number, number>;
  cartCount: number;
  cartTotal: number;
  paymentMethod: PaymentMethod;
  groupFriendsCount: number;
  activeOrders: Order[];
  onChangePaymentMethod: (method: PaymentMethod) => void;
  onAddToCart: (itemId: number, delta: number) => void;
  onStartGroupOrder: () => void;
  onConfirmOrder: () => void;
  onTrackOrder: (orderId: number) => void;
}

type PaymentOverlayPhase = 'idle' | 'pin' | 'processing' | 'success';

export function OrderTraySidebar({
  pickupMode,
  onChangePickupMode,
  slotBookings,
  selectedSlot,
  onSelectSlot,
  currentWaitMinutes,
  menuItems,
  cart,
  cartCount,
  cartTotal,
  paymentMethod,
  groupFriendsCount,
  activeOrders,
  onChangePaymentMethod,
  onAddToCart,
  onStartGroupOrder,
  onConfirmOrder,
  onTrackOrder,
}: OrderTraySidebarProps) {
  const [overlayPhase, setOverlayPhase] = useState<PaymentOverlayPhase>('idle');
  const [pin, setPin] = useState('');
  const [txnId, setTxnId] = useState('');
  const timersRef = useRef<number[]>([]);

  const clearPaymentTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearPaymentTimers();
    };
  }, []);

  const cartEntries = Object.entries(cart)
    .map(([idStr, qty]) => {
      const item = menuItems.find((m) => m.id === Number(idStr));
      return item ? { item, qty } : null;
    })
    .filter((entry): entry is { item: MenuItem; qty: number } => entry !== null);

  const startProcessing = () => {
    clearPaymentTimers();
    setOverlayPhase('processing');
    const generatedTxn = String(Math.floor(Math.random() * 9e9 + 1e9));
    setTxnId(generatedTxn);

    const t1 = window.setTimeout(() => {
      setOverlayPhase('success');
      const t2 = window.setTimeout(() => {
        setOverlayPhase('idle');
        setPin('');
        onConfirmOrder();
      }, 1350);
      timersRef.current.push(t2);
    }, 1100);
    timersRef.current.push(t1);
  };

  const handleInitiatePay = () => {
    if (cartEntries.length === 0 || overlayPhase !== 'idle') return;

    if (paymentMethod === 'Counter') {
      startProcessing();
      return;
    }

    setPin('');
    setOverlayPhase('pin');
  };

  const handleKeyPress = (key: string) => {
    if (key === 'close') {
      clearPaymentTimers();
      setOverlayPhase('idle');
      setPin('');
      return;
    }
    if (pin.length >= 4) return;
    if (key === 'back') {
      setPin((prev) => prev.slice(0, -1));
      return;
    }
    const nextPin = pin + key;
    setPin(nextPin);
    if (nextPin.length === 4) {
      const t = window.setTimeout(() => {
        startProcessing();
      }, 220);
      timersRef.current.push(t);
    }
  };

  const paymentOptions: {
    id: PaymentMethod;
    label: string;
    detail: string;
    icon: typeof Smartphone;
  }[] = [
    { id: 'UPI', label: 'UPI', detail: 'Instant', icon: Smartphone },
    { id: 'Card', label: 'Card', detail: '•••• 4417', icon: CreditCard },
    { id: 'Counter', label: 'Counter', detail: 'At pickup', icon: Store },
  ];

  const latestActiveOrder = activeOrders[0];

  return (
    <aside aria-label="Order and pickup tray" className="space-y-4">
      {/* Live Active Ticket Shortcut when an order is in progress */}
      {latestActiveOrder && (
        <button
          type="button"
          onClick={() => onTrackOrder(latestActiveOrder.id)}
          className={`w-full text-left rounded-2xl border p-4 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
            latestActiveOrder.status === 2
              ? 'bg-[#ECFDF5] border-[#16A34A] text-[#065F46]'
              : 'bg-[#240805] border-[#3E140E] text-[#FFFBF7]'
          }`}
        >
          <div className="min-w-0">
            <div className="text-xs font-semibold opacity-80">
              {latestActiveOrder.status === 2
                ? 'Ready for pickup now'
                : latestActiveOrder.status === 1
                  ? 'Kitchen is preparing'
                  : 'Order sent to kitchen'}
            </div>
            <div className="text-sm font-extrabold tabular-nums mt-0.5 truncate">
              Ticket #{latestActiveOrder.id} · Code {latestActiveOrder.otp}
            </div>
          </div>
          <span
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 ${
              latestActiveOrder.status === 2
                ? 'bg-[#16A34A] text-white'
                : 'bg-[#FF9F1C] text-[#240805]'
            }`}
          >
            View ticket
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>
      )}

      {/* Pickup Schedule Panel */}
      <div className="bg-white rounded-[24px] border border-[#EAE3DA] p-4 space-y-3.5 shadow-[0_6px_20px_rgba(36,8,5,0.03)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#D97706]" />
            <h2 className="text-sm font-extrabold text-[#240805]">
              Pickup schedule
            </h2>
          </div>
          <span className="text-xs font-semibold text-[#5C4742] tabular-nums">
            {pickupMode === 'pre'
              ? formatSlotLabel(selectedSlot)
              : `~${currentWaitMinutes} min`}
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Pickup timing"
          className="grid grid-cols-2 gap-1 p-1 bg-[#F2EFEA] rounded-xl"
        >
          <button
            type="button"
            role="tab"
            aria-selected={pickupMode === 'now'}
            onClick={() => onChangePickupMode('now')}
            className={`py-2 px-2.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
              pickupMode === 'now'
                ? 'bg-[#240805] text-white shadow-xs'
                : 'text-[#5C4742] hover:text-[#240805]'
            }`}
          >
            Order now
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={pickupMode === 'pre'}
            onClick={() => onChangePickupMode('pre')}
            className={`py-2 px-2.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
              pickupMode === 'pre'
                ? 'bg-[#240805] text-white shadow-xs'
                : 'text-[#5C4742] hover:text-[#240805]'
            }`}
          >
            Reserve slot
          </button>
        </div>

        {pickupMode === 'pre' ? (
          <SlotSelector
            slotBookings={slotBookings}
            selectedSlot={selectedSlot}
            onSelectSlot={onSelectSlot}
          />
        ) : (
          <p className="text-xs text-[#5C4742] bg-[#F7F4EF] border border-[#EAE3DA] rounded-xl p-3">
            Your order enters the live kitchen queue right away. Current turnaround is{' '}
            <strong className="text-[#240805] tabular-nums">
              ~{currentWaitMinutes} min
            </strong>
            .
          </p>
        )}
      </div>

      {/* Live Tray / Inline Checkout */}
      <div className="bg-white rounded-[24px] border border-[#EAE3DA] p-4 space-y-4 shadow-[0_6px_20px_rgba(36,8,5,0.03)]">
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#F2EFEA]">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-[#D97706]" />
            <h2 className="text-sm font-extrabold text-[#240805]">
              Your tray
            </h2>
          </div>
          <span className="text-xs font-semibold text-[#5C4742] tabular-nums">
            {cartCount} item{cartCount === 1 ? '' : 's'}
          </span>
        </div>

        {cartEntries.length === 0 ? (
          <div className="py-6 text-center space-y-1.5">
            <p className="text-sm font-bold text-[#240805]">Tray is empty</p>
            <p className="text-xs text-[#6B544E]">
              Pick dishes from any stall on the left to build your order.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Items */}
            <div className="divide-y divide-[#F5EFEA] max-h-60 overflow-y-auto pr-1">
              {cartEntries.map(({ item, qty }) => (
                <div
                  key={item.id}
                  className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#240805] truncate">
                      {item.name}
                    </div>
                    <div className="text-[11px] text-[#6B544E] tabular-nums">
                      ₹{item.price} × {qty} = ₹{item.price * qty}
                    </div>
                  </div>

                  <div className="inline-flex items-center border border-[#F97316] rounded-lg overflow-hidden bg-[#FFF4EB] shrink-0">
                    <button
                      type="button"
                      onClick={() => onAddToCart(item.id, -1)}
                      aria-label={`Remove one ${item.name}`}
                      className="px-2 py-1 text-xs font-bold text-[#9A3412] hover:bg-[#FFE6D5] cursor-pointer"
                    >
                      −
                    </button>
                    <span className="px-2 text-xs font-bold text-[#240805] tabular-nums">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => onAddToCart(item.id, 1)}
                      aria-label={`Add one ${item.name}`}
                      className="px-2 py-1 text-xs font-bold text-[#9A3412] hover:bg-[#FFE6D5] cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Group Order */}
            {groupFriendsCount > 0 ? (
              <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-2.5 flex items-center gap-2 text-xs text-[#065F46]">
                <Users className="w-3.5 h-3.5 shrink-0 text-[#059669]" />
                <span>
                  <strong>Riya &amp; Kabir</strong> joined · Shared pickup code
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={onStartGroupOrder}
                className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-[#E6DDD4] bg-[#FBF8F5] hover:bg-[#F5EFEA] text-xs font-semibold text-[#240805] transition-colors cursor-pointer"
              >
                <Users className="w-3.5 h-3.5 text-[#F97316]" />
                Invite friends (group order)
              </button>
            )}

            {/* Compact 3-Column Payment Selector */}
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[#240805]">Pay with</div>
              <div className="grid grid-cols-3 gap-1.5">
                {paymentOptions.map((option) => {
                  const Icon = option.icon;
                  const selected = paymentMethod === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => onChangePaymentMethod(option.id)}
                      className={`flex flex-col items-start gap-1 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        selected
                          ? 'border-[#D97706] bg-[#FEF6E6] ring-1 ring-[#F3B249]'
                          : 'border-[#E6DDD4] bg-white hover:border-[#D0C1B5]'
                      }`}
                    >
                      <Icon
                        className={`w-3.5 h-3.5 shrink-0 ${
                          selected ? 'text-[#9A3412]' : 'text-[#5C4742]'
                        }`}
                      />
                      <div className="min-w-0 w-full">
                        <div className="text-[11px] font-bold text-[#240805] leading-tight">
                          {option.label}
                        </div>
                        <div className="text-[10px] text-[#6B544E] truncate tabular-nums">
                          {option.detail}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Total & Pay CTA */}
            <div className="pt-2.5 border-t border-[#F2EFEA] space-y-3">
              <div className="flex items-center justify-between text-sm font-extrabold text-[#240805]">
                <span>Total</span>
                <span className="tabular-nums text-base">₹{cartTotal}</span>
              </div>

              <button
                type="button"
                onClick={handleInitiatePay}
                className="w-full py-3 px-4 text-sm font-extrabold text-[#240805] bg-[#F3B249] hover:bg-[#E7A336] rounded-full transition-colors tabular-nums cursor-pointer shadow-xs"
              >
                {paymentMethod === 'Counter'
                  ? `Place order · Pay ₹${cartTotal}`
                  : `Pay ₹${cartTotal} via ${paymentMethod}`}
              </button>

              <p className="text-[11px] text-[#7A635C] leading-snug">
                Free cancel before prep starts. Pre-booked orders held 10 min past slot.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Interactive Payment Modal */}
      {overlayPhase !== 'idle' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Payment verification"
          className="fixed inset-0 z-50 bg-[#1B0503]/65 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm bg-white rounded-2xl border border-[#EDE4DC] p-6 text-center shadow-xl">
            {overlayPhase === 'pin' && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-[#6B544E]">
                    Food Court Checkout
                  </span>
                  <button
                    type="button"
                    onClick={() => handleKeyPress('close')}
                    aria-label="Cancel payment"
                    className="p-1 text-[#6B544E] hover:text-[#240805] rounded-lg cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <h3 className="text-lg font-bold text-[#240805]">
                  {paymentMethod === 'Card' ? 'Enter card PIN' : 'Enter UPI PIN'}
                </h3>
                <p className="text-xs text-[#6B544E] mt-1 tabular-nums">
                  Paying ₹{cartTotal} to Campus Food Court
                </p>

                <div className="flex items-center justify-center gap-3 my-5">
                  {[0, 1, 2, 3].map((idx) => (
                    <span
                      key={idx}
                      className={`w-3.5 h-3.5 rounded-full border-2 transition-colors ${
                        idx < pin.length
                          ? 'bg-[#240805] border-[#240805]'
                          : 'border-[#B6A59D]'
                      }`}
                    />
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'close', '0', 'back'].map(
                    (k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => handleKeyPress(k)}
                        className="py-3.5 rounded-xl bg-[#F5EFEA] hover:bg-[#EAE0D7] text-lg font-semibold text-[#240805] transition-colors cursor-pointer"
                      >
                        {k === 'close' ? '✕' : k === 'back' ? '⌫' : k}
                      </button>
                    )
                  )}
                </div>
              </div>
            )}

            {overlayPhase === 'processing' && (
              <div className="py-6 space-y-3">
                <div className="w-11 h-11 mx-auto rounded-full border-4 border-[#EDE4DC] border-t-[#F97316] animate-spin" />
                <h3 className="text-base font-bold text-[#240805]">
                  Processing payment…
                </h3>
                <p className="text-xs text-[#6B544E]">
                  Confirming with {paymentMethod}. Please wait.
                </p>
              </div>
            )}

            {overlayPhase === 'success' && (
              <div className="py-5 space-y-2.5">
                <svg
                  width="76"
                  height="76"
                  viewBox="0 0 80 80"
                  className="mx-auto"
                  aria-hidden="true"
                >
                  <circle cx="40" cy="40" r="36" fill="#16A34A" />
                  <path
                    className="animate-check-draw"
                    d="M24 41l11 11 21-23"
                    stroke="#FFFFFF"
                    strokeWidth="7"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <h3 className="text-lg font-extrabold text-[#240805]">
                  Payment successful
                </h3>
                <p className="text-xs text-[#6B544E] font-mono tabular-nums">
                  ₹{cartTotal} ·{' '}
                  {paymentMethod === 'Counter' ? 'Pay at counter' : `Txn ${txnId}`}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
