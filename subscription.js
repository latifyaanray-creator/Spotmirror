/* SpotMirror Subscriptions UI. Prices shown here are DISPLAY ONLY: the backend recalculates the amount
   from (planId, term) and is the only thing that can mark a payment successful or activate a subscription. */
(() => {
  const API = window.SM_API_BASE || '/api';
  const KES = n => 'KSh ' + Number(n).toLocaleString('en-KE');
  const PLANS = [
    { id: 'individual', name: 'Individual', price: 280, rec: true, features: ['One account', 'Ad-free listening', 'Unlimited music streaming', 'Offline listening', 'Unlimited skips'] },
    { id: 'student', name: 'Student', price: 150, features: ['One student account', 'Discounted subscription', 'Ad-free listening', 'Offline listening', 'Student verification before activation'] },
    { id: 'duo', name: 'Duo', price: 450, features: ['Two separate accounts', 'Individual music recommendations', 'Shared subscription', 'Separate listening experiences'] },
    { id: 'family', name: 'Family', price: 650, features: ['Up to four individual accounts', 'Separate music libraries', 'Individual recommendations', 'Parental controls'] }
  ];
  const PREPAID = { '3m': { label: '3 Months', price: 770, months: 3 }, '6m': { label: '6 Months', price: 1500, months: 6 }, '1y': { label: '1 Year', price: 2600, months: 12 } };
  const S = { view: 'plans', billing: 'monthly', term: '3m', plan: null, method: 'mpesa', status: null, busy: false };
  let timer = null;

  const $ = (s, r = document) => r.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const root = () => $('#sm-subs');
  const planOf = id => PLANS.find(p => p.id === id);
  const termFor = p => (p.id === 'individual' && S.billing === 'prepaid') ? S.term : 'monthly';
  const amountFor = (p, t) => t === 'monthly' ? p.price : PREPAID[t].price;
  const termLabel = t => t === 'monthly' ? 'Monthly' : PREPAID[t].label;

  async function api(path, opts = {}) {
    const res = await fetch(API + path, { credentials: 'include', headers: { 'Content-Type': 'application/json' }, ...opts });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || (res.status === 401 ? 'Please sign in to subscribe.' : res.status === 404 || res.status === 501 ? 'Payments are not connected yet.' : 'Something went wrong. Please try again.'));
    return data;
  }

  /* ---------- views ---------- */
  function plansView() {
    const pre = S.billing === 'prepaid';
    if (pre) return prepaidView();
    return `<h1>Choose your SpotMirror plan</h1><p class="sub">Cancel anytime. Prices in Kenyan shillings.</p>
    <div class="sm-seg" role="group" aria-label="Billing option">
      <button data-billing="monthly" aria-pressed="${!pre}">Monthly</button>
      <button data-billing="prepaid" aria-pressed="${pre}">Prepaid</button></div>
    <div class="sm-grid">${PLANS.map(p => {
      const t = termFor(p), indPre = pre && p.id === 'individual';
      const save = indPre ? PREPAID[t].months * p.price - PREPAID[t].price : 0;
      return `<article class="sm-plan${p.rec ? ' rec' : ''}">${p.rec ? '<span class="sm-badge">RECOMMENDED</span>' : ''}
        <h3>${p.name}</h3>
        <div class="sm-price">${KES(amountFor(p, t))} <small>${indPre ? '/ ' + PREPAID[t].label.toLowerCase() : '/ month'}</small></div>
        <div class="sm-save">${save > 0 ? 'Save ' + KES(save) : (pre && !indPre ? 'Monthly billing only' : '')}</div>
        ${indPre ? `<div class="sm-terms">${Object.entries(PREPAID).map(([k, v]) => `<button data-term="${k}" aria-pressed="${S.term === k}">${v.label}</button>`).join('')}</div>` : ''}
        <ul>${p.features.map(f => `<li>${f}</li>`).join('')}</ul>
        <button class="sm-btn" data-subscribe="${p.id}">Subscribe</button></article>`;
    }).join('')}</div>
    <p class="sm-note">Prepaid options are available for Individual. Student plan requires verification before activation.</p>`;
  }

  function prepaidView() {
    const ind = planOf('individual');
    return `<h1>Prepaid Individual plans</h1><p class="sub">Pay once for 3 months, 6 months or a full year. Prices in Kenyan shillings.</p>
    <div class="sm-seg" role="group" aria-label="Billing option">
      <button data-billing="monthly" aria-pressed="false">Monthly</button>
      <button data-billing="prepaid" aria-pressed="true">Prepaid</button></div>
    <div class="sm-grid">${Object.entries(PREPAID).map(([k, v]) => {
      const save = v.months * ind.price - v.price, best = k === '1y';
      return `<article class="sm-plan${best ? ' rec' : ''}">${best ? '<span class="sm-badge">BEST VALUE</span>' : ''}
        <h3>Individual · ${v.label}</h3>
        <div class="sm-price">${KES(v.price)} <small>/ ${v.label.toLowerCase()}</small></div>
        <div class="sm-save">Save ${KES(save)}</div>
        <ul>${ind.features.map(f => `<li>${f}</li>`).join('')}</ul>
        <button class="sm-btn" data-subscribe="individual" data-pterm="${k}">Subscribe</button></article>`;
    }).join('')}</div>
    <p class="sm-note">Prepaid plans are for Individual only. Switch to Monthly to see Student, Duo and Family.</p>`;
  }

  function checkoutView() {
    const p = planOf(S.plan.id), t = S.plan.term, amt = amountFor(p, t);
    const st = S.status ? `<div class="sm-status ${S.status.kind}" role="status" aria-live="polite">${S.status.kind === 'processing' ? '<span class="sm-spin"></span>' : ''}<div>${esc(S.status.msg)}${S.status.retry ? `<br><button class="sm-link" data-check>Check status again</button>` : ''}</div></div>` : '';
    const dis = S.busy ? 'disabled' : '';
    return `<button class="sm-link" data-back>← Back to plans</button><h1>Checkout</h1><p class="sub">Secure payment. Your subscription activates after we verify the payment.</p>
    <div class="sm-checkout">
      <div class="sm-box"><h3 style="margin-top:0">Order summary</h3>
        <div class="sm-row"><span>Plan</span><span>${p.name}</span></div>
        <div class="sm-row"><span>Billing</span><span>${termLabel(t)}</span></div>
        <div class="sm-row total"><span>Total</span><span class="sm-total">${KES(amt)}</span></div></div>
      <div class="sm-box"><h3 style="margin-top:0">Payment method</h3>
        <div class="sm-methods">
          <button data-method="mpesa" aria-pressed="${S.method === 'mpesa'}"><span class="sm-logo-mpesa">M-PESA</span>Pay with M-Pesa</button>
          <button data-method="visa" aria-pressed="${S.method === 'visa'}"><span class="sm-logo-visa">VISA</span>Pay with card</button></div>
        ${S.method === 'mpesa' ? `
          <label for="sm-phone">Safaricom phone number</label>
          <input id="sm-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="07XX XXX XXX" value="${esc(S.phone || '')}">
          <div class="sm-row"><span>Amount</span><span><b>${KES(amt)}</b></span></div>
          <button class="sm-btn" data-pay-mpesa ${dis}>${S.busy ? 'Processing…' : 'Pay with M-Pesa'}</button>
          <p class="sm-note">You will get a prompt on your phone. Enter your M-Pesa PIN to approve.</p>` : `
          <label>Cardholder name</label><div class="sm-hosted" data-gw-field="name"></div>
          <label>Card number</label><div class="sm-hosted" data-gw-field="number"></div>
          <div class="sm-cols"><div><label>Expiry date</label><div class="sm-hosted" data-gw-field="expiry"></div></div>
            <div><label>CVV</label><div class="sm-hosted" data-gw-field="cvv"></div></div></div>
          <button class="sm-btn" style="margin-top:16px" data-pay-visa ${dis}>${S.busy ? 'Processing…' : 'Pay with Visa'}</button>
          <p class="sm-note">Card details are entered in your payment provider's secure fields and never reach SpotMirror's servers.</p>`}
        ${st}</div></div>`;
  }

  function receiptView() {
    const r = S.receipt;
    return `<div class="sm-receipt"><div class="brand">♫ SpotMirror</div><div class="sm-tick">✓</div>
      <h1>Payment successful</h1><p class="sub">A confirmation has been sent to you.</p>
      <div class="sm-box">
        <div class="sm-row"><span>Package</span><span>${esc(r.planName)}${r.termLabel ? ' · ' + esc(r.termLabel) : ''}</span></div>
        <div class="sm-row"><span>Amount paid</span><span>${KES(r.amount)}</span></div>
        <div class="sm-row"><span>Payment method</span><span>${esc(r.method)}</span></div>
        <div class="sm-row"><span>Transaction reference</span><span>${esc(r.reference)}</span></div>
        <div class="sm-row"><span>Start date</span><span>${esc(fmt(r.startDate))}</span></div>
        <div class="sm-row"><span>Expiry date</span><span>${esc(fmt(r.expiryDate))}</span></div></div>
      ${r.verificationRequired ? '<p class="sm-note">Student verification is required before your plan activates. Check your email for next steps.</p>' : ''}
      <button class="sm-btn" data-continue>Continue to SpotMirror</button></div>`;
  }
  const fmt = d => { const x = new Date(d); return isNaN(x) ? String(d) : x.toLocaleDateString('en-KE', { day: 'numeric', month: 'long', year: 'numeric' }); };

  function render() {
    const el = root(); if (!el) return;
    el.innerHTML = (S.view === 'plans' ? plansView() : S.view === 'checkout' ? checkoutView() : receiptView()) + '<button class="sm-x" data-close aria-label="Close">✕</button>';
  }

  /* ---------- payment flows ---------- */
  const setStatus = (kind, msg, retry) => { S.status = kind ? { kind, msg, retry } : null; render(); };
  function normPhone(raw) {
    const d = String(raw).replace(/[\s\-+()]/g, '');
    const m = d.match(/^(?:254|0)?([17]\d{8})$/);
    return m ? '254' + m[1] : null;
  }

  async function payMpesa() {
    const phone = normPhone($('#sm-phone')?.value || '');
    S.phone = $('#sm-phone')?.value || '';
    if (!phone) return setStatus('failed', 'Enter a valid Safaricom number, e.g. 0712 345 678.');
    S.busy = true; setStatus('processing', 'Sending the payment request to your phone…');
    try {
      const { paymentId } = await api('/payments/mpesa/stk', { method: 'POST', body: JSON.stringify({ planId: S.plan.id, term: S.plan.term, phone }) });
      S.paymentId = paymentId;
      setStatus('processing', 'Check your phone and enter your M-Pesa PIN to approve the payment.');
      poll(paymentId);
    } catch (e) { S.busy = false; setStatus('failed', e.message); }
  }

  async function payVisa() {
    S.busy = true; setStatus('processing', 'Opening secure card payment…');
    try {
      const s = await api('/payments/card/session', { method: 'POST', body: JSON.stringify({ planId: S.plan.id, term: S.plan.term, returnUrl: location.origin + location.pathname }) });
      if (s.redirectUrl) { sessionStorage.setItem('sm_pay', s.paymentId); location.assign(s.redirectUrl); return; }
      // Hosted-fields providers: mount their SDK into [data-gw-field] here using s.clientToken.
      window.SM_CARD_GATEWAY?.mount?.(s, document.querySelectorAll('[data-gw-field]'));
      S.paymentId = s.paymentId; S.busy = false;
      setStatus('pending', 'Complete the card details above to finish payment.');
    } catch (e) { S.busy = false; setStatus('failed', e.message); }
  }

  function poll(id, tries = 0) {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      try {
        const r = await api('/payments/' + encodeURIComponent(id) + '/status');
        if (r.status === 'SUCCESS' && r.receipt) { S.busy = false; S.receipt = r.receipt; S.view = 'receipt'; return render(); }
        if (r.status === 'FAILED') { S.busy = false; return setStatus('failed', r.message || 'Payment was not completed. You have not been charged.'); }
      } catch (e) { /* transient; keep polling */ }
      if (tries >= 40) { S.busy = false; return setStatus('pending', 'Still waiting for confirmation. If you approved the payment, it will be confirmed shortly.', true); }
      poll(id, tries + 1);
    }, tries === 0 ? 2000 : 3000);
  }

  /* ---------- events ---------- */
  document.addEventListener('click', e => {
    const el = root(); if (!el || !el.contains(e.target)) return;
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.billing) { S.billing = d.billing; render(); }
    else if (d.term) { S.term = d.term; render(); }
    else if (d.subscribe) { if (d.pterm) S.term = d.pterm; S.plan = { id: d.subscribe, term: termFor(planOf(d.subscribe)) }; S.view = 'checkout'; S.status = null; S.busy = false; render(); scrollTo0(); }
    else if (d.method) { S.phone = $('#sm-phone')?.value || S.phone; S.method = d.method; S.status = null; render(); }
    else if ('payMpesa' in d) payMpesa();
    else if ('payVisa' in d) payVisa();
    else if ('check' in d && S.paymentId) { S.busy = true; setStatus('processing', 'Checking payment status…'); poll(S.paymentId); }
    else if ('back' in d) { clearTimeout(timer); S.view = 'plans'; S.status = null; S.busy = false; render(); }
    else if ('continue' in d) { api_close(); }
    else if ('close' in d) { clearTimeout(timer); S.busy = false; root().hidden = true; }
  });
  const scrollTo0 = () => root()?.scrollTo?.({ top: 0, behavior: 'smooth' });
  const api_close = () => { root().hidden = true; window.dispatchEvent(new CustomEvent('spotmirror:subscribed', { detail: S.receipt })); };

  /* ---------- public API ---------- */
  window.SpotMirrorSubs = {
    open() { root().hidden = false; S.view = 'plans'; S.status = null; render(); },
    close() { root().hidden = true; }
  };
  // Returning from a hosted card page: resume verification (the server, not this URL, decides success).
  document.addEventListener('DOMContentLoaded', () => {
    const id = sessionStorage.getItem('sm_pay');
    if (id && root()) {
      sessionStorage.removeItem('sm_pay');
      root().hidden = false; S.view = 'checkout'; S.method = 'visa'; S.paymentId = id; S.busy = true;
      S.plan = { id: 'individual', term: 'monthly' };
      api('/payments/' + encodeURIComponent(id) + '/status').then(r => {
        if (r.status === 'SUCCESS' && r.receipt) { S.receipt = r.receipt; S.view = 'receipt'; render(); }
        else { S.busy = false; if (r.plan) S.plan = r.plan; setStatus(r.status === 'FAILED' ? 'failed' : 'pending', r.message || 'Your card payment is pending confirmation.', r.status !== 'FAILED'); }
      }).catch(e => { S.busy = false; render(); setStatus('failed', e.message); });
    }
  });
})();
