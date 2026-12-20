import { useState, type FormEvent } from 'react';
import { CheckCircle2, MessageCircle, Package, Search, X } from 'lucide-react';
import { buildWhatsAppOrderUrl } from '../data/products';
import type { OrderRecord } from '../types';

export function TrackOrderModal({
  isOpen,
  onClose,
  recentOrders,
}: {
  isOpen: boolean;
  onClose: () => void;
  recentOrders: OrderRecord[];
}) {
  const [orderIdInput, setOrderIdInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [foundOrder, setFoundOrder] = useState<OrderRecord | null>(null);
  const [lookupError, setLookupError] = useState('');

  if (!isOpen) return null;

  function handleLookup(e: FormEvent) {
    e.preventDefault();
    setLookupError('');
    setFoundOrder(null);
    const cleanedId = orderIdInput.trim().toUpperCase();
    const cleanedPhone = phoneInput.replace(/\D/g, '');

    if (!/^VED-[0-9]{6}$/.test(cleanedId) || cleanedPhone.length !== 10) {
      setLookupError('Enter a valid Order ID (e.g., VED-123456) and 10-digit phone number.');
      return;
    }

    const match = recentOrders.find(
      (o) =>
        o.orderNumber.toUpperCase() === cleanedId &&
        o.customerPhone === cleanedPhone
    );

    if (match) {
      setFoundOrder(match);
    } else {
      setLookupError('No matching order found on this device.');
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#1C1817]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Track Order and Account"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] overflow-y-auto vedora-silk-bg border border-[#C59B43]/40 rounded-2xl shadow-2xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#C59B43]/25">
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#1F1412]">
              Track Order & Account
            </h2>
            <p className="text-xs text-[#5E4E48] mt-1">
              Look up any guest order by ID and phone number, or view recent orders saved on this device.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close track order modal"
            className="w-10 h-10 rounded-full bg-[#FFFCF7] border border-[#C59B43]/35 flex items-center justify-center text-[#1F1412] hover:bg-[#F3EAD8] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleLookup} className="mt-6 space-y-3">
          <h3 className="text-sm font-semibold text-[#1C1817]">
            Lookup Order Status
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            <input
              type="text"
              value={orderIdInput}
              onChange={(e) => setOrderIdInput(e.target.value)}
              placeholder="Order ID (VED-123456)"
              className="sm:col-span-2 px-3 py-2.5 text-sm bg-white border border-[#1C1817]/15 rounded-lg uppercase focus:outline-none focus:border-[#6B0F1A]"
            />
            <input
              type="tel"
              maxLength={10}
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value.replace(/\D/g, ''))}
              placeholder="10-digit Phone"
              className="sm:col-span-2 px-3 py-2.5 text-sm bg-white border border-[#1C1817]/15 rounded-lg tabular-nums focus:outline-none focus:border-[#6B0F1A]"
            />
            <button
              type="submit"
              className="sm:col-span-1 px-4 py-2.5 bg-[#1C1817] text-white text-xs font-semibold rounded-lg hover:bg-[#332C2A] inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              Track
            </button>
          </div>
          {lookupError && (
            <p className="text-xs text-[#6B0F1A]">{lookupError}</p>
          )}
        </form>

        {foundOrder && (
          <div className="mt-4 p-4 rounded-xl bg-white border border-[#1F512E]/25 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm text-[#1C1817] tabular-nums">
                Order #{foundOrder.orderNumber}
              </span>
              <span className="font-semibold text-[#1F512E] inline-flex items-center gap-1 capitalize">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {foundOrder.orderStatus.replace('_', ' ')}
              </span>
            </div>
            <p className="text-[#655B56]">
              Delivering to {foundOrder.customerName}, {foundOrder.city} —{' '}
              {foundOrder.pincode}
            </p>
            <div className="pt-2 border-t border-[#1C1817]/10 space-y-1">
              {foundOrder.itemsSummary.map((line) => (
                <p key={line} className="text-[#1C1817] tabular-nums">
                  {line}
                </p>
              ))}
            </div>
            <div className="pt-2 border-t border-[#1C1817]/10 flex items-center justify-between gap-2">
              <p className="font-semibold text-[#1C1817] tabular-nums">
                Total Paid / Payable: ₹{foundOrder.grandTotalInr} (
                {foundOrder.paymentMethod.toUpperCase()})
              </p>
              <a
                href={buildWhatsAppOrderUrl(foundOrder)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F512E] hover:underline whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Send on WhatsApp
              </a>
            </div>
          </div>
        )}

        <div className="mt-7 pt-6 border-t border-[#1C1817]/10">
          <h3 className="text-sm font-semibold text-[#1C1817] mb-3">
            Recent Orders on This Device
          </h3>
          {recentOrders.length === 0 ? (
            <div className="p-6 rounded-xl bg-white border border-[#1C1817]/10 text-center">
              <Package className="w-7 h-7 text-[#655B56] mx-auto mb-2" />
              <p className="text-xs text-[#655B56]">
                No orders placed yet. Add any 80g jar to your bag to place your first order.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <div
                  key={order.orderNumber}
                  className="p-4 rounded-xl bg-white border border-[#1C1817]/10 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-[#1C1817] tabular-nums">
                      #{order.orderNumber}
                    </span>
                    <span className="font-medium text-[#6B0F1A] capitalize">
                      {order.orderStatus.replace('_', ' ')} ·{' '}
                      {order.paymentStatus === 'paid' ? 'Paid' : 'COD'}
                    </span>
                  </div>
                  <div className="text-[#655B56] space-y-0.5">
                    {order.itemsSummary.map((line) => (
                      <p key={line} className="tabular-nums">
                        {line}
                      </p>
                    ))}
                  </div>
                  <div className="pt-2 border-t border-[#1C1817]/10 flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#1C1817] tabular-nums">
                      ₹{order.grandTotalInr}
                    </span>
                    <a
                      href={buildWhatsAppOrderUrl(order)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F512E] hover:underline whitespace-nowrap shrink-0"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      Send on WhatsApp
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
