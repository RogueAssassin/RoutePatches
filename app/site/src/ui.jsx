import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

export const Chev = () => (
  <svg className="drop-chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
);

export const isMobileNow = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 900px)').matches;

/** A button that opens a floating menu. `children` is a function that receives close(). */
export function MenuButton({ button, children, align = 'left', offset = 5, menuClass = '', focusFirst = true, headerMenu = false, onOpenChange }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);
  const btnRef = useRef(null);
  const menuRef = useRef(null);

  const close = () => { setOpen(false); onOpenChange?.(false); };
  const toggle = () => { setOpen((o) => { onOpenChange?.(!o); return !o; }); };

  useLayoutEffect(() => {
    if (!open || !btnRef.current) return;
    const r = btnRef.current.getBoundingClientRect();
    const mw = menuRef.current?.offsetWidth || 200;
    let left = align === 'right' ? r.right - mw : align === 'screen-right' ? window.innerWidth - mw - 8 : r.left + 1;
    left = Math.max(8, Math.min(left, window.innerWidth - mw - 8));
    const top = headerMenu && isMobileNow() ? 56 : r.bottom + offset;
    setPos({ left, top });
  }, [open, align, offset]);

  useEffect(() => {
    if (!open) return undefined;
    const down = (e) => {
      if (menuRef.current?.contains(e.target) || btnRef.current?.contains(e.target)) return;
      close();
    };
    const key = (e) => { if (e.key === 'Escape') { close(); btnRef.current?.focus(); } };
    const mv = (e) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      const items = [...(menuRef.current?.querySelectorAll('.menu-item') || [])];
      if (!items.length) return;
      e.preventDefault();
      const i = items.indexOf(document.activeElement);
      const n = e.key === 'ArrowDown' ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
      items[n].focus();
    };
    const away = () => close();
    document.addEventListener('mousedown', down);
    document.addEventListener('keydown', key);
    document.addEventListener('keydown', mv);
    window.addEventListener('resize', away);
    return () => {
      document.removeEventListener('mousedown', down);
      document.removeEventListener('keydown', key);
      document.removeEventListener('keydown', mv);
      window.removeEventListener('resize', away);
    };
  }, [open]);

  useEffect(() => {
    if (!(open && pos)) return undefined;
    const ff = typeof focusFirst === 'function' ? focusFirst() : focusFirst;
    if (!ff) return undefined;
    const menu = menuRef.current;
    const first = menu?.querySelector('.menu-item');
    first?.classList.add('hl');
    const clear = () => menu?.querySelectorAll('.hl').forEach((x) => x.classList.remove('hl'));
    menu?.addEventListener('pointermove', clear);
    menu?.addEventListener('keydown', clear);
    const f = () => first?.focus({ preventScroll: true });
    f();
    const t = setTimeout(f, 60);
    return () => { clearTimeout(t); menu?.removeEventListener('pointermove', clear); menu?.removeEventListener('keydown', clear); };
  }, [open, !!pos]);

  return (
    <>
      {button({ ref: btnRef, onClick: toggle, open })}
      {open && (
        <div ref={menuRef} className={`menu ${menuClass}`} role="menu" style={pos ? { left: pos.left, top: pos.top } : { left: 0, top: 0, visibility: 'hidden' }}>
          {children(close)}
        </div>
      )}
    </>
  );
}

export function Dialog({ title, onClose, children, wide }) {
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="dialog" role="dialog" aria-modal="true" aria-label={title} style={wide ? { width: 'min(760px, calc(100vw - 24px))' } : undefined}>
        <div className="dialog-head"><span>{title}</span><button className="btn ghost icon sm" aria-label="Close" onClick={onClose}>✕</button></div>
        <div className="dialog-body">{children}</div>
      </div>
    </div>
  );
}

export function Toast({ text }) {
  return text ? <div className="toast" role="status">{text}</div> : null;
}
