import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  CreditCard,
  Smartphone,
  Store,
  Users,
  X,
} from 'lucide-react';
import { formatSlotLabel } from '../data/initialData';
import { MenuItem, PaymentMethod, PickupMode } from '../types/foodcourt';

interface CheckoutViewProps {
  pickupMode: PickupMode;
  selectedSlot: number;
  currentWaitMinutes: number;
  menuItems: MenuItem[];
  cart: Record<number, number>;
  cartTotal: number;
  paymentMethod: PaymentMethod;
  groupFriendsCount: number;
  onChangePaymentMethod: (method: PaymentMethod) => void;
  onAddToCart: (itemId: number, delta: number) => void;
  onStartGroupOrder: () => void;
  onBackToMenu: () => void;
  onConfirmOrder: () => void;
}

type PaymentOverlayPhase = 'idle' | 'pin' | 'processing' | 'success';

export function CheckoutView({
  pickupMode,
  selectedSlot,
  currentWaitMinutes,
  menuItems,
  cart,
  cartTotal,
  paymentMethod,
  groupFriendsCount,
  onChangePaymentMethod,
  onAddToCart,
  onStartGroupOrder,
  onBackToMenu,
  onConfirmOrder,
}: CheckoutViewProps) {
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
      }, 1400);
      timersRef.current.push(t2);
    }, 1200);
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
    {
      id: 'UPI',
      label: 'UPI Instant Pay',
      detail: 'GPay, PhonePe, Paytm',
      icon: Smartphone,
    },
    {
      id: 'Card',
      label: 'Debit / Credit Card',
      detail: 'Visa ending •••• 4417',
      icon: CreditCard,
    },
    {
      id: 'Counter',
      label: 'Pay at Counter',
      detail: 'Cash or QR at pickup',
      icon: Store,
    },
  ];

  return (
    <div className="space-y-5 pb-12">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToMenu}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5C4742] hover:text-[#240805] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to menu
        </button>
      </div>

      <h1 className="text-2xl font-extrabold tracking-tight text-[#240805]">
        Your order
      </h1>

      {cartEntries.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#EDE4DC] p-8 text-center space-y-3">
          <p className="text-base font-bold text-[#240805]">Your cart is empty</p>
          <p className="text-sm text-[#5C4742]">
            Add dishes from South Tiffin, Wok &amp; Roll, or Sip &amp; Snack to place an order.
          </p>
          <button
            type="button"
            onClick={onBackToMenu}
            className="mt-2 px-5 py-2.5 text-sm font-extrabold text-[#240805] bg-[#F3B249] hover:bg-[#E7A336] rounded-full transition-colors cursor-pointer"
          >
            Browse menu
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Itemized Cart List */}
          <div className="bg-white rounded-2xl border border-[#EDE4DC] divide-y divide-[#F5EFEA]">
            {cartEntries.map(({ item, qty }) => (
              <div
                key={item.id}
                className="p-4 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="font-bold text-sm text-[#240805] truncate">
                    {item.name}
                  </div>
                  <div className="text-xs text-[#6B544E] tabular-nums mt-0.5">
                    ₹{item.price} each · Subtotal ₹{item.price * qty}
                  </div>
                </div>

                <div className="inline-flex items-center border border-[#F97316] rounded-xl overflow-hidden bg-[#FFF4EB] shrink-0">
                  <button
                    type="button"
                    onClick={() => onAddToCart(item.id, -1)}
                    aria-label={`Remove one ${item.name}`}
                    className="px-3 py-1.5 text-sm font-bold text-[#9A3412] hover:bg-[#FFE6D5] cursor-pointer"
                  >
                    −
                  </button>
                  <span className="px-2.5 text-sm font-bold text-[#240805] tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => onAddToCart(item.id, 1)}
                    aria-label={`Add one ${item.name}`}
                    className="px-3 py-1.5 text-sm font-bold text-[#9A3412] hover:bg-[#FFE6D5] cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Group Order Action & Banner */}
          {groupFriendsCount > 0 ? (
            <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-3.5 flex items-center gap-3 text-sm text-[#065F46]">
              <Users className="w-4 h-4 shrink-0 text-[#059669]" />
              <span>
                <strong>Riya and Kabir</strong> joined your table. One shared pickup code for everyone.
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={onStartGroupOrder}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-[#E6DDD4] bg-white hover:bg-[#FBF8F5] text-sm font-semibold text-[#240805] transition-colors cursor-pointer"
            >
              <Users className="w-4 h-4 text-[#F97316]" />
              Start group order with friends
            </button>
          )}

          {/* Pickup Timing Summary */}
          <div className="bg-white rounded-2xl border border-[#EDE4DC] p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-sm text-[#5C4742]">
              <Clock className="w-4 h-4 text-[#F97316]" />
              <span>Pickup timing</span>
            </div>
            <span className="text-sm font-bold text-[#240805] tabular-nums">
              {pickupMode === 'pre'
                ? `${formatSlotLabel(selectedSlot)} slot`
                : `As soon as ready (~${currentWaitMinutes} min)`}
            </span>
          </div>

          {/* Payment Methods */}
          <div className="space-y-2.5">
            <h2 className="text-sm font-bold text-[#240805]">Payment method</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {paymentOptions.map((option) => {
                const Icon = option.icon;
                const selected = paymentMethod === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => onChangePaymentMethod(option.id)}
                    className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      selected
                        ? 'border-[#F97316] bg-[#FFF5EC] ring-1 ring-[#F97316]'
                        : 'border-[#E6DDD4] bg-white hover:border-[#D0C1B5]'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        selected
                          ? 'bg-[#240805] text-[#FF9F1C]'
                          : 'bg-[#F5EFEA] text-[#5C4742]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#240805] truncate">
                        {option.label}
                      </div>
                      <div className="text-xs text-[#6B544E] truncate tabular-nums">
                        {option.detail}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Total Breakdown */}
          <div className="bg-white rounded-2xl border border-[#EDE4DC] p-4 space-y-2 text-sm">
            <div className="flex items-center justify-between text-[#5C4742]">
              <span>Subtotal</span>
              <span className="tabular-nums">₹{cartTotal}</span>
            </div>
            <div className="flex items-center justify-between text-[#5C4742]">
              <span>Platform &amp; packaging fee</span>
              <span className="text-[#16A34A] font-semibold">Free</span>
            </div>
            <div className="pt-2 border-t border-[#F5EFEA] flex items-center justify-between text-base font-extrabold text-[#240805]">
              <span>Total payable</span>
              <span className="tabular-nums">₹{cartTotal}</span>
            </div>
          </div>

          <p className="text-xs text-[#6B544E] leading-relaxed">
            Free cancellation until the kitchen starts preparing your order. Pre-booked orders are held for 10 minutes past the slot window.
          </p>

          <button
            type="button"
            onClick={handleInitiatePay}
            className="w-full py-3.5 px-6 text-base font-extrabold text-[#240805] bg-[#F3B249] hover:bg-[#E7A336] rounded-full transition-colors tabular-nums cursor-pointer shadow-sm"
          >
            {paymentMethod === 'Counter'
              ? `Place order · Pay ₹${cartTotal} at counter`
              : `Pay ₹${cartTotal} via ${paymentMethod}`}
          </button>
        </div>
      )}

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
    </div>
  );
}
