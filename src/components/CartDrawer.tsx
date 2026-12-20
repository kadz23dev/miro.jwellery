import { FormEvent, useEffect, useState } from 'react';
import { Check, Minus, Plus, Trash2, X } from 'lucide-react';
import { CartItem } from '../data/rings';
import { CheckoutSuccessOverlay } from './CheckoutSuccessOverlay';
import { RingImage } from './RingImage';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (cartKey: string, delta: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onRemoveKeys: (cartKeys: string[]) => void;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onRemoveKeys,
}: CartDrawerProps) {
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [checkedKeys, setCheckedKeys] = useState<string[]>([]);
  const [confirmedItems, setConfirmedItems] = useState<CartItem[] | null>(null);
  const [orderCode, setOrderCode] = useState<string | null>(null);

  // Auto-check any newly added items
  useEffect(() => {
    setCheckedKeys((prev) => {
      const existingSet = new Set(prev);
      const validKeys = items.map((i) => i.cartKey);
      const next = validKeys.filter(
        (key) => existingSet.has(key) || !prev.includes(key),
      );
      return next;
    });
  }, [items]);

  if (!open) return null;

  const selectedItems = items.filter((item) =>
    checkedKeys.includes(item.cartKey),
  );
  const allChecked = items.length > 0 && selectedItems.length === items.length;

  const subtotal = selectedItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );

  const toggleItem = (cartKey: string) => {
    setCheckedKeys((prev) =>
      prev.includes(cartKey)
        ? prev.filter((k) => k !== cartKey)
        : [...prev, cartKey],
    );
  };

  const toggleAll = () => {
    if (allChecked) {
      setCheckedKeys([]);
    } else {
      setCheckedKeys(items.map((i) => i.cartKey));
    }
  };

  const handleCheckout = (event: FormEvent) => {
    event.preventDefault();
    if (
      selectedItems.length === 0 ||
      !clientName.trim() ||
      !clientEmail.trim()
    ) {
      return;
    }
    setConfirmedItems(selectedItems);
    setOrderCode('#MR-2048');
    onRemoveKeys(selectedItems.map((i) => i.cartKey));
  };

  if (orderCode && confirmedItems) {
    return (
      <CheckoutSuccessOverlay
        clientName={clientName}
        clientEmail={clientEmail}
        orderCode={orderCode}
        items={confirmedItems}
        onClose={() => {
          setConfirmedItems(null);
          setOrderCode(null);
          setClientName('');
          setClientEmail('');
          onClose();
        }}
      />
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div className="relative h-[100dvh] w-full sm:max-w-md border-l border-white/15 bg-black text-white flex flex-col justify-between overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/45">
              Atelier Bag
            </p>
            <h2 className="mt-0.5 font-serif text-2xl font-normal text-white">
              Reserved Pieces
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmedItems(null);
              setOrderCode(null);
              onClose();
            }}
            aria-label="Close bag"
            className="inline-flex h-10 w-10 items-center justify-center text-white/60 hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {orderCode && confirmedItems ? (
            <div className="space-y-5">
              {/* Luxury Box Placement Video */}
              <div className="relative overflow-hidden border border-white/20 bg-black">
                <video
                  src="/assets/checkout-luxury-box.mp4"
                  autoPlay
                  playsInline
                  muted
                  className="w-full aspect-video object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                  <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-white/90">
                    Atelier Box Sealing
                  </span>
                  <span className="rounded-full border border-white/25 bg-black/70 px-2.5 py-0.5 text-[9px] uppercase tracking-[0.14em] text-white/80 backdrop-blur-md">
                    {confirmedItems.length}{' '}
                    {confirmedItems.length === 1 ? 'Piece' : 'Pieces'}
                  </span>
                </div>
              </div>

              {/* Confirmed Receipt */}
              <div className="border border-white/20 p-5 space-y-4">
                <div className="flex items-center gap-3 text-white">
                  <Check className="h-5 w-5 shrink-0" />
                  <span className="text-xs font-medium uppercase tracking-[0.16em]">
                    Checkout {orderCode} Confirmed
                  </span>
                </div>
                <p className="text-xs font-light leading-relaxed text-white/60">
                  Thank you, {clientName}. Every checked piece below is placed in
                  its signature MIRA presentation box and dispatched to{' '}
                  {clientEmail}:
                </p>
                <ul className="divide-y divide-white/10 border-t border-white/10 pt-2">
                  {confirmedItems.map((item) => (
                    <li
                      key={item.cartKey}
                      className="py-3 flex items-center justify-between gap-3 text-xs"
                    >
                      <span className="flex items-center gap-2.5 text-white/90 min-w-0">
                        <img
                          src={item.ring.image}
                          alt={item.ring.name}
                          className="h-8 w-8 shrink-0 object-cover border border-white/15"
                        />
                        <span className="truncate">
                          {item.ring.name} ({item.metal} · {item.carat}) ×{' '}
                          {item.quantity}
                        </span>
                      </span>
                      <span className="tabular-nums text-white/75 shrink-0">
                        ${(item.unitPrice * item.quantity).toLocaleString()}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="font-serif text-xl text-white/80">Your bag is empty</p>
              <p className="text-xs font-light text-white/45">
                Configure a signature solitaire or select a piece from the collection.
              </p>
            </div>
          ) : (
            <div>
              {/* Select All Toggle */}
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10">
                <button
                  type="button"
                  onClick={toggleAll}
                  className="inline-flex items-center gap-2.5 text-[11px] uppercase tracking-[0.14em] text-white/75 hover:text-white"
                >
                  <span
                    className={`inline-flex h-4 w-4 items-center justify-center border transition-colors ${
                      allChecked
                        ? 'border-white bg-white text-black'
                        : 'border-white/35 bg-transparent'
                    }`}
                  >
                    {allChecked ? <Check className="h-3 w-3 stroke-[2.5]" /> : null}
                  </span>
                  <span>
                    {allChecked ? 'All Checked' : 'Check All'} ({selectedItems.length}/{items.length})
                  </span>
                </button>
              </div>

              <ul className="divide-y divide-white/10">
                {items.map((item) => {
                  const isChecked = checkedKeys.includes(item.cartKey);
                  return (
                    <li key={item.cartKey} className="py-5 first:pt-0 flex gap-3.5">
                      {/* Per-Product Checkbox */}
                      <button
                        type="button"
                        onClick={() => toggleItem(item.cartKey)}
                        aria-label={`Check ${item.ring.name} for checkout`}
                        aria-pressed={isChecked}
                        className="mt-1 shrink-0 self-start focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
                      >
                        <span
                          className={`inline-flex h-5 w-5 items-center justify-center border transition-colors ${
                            isChecked
                              ? 'border-white bg-white text-black'
                              : 'border-white/35 bg-black hover:border-white/70'
                          }`}
                        >
                          {isChecked ? <Check className="h-3.5 w-3.5 stroke-[2.5]" /> : null}
                        </span>
                      </button>

                      <div className="h-20 w-20 shrink-0 border border-white/10 bg-black overflow-hidden">
                        <RingImage
                          src={item.ring.image}
                          alt={item.ring.alt}
                          title={item.ring.name}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-serif text-lg text-white truncate">
                            {item.ring.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.cartKey)}
                            aria-label={`Remove ${item.ring.name}`}
                            className="text-white/40 hover:text-white transition-colors p-1"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <p className="mt-1 text-[11px] font-light text-white/50">
                          {item.metal} · {item.carat} · Size {item.size}
                        </p>
                        {item.engraving ? (
                          <p className="mt-0.5 text-[11px] italic text-white/45">
                            Engraving: &ldquo;{item.engraving}&rdquo;
                          </p>
                        ) : null}

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-white/20">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.cartKey, -1)}
                              aria-label="Decrease quantity"
                              className="p-1.5 text-white/70 hover:text-white"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-3 text-xs tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.cartKey, 1)}
                              aria-label="Increase quantity"
                              className="p-1.5 text-white/70 hover:text-white"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <span className="text-sm font-normal text-white tabular-nums">
                            ${(item.unitPrice * item.quantity).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        {/* Footer / Checkout */}
        {items.length > 0 && !orderCode ? (
          <form
            onSubmit={handleCheckout}
            className="border-t border-white/10 px-6 py-5 space-y-4 bg-black"
          >
            <div className="flex items-center justify-between text-sm">
              <span className="text-[11px] uppercase tracking-[0.16em] text-white/50">
                Checked Subtotal ({selectedItems.length})
              </span>
              <span className="font-medium text-white tabular-nums">
                ${subtotal.toLocaleString()}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <input
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Recipient Full Name"
                className="w-full border border-white/20 bg-black px-3.5 py-2.5 text-xs text-white placeholder:text-white/30 focus:border-white focus:outline-none"
              />
              <input
                type="email"
                required
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="Email for GIA Dossier & Tracking"
                className="w-full border border-white/20 bg-black px-3.5 py-2.5 text-xs text-white placeholder:text-white/30 focus:border-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={selectedItems.length === 0}
              className="w-full bg-white py-3 text-[10px] font-medium uppercase tracking-[0.22em] text-black transition-colors hover:bg-white/85 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Checkout Selected ({selectedItems.length})
            </button>
          </form>
        ) : null}
      </div>
    </div>
  );
}
