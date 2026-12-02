import { ArrowLeft, Check, Star, XCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { formatSlotLabel } from '../data/initialData';
import { Order } from '../types/foodcourt';
import { buildQrMatrix } from '../utils/qrAndAudio';

interface OrderTrackingViewProps {
  mode: 'track' | 'orders';
  orders: Order[];
  selectedOrderId: number | null;
  onSelectOrder: (orderId: number) => void;
  onBackToOrders: () => void;
  onBackToMenu: () => void;
  onCancelOrder: (orderId: number) => void;
  onConfirmPickup: (orderId: number) => void;
  onRateOrder: (orderId: number, stars: number) => void;
}

const STATUS_LABELS = [
  'Order received',
  'Being prepared',
  'Ready for pickup!',
  'Picked up',
] as const;

const SHORT_STATUS_LABELS = ['Received', 'Preparing', 'Ready', 'Done'] as const;

export function OrderTrackingView({
  mode,
  orders,
  selectedOrderId,
  onSelectOrder,
  onBackToOrders,
  onBackToMenu,
  onCancelOrder,
  onConfirmPickup,
  onRateOrder,
}: OrderTrackingViewProps) {
  if (mode === 'orders') {
    return (
      <div className="space-y-4 pb-12">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#240805]">
            Your orders
          </h1>
          <button
            type="button"
            onClick={onBackToMenu}
            className="text-sm font-semibold text-[#C2410C] hover:underline cursor-pointer"
          >
            + New order
          </button>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#EDE4DC] p-8 text-center space-y-3">
            <p className="text-base font-bold text-[#240805]">No orders yet</p>
            <p className="text-sm text-[#5C4742]">
              Place an order from the menu to get your live pickup ticket and QR code.
            </p>
            <button
              type="button"
              onClick={onBackToMenu}
              className="mt-2 px-5 py-2.5 text-sm font-bold text-white bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] rounded-xl cursor-pointer"
            >
              Explore menu
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => {
              const statusColors = [
                'text-[#1D4ED8] bg-[#EFF6FF]',
                'text-[#B45309] bg-[#FEF3C7]',
                'text-[#15803D] bg-[#DCFCE7]',
                'text-[#4B5563] bg-[#F3F4F6]',
              ][order.status];

              return (
                <motion.button
                  key={order.id}
                  type="button"
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.15 }}
                  onClick={() => onSelectOrder(order.id)}
                  className="w-full text-left bg-white rounded-2xl border border-[#EDE4DC] hover:border-[#D0C1B5] p-4 flex items-center justify-between gap-4 transition-colors cursor-pointer"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#240805] tabular-nums">
                      <span>Order #{order.id}</span>
                      <span aria-hidden="true">·</span>
                      <span>₹{order.total}</span>
                      {order.isGroupOrder && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-xs font-medium text-[#047857]">Group</span>
                        </>
                      )}
                    </div>
                    <p className="text-xs text-[#5C4742] truncate">
                      {order.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
                    </p>
                    <p className="text-[11px] text-[#7A635C] tabular-nums">
                      {order.slotIndex !== null
                        ? `Slot ${formatSlotLabel(order.slotIndex)}`
                        : 'ASAP pickup'}{' '}
                      · Code {order.otp}
                    </p>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${statusColors}`}
                  >
                    {SHORT_STATUS_LABELS[order.status]}
                  </span>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  const order = orders.find((o) => o.id === selectedOrderId) || orders[0];

  if (!order) {
    return (
      <div className="bg-white rounded-2xl border border-[#EDE4DC] p-8 text-center space-y-3">
        <p className="text-base font-bold text-[#240805]">No active order</p>
        <button
          type="button"
          onClick={onBackToMenu}
          className="px-5 py-2.5 text-sm font-bold text-white bg-gradient-to-r from-[#F97316] to-[#EA580C] rounded-xl cursor-pointer"
        >
          Back to menu
        </button>
      </div>
    );
  }

  const qrCells = buildQrMatrix(order.otp);
  const estRemaining = Math.max(
    1,
    Math.round((order.prepMinutes * (2 - order.status)) / 2 + 2)
  );
  const isReady = order.status === 2;
  const stageAccent = ['#2563EB', '#F97316', '#16A34A', '#16A34A'][order.status];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className={`space-y-5 rounded-2xl transition-colors duration-300 pb-10 ${
        isReady ? 'bg-[#ECFDF5] p-4 sm:p-5 border border-[#A7F3D0]' : ''
      }`}
    >
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToOrders}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5C4742] hover:text-[#240805] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          All orders
        </button>

        {order.status === 0 && (
          <button
            type="button"
            onClick={() => onCancelOrder(order.id)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DC2626] hover:underline cursor-pointer"
          >
            <XCircle className="w-3.5 h-3.5" />
            Cancel order
          </button>
        )}
      </div>

      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#240805]">
          {STATUS_LABELS[order.status]}
        </h1>
        <p className="text-sm text-[#5C4742] mt-1 tabular-nums">
          {order.status < 2
            ? `Estimated ready in about ${estRemaining} min`
            : order.status === 2
              ? 'Show this digital ticket and 4-digit code at the pickup counter.'
              : 'Order handed over. Enjoy your meal.'}
        </p>
      </div>

      {/* 3-Step Progress Bar */}
      <div className="bg-white rounded-2xl border border-[#EDE4DC] p-4">
        <div className="grid grid-cols-3 gap-2">
          {['Received', 'Preparing', 'Ready'].map((label, idx) => {
            const reached = order.status >= idx;
            const completed = order.status > idx || order.status === 3;
            return (
              <div key={label} className="text-center space-y-1.5">
                <div
                  style={{
                    backgroundColor: reached ? stageAccent : '#EDE4DC',
                  }}
                  className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                    reached ? 'text-white' : 'text-[#6B544E]'
                  }`}
                >
                  {completed ? <Check className="w-4 h-4" /> : idx + 1}
                </div>
                <div
                  className={`text-xs ${
                    reached ? 'font-bold text-[#240805]' : 'text-[#6B544E]'
                  }`}
                >
                  {label}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Digital Pickup Ticket */}
      <div
        className={`bg-white rounded-2xl border-2 border-dashed p-6 text-center space-y-4 ${
          isReady
            ? 'border-[#16A34A] animate-ready-glow'
            : 'border-[#D8C9BE]'
        }`}
      >
        <div>
          <div className="text-xs font-medium text-[#6B544E]">Order number</div>
          <div className="text-5xl font-extrabold tracking-tight text-[#240805] tabular-nums mt-1">
            #{order.id}
          </div>
        </div>

        <div className="flex justify-center">
          <div className="p-3 bg-white border border-[#EDE4DC] rounded-xl inline-block">
            <svg
              viewBox="0 0 102 102"
              width="132"
              height="132"
              role="img"
              aria-label={`Pickup QR code for order ${order.id}`}
            >
              {qrCells.map((cell) => (
                <rect
                  key={`${cell.x}-${cell.y}`}
                  x={cell.x * 6}
                  y={cell.y * 6}
                  width="6"
                  height="6"
                  fill="#240805"
                />
              ))}
            </svg>
          </div>
        </div>

        <div>
          <div className="text-xs font-medium text-[#6B544E]">Pickup code</div>
          <div className="font-mono text-3xl font-bold tracking-[0.25em] text-[#240805] mt-1 pl-2 tabular-nums">
            {order.otp}
          </div>
        </div>

        <div className="pt-3 border-t border-[#F5EFEA] text-xs text-[#5C4742] space-y-1 tabular-nums">
          <div className="font-semibold text-[#240805]">
            {order.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
          </div>
          <div>
            {order.slotIndex !== null
              ? `Slot ${formatSlotLabel(order.slotIndex)}`
              : 'Order now'}{' '}
            · Paid ₹{order.total} ({order.paymentMethod})
          </div>
        </div>
      </div>

      {/* Confirm Pickup when Ready */}
      {order.status === 2 && (
        <button
          type="button"
          onClick={() => onConfirmPickup(order.id)}
          className="w-full py-3 px-4 text-sm font-bold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-xl transition-colors cursor-pointer"
        >
          Confirm pickup &amp; collect meal
        </button>
      )}

      {/* Post-Pickup Rating */}
      {order.status === 3 && (
        <div className="bg-white rounded-2xl border border-[#EDE4DC] p-5 text-center space-y-2.5">
          <div className="text-sm font-bold text-[#240805]">
            {order.rating ? `You rated this meal ${order.rating}/5` : 'Rate your meal'}
          </div>
          <div className="flex items-center justify-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => {
              const filled = (order.rating || 0) >= star;
              return (
                <button
                  key={star}
                  type="button"
                  onClick={() => onRateOrder(order.id, star)}
                  aria-label={`Rate ${star} stars`}
                  className="p-1.5 rounded-lg hover:bg-[#FEF3C7] transition-colors cursor-pointer"
                >
                  <Star
                    className={`w-6 h-6 ${
                      filled
                        ? 'fill-[#F59E0B] text-[#F59E0B]'
                        : 'text-[#D8C9BE]'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </motion.div>
  );
}
