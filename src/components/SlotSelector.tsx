import { ArrowRight, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  SLOT_CAPACITY,
  formatSlotLabel,
  formatSlotShort,
  getSlotEstimatedWait,
  getSlotLoadLevel,
} from '../data/initialData';

interface SlotSelectorProps {
  slotBookings: number[];
  selectedSlot: number;
  onSelectSlot: (index: number) => void;
}

export function SlotSelector({
  slotBookings,
  selectedSlot,
  onSelectSlot,
}: SlotSelectorProps) {
  const selectedLevel = getSlotLoadLevel(slotBookings[selectedSlot] ?? 0);

  const recommendedSlotIndex =
    selectedLevel !== 'low'
      ? slotBookings.findIndex(
          (booked, idx) => idx > selectedSlot && getSlotLoadLevel(booked) === 'low'
        )
      : -1;

  const waitSaved =
    recommendedSlotIndex > -1
      ? Math.max(
          2,
          getSlotEstimatedWait(slotBookings[selectedSlot]) -
            getSlotEstimatedWait(slotBookings[recommendedSlotIndex])
        )
      : 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-[#5C4742]">
        <span className="font-semibold text-[#240805]">
          15-minute pickup slots
        </span>
        <span className="tabular-nums">
          Max {SLOT_CAPACITY}/slot
        </span>
      </div>

      {/* 3-Column Time Slot Matrix */}
      <div className="grid grid-cols-3 gap-2">
        {slotBookings.map((booked, index) => {
          const level = getSlotLoadLevel(booked);
          const isSelected = selectedSlot === index;
          const remaining = Math.max(0, SLOT_CAPACITY - booked);
          const fillPercent = Math.min(100, Math.round((booked / SLOT_CAPACITY) * 100));

          const statusMeta = {
            low: {
              bar: 'bg-[#16A34A]',
              label: 'Open',
              text: 'text-[#15803D]',
            },
            busy: {
              bar: 'bg-[#D97706]',
              label: 'Busy',
              text: 'text-[#B45309]',
            },
            almost_full: {
              bar: 'bg-[#DC2626]',
              label: 'Filling',
              text: 'text-[#B91C1C]',
            },
            full: {
              bar: 'bg-[#9CA3AF]',
              label: 'Full',
              text: 'text-[#6B7280]',
            },
          }[level];

          return (
            <button
              key={index}
              type="button"
              disabled={level === 'full'}
              onClick={() => onSelectSlot(index)}
              className={`rounded-xl border p-2 text-left transition-all duration-150 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                isSelected
                  ? 'border-[#F97316] bg-[#FFF5EC] ring-1 ring-[#F97316]'
                  : 'border-[#E6DDD4] bg-white hover:border-[#D0C1B5]'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-extrabold text-[#240805] tabular-nums whitespace-nowrap">
                  {formatSlotShort(index)}
                </span>
                <span className={`text-[10px] font-semibold whitespace-nowrap ${statusMeta.text}`}>
                  {statusMeta.label}
                </span>
              </div>

              <div className="mt-1.5 h-1 w-full rounded-full bg-[#F1EAE4] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${statusMeta.bar}`}
                  style={{ width: `${fillPercent}%` }}
                />
              </div>

              <div className="text-[10px] text-[#6B544E] tabular-nums mt-1 whitespace-nowrap">
                {level === 'full' ? '0 left' : `${remaining} left`}
              </div>
            </button>
          );
        })}
      </div>

      {/* Smart Wait-Saving Nudge */}
      <AnimatePresence>
        {recommendedSlotIndex > -1 && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="flex items-center justify-between gap-2.5 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-2.5 text-xs text-[#065F46]"
          >
            <div className="flex items-start gap-2 min-w-0">
              <Sparkles className="w-3.5 h-3.5 shrink-0 text-[#059669] mt-0.5" />
              <span className="leading-snug">
                Switch to{' '}
                <strong className="font-bold">
                  {formatSlotLabel(recommendedSlotIndex)}
                </strong>{' '}
                to save ~<strong className="tabular-nums">{waitSaved} min</strong>.
              </span>
            </div>
            <button
              type="button"
              onClick={() => onSelectSlot(recommendedSlotIndex)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold bg-white text-[#047857] border border-[#6EE7B7] hover:bg-[#D1FAE5] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Switch
              <ArrowRight className="w-3 h-3" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
