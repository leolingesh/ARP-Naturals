import {usePreferences} from '../context/preferences';
import {tamilProduct,label} from '../data/tamil';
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
  const {t}=usePreferences();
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

  // Lazy-load jsPDF only when Download PDF is clicked
  const handleDownloadPDF = async () => {
    if (pdfStatus === 'downloading') return;
    setPdfState({ key: snapshotKey, status: 'downloading' });

    try {
      const {saveInvoice}=await import('../lib/invoice');
      saveInvoice({orderRef,orderDate,customer,fullAddress,items,subtotal,fee,total,payment,status,pdfFilename});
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
          `${idx + 1}. ${item.name} (${item.weight || '100g'}) — ${item.quantity} × ₹${item.price} = ₹${(item.price * item.quantity).toFixed(2)}`
      )
      .join('\n');

    return [
      "ARP NATURAL'S – ORDER SUMMARY",
      `Order Reference: ${orderRef}`,
      `Date: ${orderDate}`,
      '',
      'ORDER ITEMS',
      itemsBlock,
      '',
      'BILL SUMMARY',
      `Product Subtotal: ₹${subtotal}`,
      'Delivery Charge: '+fee,
      'Order total: '+total,
      'Order status: '+status,
      'Payment Status: '+payment,
      '',
      'Please check the saved bill for this reference.'
    ].join('\n');
  }, [items, orderDate, orderRef, subtotal, payment, status, fee, total]);

  const whatsAppUrl = useMemo(() => {
    if (!isValidOrder) return '#';
    const message=buildOrderMessage();
    const url=buildWhatsAppUrl(message);
    if(url.length<=1900) return url;
    // Keep very large baskets within chat deep-link limits.
    return buildWhatsAppUrl(message.split('ORDER ITEMS')[0]+
      'Full item list saved in the store. Please look up this reference.\n\nBILL SUMMARY'+
      message.split('BILL SUMMARY').at(-1));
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
            <h2 className="banner-heading">{t("Order Receipt Ready","ஆர்டர் ரசீது தயார்")}</h2>
            <p className="banner-subtext">
              {t("Order Reference:","ஆர்டர் எண்")} <strong className="ref-code">{orderRef}</strong>
              <button
                type="button"
                onClick={handleCopyReference}
                className="copy-ref-btn"
                title={t("Copy Order Reference","ஆர்டர் எண்ணை நகலெடு")}
              >
                {copied ? <Check size={14} color="#536B50" /> : <Copy size={14} />}
                <span>{copied ? t('Copied','நகலெடுத்தது') : t('Copy','நகலெடு')}</span>
              </button>
            </p>
          </div>
        </div>

        {/* Immediate Top Actions */}
        <div className="receipt-quick-buttons">
          <a href={whatsAppUrl} target="_blank" rel="noopener noreferrer" onClick={handleWhatsAppClick} className="btn btn-primary">
            <MessageCircle size={17} /> {t("Continue to WhatsApp","வாட்ஸ்அப்பைத் திற")}
          </a>
          {onEditOrder && (
            <button
              type="button"
              onClick={onEditOrder}
              className="btn btn-outline btn-sm"
              style={{ color: '#292D26', borderColor: '#C8BFB3' }}
            >
              <Pencil size={14} />
              <span>{t("Edit order","ஆர்டரைத் திருத்து")}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleDownloadPDF}
            disabled={pdfStatus === 'downloading'}
            className="btn btn-secondary btn-sm"
            title={t("Download PDF copy","ரசீதைப் பதிவிறக்கு")}
          >
            <Download size={15} />
            <span>
              {pdfStatus === 'downloading'
                ? t('Preparing PDF...','ரசீது தயாராகிறது…')
                : pdfStatus === 'downloaded'
                  ? t('Bill PDF downloaded','ரசீது பதிவிறக்கப்பட்டது')
                  : pdfStatus === 'failed'
                    ? t('Retry PDF download','மீண்டும் பதிவிறக்கு')
                    : t('Download invoice PDF','ரசீதைப் பதிவிறக்கு')}
            </span>
          </button>
        </div>
      </div>

      {/* Accurate WhatsApp Next-Step Guidance */}
      {whatsappOpened ? (
        <div className="receipt-status-callout callout-info">
          <ExternalLink size={22} className="callout-icon" />
          <div className="callout-content">
            <strong className="callout-title">{t("Send your order in WhatsApp","வாட்ஸ்அப்பில் ஆர்டரை அனுப்பு")}</strong>
            <p className="instruction-highlight">
              {t("Check the prefilled order in your chat with","வாட்ஸ்அப்பில் தயாரான செய்தியையும் கடை எண்ணையும் சரிபாருங்கள்")} <strong>{DISPLAY_WHATSAPP_NUMBER}</strong> {t("(R. A. Aruna). Please tap"," (ஆர். ஏ. அருணா). பிறகு")} <strong>{t("Send","அனுப்பு")}</strong> {t("inside WhatsApp to deliver your order.","என்பதை அழுத்துங்கள்.")}
            </p>
            <p className="instruction-sub">
              {t("Your order is saved in My orders. Check My orders for updated payment and delivery details.","‘என் ஆர்டர்கள்’ பகுதியில் ஆர்டர் சேமிக்கப்பட்டது. பணம் மற்றும் விநியோக நிலையை அங்கே பார்க்கலாம்.")}
            </p>
          </div>
        </div>
      ) : (
        <div className="receipt-status-callout callout-info">
          <ShieldCheck size={22} className="callout-icon" />
          <div className="callout-content">
            <strong className="callout-title">{t("Contact the shop on WhatsApp","வாட்ஸ்அப்பில் தொடர்புகொள்")}</strong>
            <p className="instruction-highlight">
              {t("Review your receipt below, then tap","ரசீதைச் சரிபார்த்த பின்")} <strong>{t("Continue to WhatsApp","வாட்ஸ்அப்பைத் திற")}</strong> {t("to open the shop chat with your order reference and summary. You will still need to tap","என்பதை அழுத்தி கடைக்கான செய்தியைத் திறக்கவும்.")} <strong>{t("Send","அனுப்பு")}</strong> {t("inside WhatsApp.","என்பதை வாட்ஸ்அப்பில் அழுத்துங்கள்.")}
            </p>
            <p className="instruction-sub">
              {t("Confirm the shop number before sending. WhatsApp:","அனுப்பும் முன் கடை எண்ணை உறுதி செய்யுங்கள். வாட்ஸ்அப்")} <strong>{DISPLAY_WHATSAPP_NUMBER}</strong> {t("(R. A. Aruna). See My orders for current payment and tracking details.","(ஆர். ஏ. அருணா). பணம் மற்றும் கண்காணிப்புக்கு ‘என் ஆர்டர்கள்’ பகுதியைப் பாருங்கள்.")}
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
              <span className="printer-model-text">{t("POS-80 THERMAL RECEIPT PRINTER","ரசீது அச்சுப்பொறி")}</span>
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
                      ? t('Printing in progress...','அச்சிடுகிறது…')
                      : isSeparated
                        ? t('Receipt detached','ரசீது பிரிக்கப்பட்டது')
                        : isIntroPhase
                          ? t('Initializing printer...','அச்சுப்பொறி தயாராகிறது…')
                          : t('Printer Ready','அச்சுப்பொறி தயார்')
                  }
                ></span>
                <span className="printer-led-label">
                  {isPrintingPhase
                    ? t('PRINTING','அச்சிடுகிறது')
                    : isSeparated
                      ? t('DETACHED','பிரிக்கப்பட்டது')
                      : isIntroPhase
                        ? t('WARMING UP','தயாராகிறது')
                        : t('READY','தயார்')}
                </span>
              </div>
              <div className="printer-fake-btn" title={t("Thermal Paper Feed","ரசீது காகிதம்")}>
                <span>{t("FEED","நகர்த்து")}</span>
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
                    <span>{t("TEAR LINE","கிழிக்கும் இடம்")}</span>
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
                  <p className="receipt-tagline">{t("Homemade Products • Pure & Natural","இயற்கை வீட்டுத் தயாரிப்புகள்")}</p>
                  <p className="receipt-owner-contact">
                    {t("Founder:","நிறுவனர்")} {t(BUSINESS_DETAILS.owner || 'R. A. Aruna','ஆர். ஏ. அருணா')} {t("• Phone:","• தொலைபேசி")} {LOCAL_WHATSAPP_NUMBER}
                  </p>
                </div>

                <div className="receipt-dashed-line">------------------------------------------------</div>

                <div className="receipt-meta-block">
                  <div className="receipt-meta-row">
                    <span className="mono-label">{t("ORDER REF:","ஆர்டர் எண்")}</span>
                    <span className="mono-val bold-text">{orderRef}</span>
                  </div>
                  <div className="receipt-meta-row">
                    <span className="mono-label">{t("DATE & TIME:","தேதியும் நேரமும்")}</span>
                    <span className="mono-val">{orderDate}</span>
                  </div>
                  <div className="receipt-meta-row">
                    <span className="mono-label">{t("ORDER STATUS:","ஆர்டர் நிலை")}</span>
                    <span className={`mono-val ${whatsappOpened ? 'badge-pending' : 'badge-ready'}`}>
                      {t(status,label(status))}
                    </span>
                  </div>
                </div>

                <div className="receipt-dashed-line">------------------------------------------------</div>

                <div className="receipt-customer-block">
                  <span className="section-mono-title">{t("CUSTOMER INFORMATION","வாடிக்கையாளர் விவரங்கள்")}</span>
                  <div className="receipt-meta-row">
                    <span className="mono-label">{t("Name:","பெயர்")}</span>
                    <span className="mono-val">{customer.name}</span>
                  </div>
                  <div className="receipt-meta-row">
                    <span className="mono-label">{t("Mobile:","கைப்பேசி")}</span>
                    <span className="mono-val">{customer.phone}</span>
                  </div>
                  {customer.email && (
                    <div className="receipt-meta-row">
                      <span className="mono-label">{t("Email:","மின்னஞ்சல்")}</span>
                      <span className="mono-val">{customer.email}</span>
                    </div>
                  )}
                  <div className="receipt-address-block">
                    <span className="mono-label">{t("Delivery Address:","முகவரி")}</span>
                    <p className="address-val">{fullAddress}</p>
                  </div>
                </div>

                <div className="receipt-dashed-line">------------------------------------------------</div>

                <div className="receipt-items-table">
                  <div className="receipt-items-head">
                    <span className="col-item">{t("ITEM DESCRIPTION","பொருள்")}</span>
                    <span className="col-qty">{t("QTY","அளவு")}</span>
                    <span className="col-price">{t("PRICE","விலை")}</span>
                    <span className="col-total">{t("TOTAL","மொத்தம்")}</span>
                  </div>
                  <div className="receipt-dashed-line line-thin">------------------------------------------------</div>

                  {items.map((item) => (
                    <div key={item.id} className="receipt-item-row">
                      <div className="col-item item-name-text">
                        <span>{t(item.name,tamilProduct(item).name)}</span>
                        <span className="item-sub-desc">({t(item.weight || '100g',label(item.weight||'100g'))})</span>
                      </div>
                      <span className="col-qty">{item.quantity}</span>
                      <span className="col-price">₹{item.price}</span>
                      <span className="col-total">₹{(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="receipt-dashed-line">------------------------------------------------</div>

                <div className="receipt-summary-block">
                  <div className="receipt-summary-row">
                    <span className="mono-label bold-text">{t("PRODUCT SUBTOTAL:","பொருட்களின் மொத்தம்")}</span>
                    <span className="mono-val bold-text">₹{subtotal}</span>
                  </div>

                  <div className="receipt-summary-row notice-row">
                    <span className="mono-label">{t("DELIVERY CHARGE:","விநியோகக் கட்டணம்")}</span>
                    <span className="mono-val pending-text">{t(fee,label(fee))}</span>
                  </div>

                  <div className="receipt-summary-row grand-row">
                    <span className="mono-label bold-text">{t("ORDER TOTAL:","ஆர்டர் மொத்தம்")}</span>
                    <span className="mono-val pending-text bold-text">{t(total,label(total))}</span>
                  </div>
                </div>

                <div className="receipt-dashed-line">------------------------------------------------</div>

                <div className="receipt-payment-block">
                  <div className="receipt-meta-row">
                    <span className="mono-label">{t("PAYMENT METHOD:","பணம் செலுத்தும் முறை")}</span>
                    <span className="mono-val">UPI</span>
                  </div>
                  <div className="receipt-meta-row">
                    <span className="mono-label">{t("PAYMENT STATUS:","பணநிலை")}</span>
                    <span className="mono-val badge-pending">{t(payment,label(payment))}</span>
                  </div>
                  <div className="receipt-meta-row">
                    <span className="mono-label">{t("COD FACILITY:","பொருளைப் பெறும்போது பணம்")}</span>
                    <span className="mono-val">{t("NOT ALLOWED","வசதி இல்லை")}</span>
                  </div>
                </div>

                <div className="receipt-dashed-line">------------------------------------------------</div>

                <div className="receipt-footer">
                  <p className="disclaimer-text">
                    * <strong>{t("Notice:","குறிப்பு")}</strong> {t("This order summary receipt is generated for customer review and is NOT a GST tax invoice.","இது வாடிக்கையாளர் சரிபார்ப்புக்கான ஆர்டர் சுருக்கம். GST வரி ரசீது அல்ல.")}
                  </p>
                  <p className="disclaimer-text">
                    {t("* Delivery is estimated at ₹50–₹60/kg. Check My orders for your confirmed total and UPI payment.","* கிலோவுக்கு சுமார் ₹50–₹60. இறுதித் தொகைக்கும் UPI மூலம் செலுத்தவும் ‘என் ஆர்டர்கள்’ பகுதியைப் பாருங்கள்.")}
                  </p>
                  <p className="signoff-text">{t("Pure • Natural • Handmade • With Love","தூய்மை • இயற்கை • கைவினை • அன்புடன்")}</p>
                  <p className="biz-signoff">{t("Thanks & Regards,","நன்றியுடன்")} {t(BUSINESS_DETAILS.owner || 'R. A. Aruna','ஆர். ஏ. அருணா')}</p>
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
                title={t("Tear off receipt","ரசீதைக் கிழி")}
              >
                <Scissors size={16} />
                <span>{t("Tear off receipt (optional)","ரசீதைக் கிழி (விருப்பம்)")}</span>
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
          <span>{t("Continue to WhatsApp","வாட்ஸ்அப்பைத் திற")}</span>
        </a>

        <p className="pdf-whatsapp-note">
          {t("For large orders the chat uses a short summary. Attach the PDF manually if needed. Your order will open in a chat with","பெரிய ஆர்டர்களுக்குச் சுருக்கமான செய்தி திறக்கும். தேவைப்பட்டால் ரசீதைக் கோப்பாக இணைக்கவும். கடை எண்")} {DISPLAY_WHATSAPP_NUMBER}{t(". Tap",".")} <strong>{t("Send","அனுப்பு")}</strong> {t("inside WhatsApp.","என்பதை வாட்ஸ்அப்பில் அழுத்துங்கள்.")}
        </p>

        {pdfStatus === 'failed' && (
          <div className="pdf-retry-notice" role="alert">
            {t("Unable to generate the PDF right now. Click","இப்போது ரசீதை உருவாக்க முடியவில்லை. மீண்டும் முயலுங்கள்")} <strong>{t("Retry PDF download","மீண்டும் பதிவிறக்கு")}</strong> {t("below or use","அல்லது")} <strong>{t("Print Bill","ரசீதை அச்சிடு")}</strong>.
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
              <span>{t("Edit order","ஆர்டரைத் திருத்து")}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleDownloadPDF}
            disabled={pdfStatus === 'downloading'}
            className="btn btn-secondary"
            title={t("Download bill PDF to your device","ரசீதைச் சாதனத்தில் பதிவிறக்கு")}
          >
            <Download size={16} />
            <span>
              {pdfStatus === 'downloading'
                ? t('Preparing PDF...','ரசீது தயாராகிறது…')
                : pdfStatus === 'downloaded'
                  ? t('Bill PDF downloaded (Save again)','மீண்டும் சேமி')
                  : pdfStatus === 'failed'
                    ? t('Retry PDF download','மீண்டும் பதிவிறக்கு')
                    : t('Download invoice PDF','ரசீதைப் பதிவிறக்கு')}
            </span>
          </button>

          <button
            type="button"
            onClick={handleCopyOrderText}
            className="btn btn-secondary"
            title={t("Copy formatted order text if you cannot open WhatsApp","வாட்ஸ்அப் திறக்காவிட்டால் ஆர்டரை நகலெடு")}
          >
            {copyMessageStatus === 'copied' ? <Check size={16} /> : <Copy size={16} />}
            <span>
              {copyMessageStatus === 'copied'
                ? t('Order text copied','ஆர்டர் நகலெடுக்கப்பட்டது')
                : copyMessageStatus === 'failed'
                  ? t('Copy failed — select text above','நகலெடுக்க முடியவில்லை. மேலே தேர்ந்தெடுக்கவும்')
                  : t('Copy order text','ஆர்டரை நகலெடு')}
            </span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            disabled={isPrinting}
            className="btn btn-secondary"
            title={t("Print receipt on thermal printer or browser","ரசீதை அச்சிடு")}
          >
            <Printer size={16} />
            <span>{t("Print Bill","ரசீதை அச்சிடு")}</span>
          </button>
        </div>

        {onStartNewOrder && (
          <button
            type="button"
            onClick={onStartNewOrder}
            className="btn btn-ghost start-new-order-btn"
          >
            <RotateCcw size={15} />
            <span>{t("Start a new order (clears bag)","புதிய ஆர்டர் (பை காலியாகும்)")}</span>
          </button>
        )}
      </div>
    </div>
  );
}
