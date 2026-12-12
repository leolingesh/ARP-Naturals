import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Printer,
  Download,
  MessageCircle,
  Scissors,
  CheckCircle,
  ShieldCheck,
  RotateCcw,
  Copy,
  Check,
  ChevronDown,
  Pencil,
  ExternalLink
} from 'lucide-react';
import { BUSINESS_DETAILS } from '../data/business';
import {
  buildWhatsAppUrl,
  DISPLAY_WHATSAPP_NUMBER,
  LOCAL_WHATSAPP_NUMBER
} from '../config/whatsapp.js';

export default function ThermalReceipt({ order, onEditOrder, onStartNewOrder }) {
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const isValidOrder = Boolean(
    order &&
    order.orderRef &&
    Array.isArray(order.items) &&
    order.items.length > 0
  );

  const orderRef = isValidOrder ? order.orderRef : '';
  const orderDate = isValidOrder ? order.orderDate : '';
  const customer = useMemo(
    () => (isValidOrder && order.customer ? order.customer : {}),
    [isValidOrder, order]
  );
  const items = useMemo(
    () => (isValidOrder && Array.isArray(order.items) ? order.items : []),
    [isValidOrder, order]
  );
  const subtotal = isValidOrder && typeof order.subtotal === 'number' ? order.subtotal : 0;

  const fee=order?.delivery==null ? 'Pending shop confirmation' : '₹'+order.delivery;
  const total=order?.status==='Cancelled' ? 'Cancelled' : order?.delivery==null ? fee : '₹'+(subtotal+Number(order.delivery)).toFixed(2);
  const payment=order?.status==='Cancelled' && order.payment==='Pending' ? 'No payment due' : order?.payment || 'Pending';
  const status=order?.status || 'New';
  const snapshotKey = `${orderRef}:${subtotal}:${status}:${payment}:${total}:${items.map((i) => `${i.id}x${i.quantity}`).join(',')}`;

  // Animation & Interaction States: 'intro' | 'printing' | 'printed' | 'tearing' | 'torn'
  const [printState, setPrintState] = useState(() => (prefersReducedMotion ? 'printed' : 'intro'));
  const [isTorn, setIsTorn] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyState, setCopyState] = useState({ key: snapshotKey, status: 'idle' });
  const [whatsappState, setWhatsappState] = useState({ key: snapshotKey, opened: false });
  const [pdfState, setPdfState] = useState({ key: snapshotKey, status: 'idle' }); // 'idle' | 'downloading' | 'downloaded' | 'failed'
  const [isPrinting, setIsPrinting] = useState(false);

  const startPointerRef = useRef({ x: 0, y: 0 });
  const receiptPaperRef = useRef(null);

  const copyMessageStatus = copyState.key === snapshotKey ? copyState.status : 'idle';
  const whatsappOpened = whatsappState.key === snapshotKey ? whatsappState.opened : false;
  const pdfStatus = pdfState.key === snapshotKey ? pdfState.status : 'idle';

  const fullAddress = customer.address
    ? `${customer.address}, ${customer.city || ''}, ${customer.state || ''} - ${customer.pincode || ''}`
    : '';
  const pdfFilename = `ARP-Naturals-${orderRef || 'receipt'}.pdf`;

  // Animation Sequence: intro -> printing -> printed
  // Respects reduced-motion by landing immediately on 'printed' while actions remain usable anytime
  useEffect(() => {
    if (!isValidOrder || prefersReducedMotion) return;

    const printTimer = setTimeout(() => {
      setPrintState('printing');
    }, 450);

    const completeTimer = setTimeout(() => {
      setPrintState('printed');
    }, 2450);

    return () => {
      clearTimeout(printTimer);
      clearTimeout(completeTimer);
    };
  }, [isValidOrder, orderRef, prefersReducedMotion]);

  // Handle Tear Trigger (optional visual delight; actions never block on it)
  const handleTear = useCallback(() => {
    if (!isValidOrder || isTorn || printState === 'tearing' || printState === 'torn') return;
    setPrintState('tearing');
    setIsDragging(false);

    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate([20, 30, 20]);
      } catch {
        // Safe fallback
      }
    }

    setTimeout(() => {
      setIsTorn(true);
      setPrintState('torn');
      setDragOffset({ x: 0, y: 0 });
    }, 280);
  }, [isValidOrder, isTorn, printState]);

  const handlePointerDown = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || isTorn || printState !== 'printed') return;
    setIsDragging(true);
    startPointerRef.current = { x: e.clientX, y: e.clientY };
    if (e.currentTarget?.setPointerCapture) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Pointer capture fallback
      }
    }
  };

  const handlePointerMove = (e) => {
    if (!isDragging || isTorn || printState !== 'printed') return;
    const deltaX = e.clientX - startPointerRef.current.x;
    const deltaY = e.clientY - startPointerRef.current.y;

    const boundedX = Math.max(-70, Math.min(70, deltaX));
    const boundedY = Math.max(0, Math.min(90, deltaY));
    setDragOffset({ x: boundedX, y: boundedY });

    if (boundedY > 40 || Math.abs(deltaX) > 35 || Math.abs(boundedX) > 35) {
      if (e.currentTarget?.releasePointerCapture) {
        try {
          e.currentTarget.releasePointerCapture(e.pointerId);
        } catch {
          // Safe fallback
        }
      }
      handleTear();
    }
  };

  const handlePointerUp = (e) => {
    if (!isDragging) return;
    setIsDragging(false);
    if (e?.currentTarget?.releasePointerCapture) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Safe fallback
      }
    }
    setDragOffset({ x: 0, y: 0 });
  };

  // Render PDF content (pass draw=false to measure exact page height first, then draw=true on exact-sized PDF)
  const renderPdfContent = useCallback(
    (doc, draw) => {
      let y = 10;
      const lineGap = 3.8;
      const smallLineGap = 3.4;

      const writeCentered = (text, fontStyle, fontSize, gapAfter = 4.2) => {
        doc.setFont('courier', fontStyle);
        doc.setFontSize(fontSize);
        for (const line of doc.splitTextToSize(String(text), 70)) {
          if (draw) doc.text(line, 40, y, { align: 'center' });
          y += gapAfter;
        }
      };

      const writeWrapped = (text, x, maxWidth, fontStyle, fontSize, lineStep, extraAfter = 0.8) => {
        doc.setFont('courier', fontStyle);
        doc.setFontSize(fontSize);
        const lines = doc.splitTextToSize(String(text || ''), maxWidth);
        if (draw) {
          doc.text(lines, x, y);
        }
        y += lines.length * lineStep + extraAfter;
      };

      writeCentered('ARP NATURALS', 'bold', 13, 5);
      writeCentered('Homemade Products - Pure & Natural', 'normal', 8, 4);
      writeCentered(
        `Contact: ${LOCAL_WHATSAPP_NUMBER} | ${BUSINESS_DETAILS.owner || 'R. A. Aruna'}`,
        'normal',
        8,
        5
      );
      writeCentered('----------------------------------------', 'normal', 8, 5);

      writeCentered('ORDER REFERENCE', 'normal', 7, 4);
      writeCentered(orderRef, 'bold', 8, 5);
      writeCentered(`Date: ${orderDate}`, 'normal', 8, 5);
      writeCentered('----------------------------------------', 'normal', 8, 5);

      writeWrapped('CUSTOMER DETAILS:', 5, 70, 'bold', 8, lineGap, 0.8);
      writeWrapped(`Name: ${customer.name || ''}`, 5, 70, 'normal', 8, lineGap, 0.6);
      writeWrapped(`Phone: ${customer.phone || ''}`, 5, 70, 'normal', 8, lineGap, 0.6);
      if (customer.email) {
        writeWrapped(`Email: ${customer.email}`, 5, 70, 'normal', 8, lineGap, 0.6);
      }
      writeWrapped(`Address: ${fullAddress}`, 5, 70, 'normal', 8, lineGap, 1.5);

      writeCentered('----------------------------------------', 'normal', 8, 4.5);

      doc.setFont('courier', 'bold');
      doc.setFontSize(8);
      if (draw) {
        doc.text('ITEM', 5, y);
        doc.text('QTY', 56, y, { align: 'right' });
        doc.text('TOTAL', 75, y, { align: 'right' });
      }
      y += 4;
      writeCentered('----------------------------------------', 'normal', 8, 4.5);

      items.forEach((item) => {
        const lineTotal = item.price * item.quantity;

        // Wrap full item name cleanly inside left 43mm column so QTY (56mm) & TOTAL (75mm) never collide
        doc.setFont('courier', 'bold');
        doc.setFontSize(8);
        const nameLines = doc.splitTextToSize(String(item.name || ''), 43);
        if (draw) {
          doc.text(nameLines, 5, y);
          doc.setFont('courier', 'normal');
          doc.text(String(item.quantity), 56, y, { align: 'right' });
          doc.text(`Rs. ${lineTotal}`, 75, y, { align: 'right' });
        }
        y += nameLines.length * lineGap + 0.6;

        // Pack size & unit price breakdown on dedicated wrapped sub-line
        doc.setFont('courier', 'normal');
        doc.setFontSize(7);
        const detailText = `Pack: ${item.weight || '100g'} | ${item.quantity} x Rs. ${item.price} each`;
        const detailLines = doc.splitTextToSize(detailText, 68);
        if (draw) {
          doc.text(detailLines, 6, y);
        }
        y += detailLines.length * smallLineGap + 2.4;
      });

      y += 1.5;
      writeCentered('----------------------------------------', 'normal', 8, 5);

      doc.setFont('courier', 'bold');
      doc.setFontSize(8.5);
      if (draw) {
        doc.text('SUBTOTAL:', 5, y);
        doc.text(`Rs. ${subtotal}`, 75, y, { align: 'right' });
      }
      y += 5;

      doc.setFont('courier', 'normal');
      doc.setFontSize(7.2);
      if (draw) {
        doc.text('DELIVERY CHARGE:', 5, y);
        doc.text(fee.replace('₹','Rs. '), 75, y, { align: 'right' });
      }
      y += 4.8;

      doc.setFont('courier', 'bold');
      doc.setFontSize(7.2);
      if (draw) {
        doc.text('FINAL PAYABLE:', 5, y);
        doc.text(total.replace('₹','Rs. '), 75, y, { align: 'right' });
      }
      y += 5.5;

      writeCentered('----------------------------------------', 'normal', 8, 4.8);

      writeWrapped('PAYMENT METHOD: UPI', 5, 70, 'normal', 7.5, smallLineGap, 0.8);
      writeWrapped('PAYMENT STATUS: '+payment, 5, 70, 'bold', 7.5, smallLineGap, 0.8);
      writeWrapped('ORDER STATUS: '+status, 5, 70, 'normal', 7.5, smallLineGap, 2);

      writeCentered('Order summary only - NOT a GST tax invoice.', 'normal', 7, 4);
      writeCentered('THANK YOU FOR SHOPPING WITH ARP NATURALS', 'normal', 7, 4);

      return y;
    },
    [customer.email, customer.name, customer.phone, fullAddress, items, orderDate, orderRef, subtotal, payment, status, fee, total]
  );

  // Lazy-load jsPDF only when Download PDF is clicked
  const handleDownloadPDF = async () => {
    if (pdfStatus === 'downloading') return;
    setPdfState({ key: snapshotKey, status: 'downloading' });

    try {
      const { jsPDF } = await import('jspdf');
      const measureDoc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [80, 400],
      });
      const measuredHeight = renderPdfContent(measureDoc, false);

      const finalHeight = Math.max(165, Math.ceil(measuredHeight + 8));
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [80, finalHeight],
      });
      renderPdfContent(doc, true);
      doc.save(pdfFilename);
      setPdfState({ key: snapshotKey, status: 'downloaded' });
    } catch (err) {
      console.error('PDF generation error:', err);
      setPdfState({ key: snapshotKey, status: 'failed' });
    }
  };

  // Construct one readable, itemized WhatsApp message from the exact order snapshot
  const buildOrderMessage = useCallback(() => {
    const itemsBlock = items
      .map(
        (item, idx) =>
          `${idx + 1}. ${item.name} (${item.weight || '100g'}) — ${item.quantity} × ₹${item.price} = ₹${item.price * item.quantity}`
      )
      .join('\n');

    return [
      "ARP NATURAL'S – ORDER SUMMARY",
      `Order Reference: ${orderRef}`,
      `Date: ${orderDate}`,
      '',
      'CUSTOMER DETAILS',
      `Name: ${customer.name || ''}`,
      `Mobile: ${customer.phone || ''}`,
      ...(customer.email ? [`Email: ${customer.email}`] : []),
      `Address: ${fullAddress}`,
      '',
      'ORDER ITEMS',
      itemsBlock,
      '',
      'BILL SUMMARY',
      `Product Subtotal: ₹${subtotal}`,
      'Delivery Charge: '+fee,
      'Final Payable: '+total,
      'Order status: '+status,
      'Payment Status: '+payment,
      '',
      'Please confirm the details of this order.'
    ].join('\n');
  }, [customer.email, customer.name, customer.phone, fullAddress, items, orderDate, orderRef, subtotal, payment, status, fee, total]);

  const whatsAppUrl = useMemo(() => {
    if (!isValidOrder) return '#';
    return buildWhatsAppUrl(buildOrderMessage());
  }, [isValidOrder, buildOrderMessage]);

  // Primary Action: Native <a> opens WhatsApp with prefilled itemized message.
  // Does NOT auto-download PDF or clear cart.
  const handleWhatsAppClick = () => {
    setWhatsappState({ key: snapshotKey, opened: true });
  };

  // Fallback action for customers who cannot open WhatsApp directly
  const handleCopyOrderText = async () => {
    if (!navigator?.clipboard?.writeText) {
      setCopyState({ key: snapshotKey, status: 'failed' });
      return;
    }
    try {
      await navigator.clipboard.writeText(buildOrderMessage());
      setCopyState({ key: snapshotKey, status: 'copied' });
      setTimeout(() => {
        setCopyState((prev) =>
          prev.key === snapshotKey ? { key: snapshotKey, status: 'idle' } : prev
        );
      }, 3500);
    } catch {
      setCopyState({ key: snapshotKey, status: 'failed' });
    }
  };

  const handleCopyReference = async () => {
    if (!navigator?.clipboard?.writeText) return;
    try {
      await navigator.clipboard.writeText(orderRef);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard unavailable
    }
  };

  const handlePrint = () => {
    if (isPrinting) return;
    setIsPrinting(true);
    setTimeout(() => {
      window.print();
      setIsPrinting(false);
    }, 100);
  };

  if (!isValidOrder) {
    return null;
  }

  const isIntroPhase = printState === 'intro';
  const isPrintingPhase = printState === 'printing';
  const isPrintedPhase = printState === 'printed';
  const showTearPrompt = isPrintedPhase && !isTorn;
  const isSeparated = isTorn;

  return (
    <div className="receipt-view-wrapper">
      {/* Top Banner */}
      <div className="receipt-action-banner">
        <div className="banner-left">
          <div className="banner-icon-badge">
            <CheckCircle size={22} color="#536B50" />
          </div>
          <div>
            <h2 className="banner-heading">Order Receipt Ready</h2>
            <p className="banner-subtext">
              Order Reference: <strong className="ref-code">{orderRef}</strong>
              <button
                type="button"
                onClick={handleCopyReference}
                className="copy-ref-btn"
                title="Copy Order Reference"
              >
                {copied ? <Check size={14} color="#536B50" /> : <Copy size={14} />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </p>
          </div>
        </div>

        {/* Immediate Top Actions */}
        <div className="receipt-quick-buttons">
          <a href={whatsAppUrl} target="_blank" rel="noopener noreferrer" onClick={handleWhatsAppClick} className="btn btn-primary">
            <MessageCircle size={17} /> Continue to WhatsApp
          </a>
          {onEditOrder && (
            <button
              type="button"
              onClick={onEditOrder}
              className="btn btn-outline btn-sm"
              style={{ color: '#292D26', borderColor: '#C8BFB3' }}
            >
              <Pencil size={14} />
              <span>Edit order</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleDownloadPDF}
            disabled={pdfStatus === 'downloading'}
            className="btn btn-secondary btn-sm"
            title="Download PDF copy"
          >
            <Download size={15} />
            <span>
              {pdfStatus === 'downloading'
                ? 'Preparing PDF...'
                : pdfStatus === 'downloaded'
                  ? 'Bill PDF downloaded'
                  : pdfStatus === 'failed'
                    ? 'Retry PDF download'
                    : 'Download bill PDF'}
            </span>
          </button>
        </div>
      </div>

      {/* Accurate WhatsApp Next-Step Guidance */}
      {whatsappOpened ? (
        <div className="receipt-status-callout callout-info">
          <ExternalLink size={22} className="callout-icon" />
          <div className="callout-content">
            <strong className="callout-title">Send your order in WhatsApp</strong>
            <p className="instruction-highlight">
              Check the prefilled order in your chat with <strong>{DISPLAY_WHATSAPP_NUMBER}</strong> (R. A. Aruna). Please tap <strong>Send</strong> inside WhatsApp to deliver your order.
            </p>
            <p className="instruction-sub">
              Your order is saved in My orders. Check My orders for updated payment and delivery details.
            </p>
          </div>
        </div>
      ) : (
        <div className="receipt-status-callout callout-info">
          <ShieldCheck size={22} className="callout-icon" />
          <div className="callout-content">
            <strong className="callout-title">Contact the shop on WhatsApp</strong>
            <p className="instruction-highlight">
              Review your receipt below, then tap <strong>Continue to WhatsApp</strong> to open the shop chat with your itemized order pre-filled. You will still need to tap <strong>Send</strong> inside WhatsApp.
            </p>
            <p className="instruction-sub">
              Shop WhatsApp: <strong>{DISPLAY_WHATSAPP_NUMBER}</strong> (R. A. Aruna). See My orders for current payment and tracking details.
            </p>
          </div>
        </div>
      )}

      {/* ====================================================================
          THERMAL RECEIPT PRINTER MACHINE (MAIN VISUAL MOMENT)
          ==================================================================== */}
      <div className="thermal-printer-stage">
        <div className={`printer-chassis ${printState}`}>
          <div className="printer-top-bezel">
            <div className="printer-brand-plate">
              <span className="printer-brand-logo">ARP</span>
              <span className="printer-model-text">POS-80 THERMAL RECEIPT PRINTER</span>
            </div>

            <div className="printer-controls">
              <div className="printer-led-group">
                <span
                  className={`printer-status-led ${
                    isPrintingPhase
                      ? 'led-printing'
                      : isSeparated
                        ? 'led-torn'
                        : isIntroPhase
                          ? 'led-intro'
                          : 'led-ready'
                  }`}
                  title={
                    isPrintingPhase
                      ? 'Printing in progress...'
                      : isSeparated
                        ? 'Receipt detached'
                        : isIntroPhase
                          ? 'Initializing printer...'
                          : 'Printer Ready'
                  }
                ></span>
                <span className="printer-led-label">
                  {isPrintingPhase
                    ? 'PRINTING'
                    : isSeparated
                      ? 'DETACHED'
                      : isIntroPhase
                        ? 'WARMING UP'
                        : 'READY'}
                </span>
              </div>
              <div className="printer-fake-btn" title="Thermal Paper Feed">
                <span>FEED</span>
              </div>
            </div>
          </div>

          <div className="printer-slot-mouth">
            <div className="slot-dark-slit"></div>
            <div className="slot-serrated-cutter"></div>
          </div>

          <div className="paper-feed-viewport">
            <div
              ref={receiptPaperRef}
              id="printable-thermal-receipt"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{
                transform: isDragging
                  ? `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) rotate(${dragOffset.x * 0.08}deg)`
                  : undefined,
              }}
              className={`thermal-receipt-paper ${
                isIntroPhase ? 'is-intro' : ''
              } ${
                isPrintingPhase ? 'is-feeding' : ''
              } ${
                isPrintedPhase ? 'is-printed' : ''
              } ${
                isSeparated ? 'is-torn' : ''
              } ${
                isDragging ? 'is-dragging' : ''
              }`}
            >
              <div className="perforated-tear-line">
                <div className="tear-dots"></div>
                {!isSeparated && (
                  <span className="tear-hint-badge">
                    <Scissors size={12} />
                    <span>TEAR LINE</span>
                  </span>
                )}
              </div>

              <div className="receipt-body">
                <div className="receipt-header">
                  <img
                    src={BUSINESS_DETAILS.logo || '/images/brand/logo.png'}
                    alt="ARP Naturals"
                    className="receipt-logo"
                  />
                  <h3 className="receipt-biz-name">ARP NATURAL&apos;S</h3>
                  <p className="receipt-tagline">Homemade Products • Pure &amp; Natural</p>
                  <p className="receipt-owner-contact">
                    Founder: {BUSINESS_DETAILS.owner || 'R. A. Aruna'} • Phone: {LOCAL_WHATSAPP_NUMBER}
                  </p>
                </div>

                <div className="receipt-dashed-line">------------------------------------------------</div>

                <div className="receipt-meta-block">
                  <div className="receipt-meta-row">
                    <span className="mono-label">ORDER REF:</span>
                    <span className="mono-val bold-text">{orderRef}</span>
                  </div>
                  <div className="receipt-meta-row">
                    <span className="mono-label">DATE &amp; TIME:</span>
                    <span className="mono-val">{orderDate}</span>
                  </div>
                  <div className="receipt-meta-row">
                    <span className="mono-label">ORDER STATUS:</span>
                    <span className={`mono-val ${whatsappOpened ? 'badge-pending' : 'badge-ready'}`}>
                      {status}
                    </span>
                  </div>
                </div>

                <div className="receipt-dashed-line">------------------------------------------------</div>

                <div className="receipt-customer-block">
                  <span className="section-mono-title">CUSTOMER INFORMATION</span>
                  <div className="receipt-meta-row">
                    <span className="mono-label">Name:</span>
                    <span className="mono-val">{customer.name}</span>
                  </div>
                  <div className="receipt-meta-row">
                    <span className="mono-label">Mobile:</span>
                    <span className="mono-val">{customer.phone}</span>
                  </div>
                  {customer.email && (
                    <div className="receipt-meta-row">
                      <span className="mono-label">Email:</span>
                      <span className="mono-val">{customer.email}</span>
                    </div>
                  )}
                  <div className="receipt-address-block">
                    <span className="mono-label">Delivery Address:</span>
                    <p className="address-val">{fullAddress}</p>
                  </div>
                </div>

                <div className="receipt-dashed-line">------------------------------------------------</div>

                <div className="receipt-items-table">
                  <div className="receipt-items-head">
                    <span className="col-item">ITEM DESCRIPTION</span>
                    <span className="col-qty">QTY</span>
                    <span className="col-price">PRICE</span>
                    <span className="col-total">TOTAL</span>
                  </div>
                  <div className="receipt-dashed-line line-thin">------------------------------------------------</div>

                  {items.map((item) => (
                    <div key={item.id} className="receipt-item-row">
                      <div className="col-item item-name-text">
                        <span>{item.name}</span>
                        <span className="item-sub-desc">({item.weight || '100g'})</span>
                      </div>
                      <span className="col-qty">{item.quantity}</span>
                      <span className="col-price">₹{item.price}</span>
                      <span className="col-total">₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>

                <div className="receipt-dashed-line">------------------------------------------------</div>

                <div className="receipt-summary-block">
                  <div className="receipt-summary-row">
                    <span className="mono-label bold-text">PRODUCT SUBTOTAL:</span>
                    <span className="mono-val bold-text">₹{subtotal}</span>
                  </div>

                  <div className="receipt-summary-row notice-row">
                    <span className="mono-label">DELIVERY CHARGE:</span>
                    <span className="mono-val pending-text">{fee}</span>
                  </div>

                  <div className="receipt-summary-row grand-row">
                    <span className="mono-label bold-text">FINAL PAYABLE:</span>
                    <span className="mono-val pending-text bold-text">{total}</span>
                  </div>
                </div>

                <div className="receipt-dashed-line">------------------------------------------------</div>

                <div className="receipt-payment-block">
                  <div className="receipt-meta-row">
                    <span className="mono-label">PAYMENT METHOD:</span>
                    <span className="mono-val">UPI</span>
                  </div>
                  <div className="receipt-meta-row">
                    <span className="mono-label">PAYMENT STATUS:</span>
                    <span className="mono-val badge-pending">{payment}</span>
                  </div>
                  <div className="receipt-meta-row">
                    <span className="mono-label">COD FACILITY:</span>
                    <span className="mono-val">NOT ALLOWED</span>
                  </div>
                </div>

                <div className="receipt-dashed-line">------------------------------------------------</div>

                <div className="receipt-footer">
                  <p className="disclaimer-text">
                    * <strong>Notice:</strong> This order summary receipt is generated for customer review and is NOT a GST tax invoice.
                  </p>
                  <p className="disclaimer-text">
                    * Delivery is estimated at ₹50–₹60/kg. Check My orders for your confirmed total and UPI payment.
                  </p>
                  <p className="signoff-text">Pure • Natural • Handmade • With Love</p>
                  <p className="biz-signoff">Thanks &amp; Regards, {BUSINESS_DETAILS.owner || 'R. A. Aruna'}</p>
                </div>
              </div>

              <div className="paper-tear-edge bottom-tear"></div>
            </div>
          </div>

          {showTearPrompt && (
            <div className="tear-prompt-container">
              <button
                type="button"
                onClick={handleTear}
                className="btn-tear-receipt"
                title="Tear off receipt"
              >
                <Scissors size={16} />
                <span>Tear off receipt (optional)</span>
                <ChevronDown size={14} className="bounce-arrow" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ====================================================================
          IMMEDIATE RECEIPT ACTIONS (NEVER BLOCKED BY ANIMATION)
          ==================================================================== */}
      <div className="receipt-bottom-actions">
        {/* Primary CTA: Continue to WhatsApp */}
        <a
          href={whatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleWhatsAppClick}
          className="btn btn-primary btn-lg whatsapp-primary-btn"
        >
          <MessageCircle size={22} />
          <span>Continue to WhatsApp</span>
        </a>

        <p className="pdf-whatsapp-note">
          Your order will open in a chat with {DISPLAY_WHATSAPP_NUMBER}. Tap <strong>Send</strong> inside WhatsApp.
        </p>

        {pdfStatus === 'failed' && (
          <div className="pdf-retry-notice" role="alert">
            Unable to generate the PDF right now. Click <strong>Retry PDF download</strong> below or use <strong>Print Bill</strong>.
          </div>
        )}

        {/* Secondary Actions */}
        <div className="receipt-secondary-actions">
          {onEditOrder && (
            <button
              type="button"
              onClick={onEditOrder}
              className="btn btn-secondary"
            >
              <Pencil size={16} />
              <span>Edit order</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleDownloadPDF}
            disabled={pdfStatus === 'downloading'}
            className="btn btn-secondary"
            title="Download bill PDF to your device"
          >
            <Download size={16} />
            <span>
              {pdfStatus === 'downloading'
                ? 'Preparing PDF...'
                : pdfStatus === 'downloaded'
                  ? 'Bill PDF downloaded (Save again)'
                  : pdfStatus === 'failed'
                    ? 'Retry PDF download'
                    : 'Download bill PDF'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleCopyOrderText}
            className="btn btn-secondary"
            title="Copy formatted order text if you cannot open WhatsApp"
          >
            {copyMessageStatus === 'copied' ? <Check size={16} /> : <Copy size={16} />}
            <span>
              {copyMessageStatus === 'copied'
                ? 'Order text copied'
                : copyMessageStatus === 'failed'
                  ? 'Copy failed — select text above'
                  : 'Copy order text'}
            </span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            disabled={isPrinting}
            className="btn btn-secondary"
            title="Print receipt on thermal printer or browser"
          >
            <Printer size={16} />
            <span>Print Bill</span>
          </button>
        </div>

        {onStartNewOrder && (
          <button
            type="button"
            onClick={onStartNewOrder}
            className="btn btn-ghost start-new-order-btn"
          >
            <RotateCcw size={15} />
            <span>Start a new order (clears bag)</span>
          </button>
        )}
      </div>
    </div>
  );
}
