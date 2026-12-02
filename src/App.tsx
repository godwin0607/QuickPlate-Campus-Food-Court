import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bell, X } from 'lucide-react';
import { CheckoutView } from './components/CheckoutView';
import { OrderTrackingView } from './components/OrderTrackingView';
import { OrderTraySidebar } from './components/OrderTraySidebar';
import { StudentPortal } from './components/StudentPortal';
import { TopBar } from './components/TopBar';
import {
  INITIAL_MENU_ITEMS,
  INITIAL_SLOT_BOOKINGS,
  SLOT_CAPACITY,
} from './data/initialData';
import {
  MenuItem,
  NotificationBanner,
  Order,
  OrderStatus,
  PaymentMethod,
  PickupMode,
  StudentScreen,
} from './types/foodcourt';
import { playToneBeep } from './utils/qrAndAudio';

function cloneMenu(): MenuItem[] {
  return INITIAL_MENU_ITEMS.map((item) => ({ ...item }));
}

export default function App() {
  const [studentScreen, setStudentScreen] = useState<StudentScreen>('menu');
  const [pickupMode, setPickupMode] = useState<PickupMode>('pre');
  const [selectedSlot, setSelectedSlot] = useState(4);
  const [slotBookings, setSlotBookings] = useState<number[]>(() => [
    ...INITIAL_SLOT_BOOKINGS,
  ]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(cloneMenu);
  const [cart, setCart] = useState<Record<number, number>>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [orders, setOrders] = useState<Order[]>([]);
  const [nextOrderId, setNextOrderId] = useState(42);
  const [walkInLoad, setWalkInLoad] = useState(6);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [groupFriendsCount, setGroupFriendsCount] = useState(0);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [banner, setBanner] = useState<NotificationBanner | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const bannerTimerRef = useRef<number | null>(null);
  const groupTimerRef = useRef<number | null>(null);
  const notifiedReadyOrdersRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
      if (groupTimerRef.current) window.clearTimeout(groupTimerRef.current);
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2600);
  }, []);

  const showNotification = useCallback((title: string, message: string) => {
    setBanner({ id: Date.now(), title, message });
    playToneBeep(880, 0.16);
    if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = window.setTimeout(() => {
      setBanner(null);
    }, 4800);
  }, []);

  const cartCount = useMemo(
    () => Object.values(cart).reduce((sum, qty) => sum + qty, 0),
    [cart]
  );

  const cartTotal = useMemo(() => {
    return Object.entries(cart).reduce((sum, [idStr, qty]) => {
      const item = menuItems.find((m) => m.id === Number(idStr));
      return sum + (item ? item.price * qty : 0);
    }, 0);
  }, [cart, menuItems]);

  const activeOrders = useMemo(
    () => orders.filter((o) => o.status < 3),
    [orders]
  );

  const currentWaitMinutes = useMemo(() => {
    const activePrep = orders
      .filter((o) => o.status < 2)
      .reduce((sum, o) => sum + o.prepMinutes, 0);
    return Math.round(3 + walkInLoad * 0.6 + activePrep / 2);
  }, [orders, walkInLoad]);

  // Live background queue & wait-time ticker
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setWalkInLoad((prev) =>
        Math.max(2, Math.min(20, prev + Math.round(Math.random() * 4 - 2.2)))
      );

      setOrders((prevOrders) => {
        let changed = false;
        const nextOrders = prevOrders.map((order) => {
          if (order.status > 1) return order;
          changed = true;
          const nextAge = order.ageSeconds + 3;
          let nextStatus: OrderStatus = order.status;

          if (order.status === 0 && nextAge >= 4) {
            nextStatus = 1;
          } else if (
            order.status === 1 &&
            nextAge >= 4 + Math.min(14, order.prepMinutes * 1.4)
          ) {
            nextStatus = 2;
          }

          return {
            ...order,
            ageSeconds: nextAge,
            status: nextStatus,
          };
        });

        return changed ? nextOrders : prevOrders;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, []);

  // Notify when an order transitions to Ready (status === 2)
  useEffect(() => {
    for (const order of orders) {
      if (order.status === 2 && !notifiedReadyOrdersRef.current.has(order.id)) {
        notifiedReadyOrdersRef.current.add(order.id);
        showNotification(
          `Order #${order.id} is ready`,
          `Show pickup code ${order.otp} at the counter.`
        );
      }
    }
  }, [orders, showNotification]);

  const handleAddToCart = useCallback(
    (itemId: number, delta: number) => {
      const target = menuItems.find((m) => m.id === itemId);
      if (!target) return;

      setCart((prev) => {
        const currentQty = prev[itemId] || 0;
        const nextQty = currentQty + delta;

        if (nextQty <= 0) {
          const copy = { ...prev };
          delete copy[itemId];
          return copy;
        }

        if (target.outOfStock || target.stock <= 0) {
          showToast(`${target.name} is sold out`);
          return prev;
        }

        if (nextQty > target.stock) {
          showToast(`Only ${target.stock} ${target.name} left`);
          return prev;
        }

        return { ...prev, [itemId]: nextQty };
      });
    },
    [menuItems, showToast]
  );

  const handleReorderPreset = useCallback(() => {
    const dosa = menuItems.find((m) => m.id === 1);
    const coffee = menuItems.find((m) => m.id === 6);
    if (!dosa || !coffee) return;

    if (dosa.outOfStock || dosa.stock < 1 || coffee.outOfStock || coffee.stock < 1) {
      showToast('One of the combo items is currently sold out');
      return;
    }

    const dosaInCart = cart[1] || 0;
    const coffeeInCart = cart[6] || 0;
    if (dosaInCart >= dosa.stock && coffeeInCart >= coffee.stock) {
      showToast('Max available combo quantity already in your tray');
      return;
    }

    setCart((prev) => ({
      ...prev,
      1: Math.min(dosa.stock, (prev[1] || 0) + 1),
      6: Math.min(coffee.stock, (prev[6] || 0) + 1),
    }));
    showToast('Added Masala Dosa + Filter Coffee to tray');
  }, [cart, menuItems, showToast]);

  const handleStartGroupOrder = useCallback(() => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    showToast('Group invite link copied');

    if (groupTimerRef.current) window.clearTimeout(groupTimerRef.current);
    groupTimerRef.current = window.setTimeout(() => {
      setGroupFriendsCount(2);
      const coldCoffee = menuItems.find((m) => m.id === 7);
      if (coldCoffee && !coldCoffee.outOfStock && coldCoffee.stock > 0) {
        setCart((prev) => ({
          ...prev,
          7: Math.min(coldCoffee.stock, (prev[7] || 0) + 1),
        }));
      }
      showNotification(
        'Group table updated',
        'Riya added Cold Coffee to your shared tray.'
      );
    }, 1200);
  }, [menuItems, showNotification, showToast]);

  const handleConfirmOrder = useCallback(() => {
    const orderedItems = Object.entries(cart)
      .map(([idStr, qty]) => {
        const item = menuItems.find((m) => m.id === Number(idStr));
        if (!item) return null;
        return {
          id: item.id,
          name: item.name,
          price: item.price,
          prepMinutes: item.prepMinutes,
          isVeg: item.isVeg,
          stallIndex: item.stallIndex,
          qty,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    if (orderedItems.length === 0) return;

    const totalAmount = orderedItems.reduce(
      (sum, item) => sum + item.price * item.qty,
      0
    );

    // Deduct stock
    setMenuItems((prevItems) =>
      prevItems.map((item) => {
        const bought = orderedItems.find((o) => o.id === item.id);
        if (!bought) return item;
        const nextStock = Math.max(0, item.stock - bought.qty);
        return { ...item, stock: nextStock };
      })
    );

    // Prevent any pending group invite callback from mutating the fresh post-checkout cart
    if (groupTimerRef.current) {
      window.clearTimeout(groupTimerRef.current);
      groupTimerRef.current = null;
    }

    // Increment booked slot capacity if pre-booked and advance away from newly full slot
    const slotUsed =
      pickupMode === 'pre' && (slotBookings[selectedSlot] ?? 0) < SLOT_CAPACITY
        ? selectedSlot
        : null;
    if (slotUsed !== null) {
      const nextBookings = slotBookings.map((count, idx) =>
        idx === slotUsed ? Math.min(SLOT_CAPACITY, count + 1) : count
      );
      setSlotBookings(nextBookings);

      if (nextBookings[slotUsed] >= SLOT_CAPACITY) {
        const nextOpenAfter = nextBookings.findIndex(
          (count, idx) => idx > slotUsed && count < SLOT_CAPACITY
        );
        const nextOpenAny =
          nextOpenAfter !== -1
            ? nextOpenAfter
            : nextBookings.findIndex((count) => count < SLOT_CAPACITY);
        if (nextOpenAny !== -1) {
          setSelectedSlot(nextOpenAny);
        } else {
          setPickupMode('now');
        }
      }
    }

    const otp = String(Math.floor(Math.random() * 9000 + 1000));
    const maxPrep = Math.max(...orderedItems.map((i) => i.prepMinutes));
    const newId = nextOrderId;

    const newOrder: Order = {
      id: newId,
      items: orderedItems,
      total: totalAmount,
      slotIndex: slotUsed,
      paymentMethod,
      status: 0,
      ageSeconds: 0,
      otp,
      prepMinutes: maxPrep,
      createdAt: Date.now(),
      customerName: 'Student',
      isGroupOrder: groupFriendsCount > 0,
    };

    setNextOrderId((prev) => prev + 1);
    setOrders((prev) => [newOrder, ...prev]);
    setCart({});
    setGroupFriendsCount(0);
    setSelectedOrderId(newId);
    setStudentScreen('track');
    playToneBeep(760, 0.14);
  }, [
    cart,
    groupFriendsCount,
    menuItems,
    nextOrderId,
    paymentMethod,
    pickupMode,
    selectedSlot,
    slotBookings,
  ]);

  const handleCancelOrder = useCallback(
    (orderId: number) => {
      const target = orders.find((o) => o.id === orderId);
      if (!target || target.status !== 0) {
        showToast('Kitchen has already started preparing this order');
        return;
      }

      setMenuItems((prev) =>
        prev.map((item) => {
          const ordered = target.items.find((i) => i.id === item.id);
          return ordered ? { ...item, stock: item.stock + ordered.qty } : item;
        })
      );

      if (target.slotIndex !== null) {
        setSlotBookings((prev) =>
          prev.map((count, idx) =>
            idx === target.slotIndex ? Math.max(0, count - 1) : count
          )
        );
      }

      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      setSelectedOrderId(null);
      setStudentScreen('orders');
      showToast(`Order #${orderId} canceled`);
    },
    [orders, showToast]
  );

  const handleConfirmPickup = useCallback(
    (orderId: number) => {
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status: 3 } : order
        )
      );
      showToast(`Order #${orderId} picked up. Enjoy your meal!`);
    },
    [showToast]
  );

  const handleRateOrder = useCallback(
    (orderId: number, stars: number) => {
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, rating: stars } : order
        )
      );
      showToast(`Thanks for rating ${stars}/5`);
    },
    [showToast]
  );

  const handleTopBarPrimaryAction = () => {
    if (cartCount > 0) {
      setStudentScreen('checkout');
      return;
    }
    setStudentScreen('menu');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F2EFEA] text-[#240805]">
      <TopBar
        studentScreen={studentScreen}
        cartCount={cartCount}
        cartTotal={cartTotal}
        activeOrderCount={activeOrders.length}
        onNavigateMenu={() => setStudentScreen('menu')}
        onNavigateOrders={() => setStudentScreen('orders')}
        onPrimaryAction={handleTopBarPrimaryAction}
      />

      {/* Live Notification Banner */}
      {banner && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 right-4 sm:right-6 z-40 w-[calc(100%-2rem)] max-w-sm bg-[#240805] text-white rounded-2xl p-4 shadow-xl border border-[#4B1912] flex items-start gap-3"
        >
          <div className="w-8 h-8 rounded-lg bg-[#FF9F1C] text-[#240805] flex items-center justify-center shrink-0">
            <Bell className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-bold">{banner.title}</div>
            <div className="text-xs text-[#DFCFC7] mt-0.5">{banner.message}</div>
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            aria-label="Dismiss notification"
            className="text-[#D6C3BC] hover:text-white p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Content Workspace */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {studentScreen === 'menu' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8">
              <StudentPortal
                currentWaitMinutes={currentWaitMinutes}
                pickupMode={pickupMode}
                onChangePickupMode={setPickupMode}
                slotBookings={slotBookings}
                selectedSlot={selectedSlot}
                onSelectSlot={setSelectedSlot}
                menuItems={menuItems}
                cart={cart}
                cartCount={cartCount}
                cartTotal={cartTotal}
                onAddToCart={handleAddToCart}
                onReorderPreset={handleReorderPreset}
                onOpenCheckout={() => setStudentScreen('checkout')}
              />
            </div>

            <div className="hidden lg:block lg:col-span-4 lg:sticky lg:top-22">
              <OrderTraySidebar
                pickupMode={pickupMode}
                onChangePickupMode={setPickupMode}
                slotBookings={slotBookings}
                selectedSlot={selectedSlot}
                onSelectSlot={setSelectedSlot}
                currentWaitMinutes={currentWaitMinutes}
                menuItems={menuItems}
                cart={cart}
                cartCount={cartCount}
                cartTotal={cartTotal}
                paymentMethod={paymentMethod}
                groupFriendsCount={groupFriendsCount}
                activeOrders={activeOrders}
                onChangePaymentMethod={setPaymentMethod}
                onAddToCart={handleAddToCart}
                onStartGroupOrder={handleStartGroupOrder}
                onConfirmOrder={handleConfirmOrder}
                onTrackOrder={(orderId) => {
                  setSelectedOrderId(orderId);
                  setStudentScreen('track');
                }}
              />
            </div>
          </div>
        )}

        {studentScreen === 'checkout' && (
          <div className="max-w-2xl mx-auto">
            <CheckoutView
              pickupMode={pickupMode}
              selectedSlot={selectedSlot}
              currentWaitMinutes={currentWaitMinutes}
              menuItems={menuItems}
              cart={cart}
              cartTotal={cartTotal}
              paymentMethod={paymentMethod}
              groupFriendsCount={groupFriendsCount}
              onChangePaymentMethod={setPaymentMethod}
              onAddToCart={handleAddToCart}
              onStartGroupOrder={handleStartGroupOrder}
              onBackToMenu={() => setStudentScreen('menu')}
              onConfirmOrder={handleConfirmOrder}
            />
          </div>
        )}

        {(studentScreen === 'track' || studentScreen === 'orders') && (
          <div className="max-w-2xl mx-auto">
            <OrderTrackingView
              mode={studentScreen}
              orders={orders}
              selectedOrderId={selectedOrderId}
              onSelectOrder={(id) => {
                setSelectedOrderId(id);
                setStudentScreen('track');
              }}
              onBackToOrders={() => setStudentScreen('orders')}
              onBackToMenu={() => setStudentScreen('menu')}
              onCancelOrder={handleCancelOrder}
              onConfirmPickup={handleConfirmPickup}
              onRateOrder={handleRateOrder}
            />
          </div>
        )}
      </main>

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed left-1/2 -translate-x-1/2 z-50 bg-[#240805] text-[#FFFBF7] border border-[#4B1912] text-xs font-semibold px-4 py-2.5 rounded-full shadow-lg whitespace-nowrap ${
            cartCount > 0 && studentScreen === 'menu'
              ? 'bottom-20 lg:bottom-5'
              : 'bottom-5'
          }`}
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
