import { useEffect, useRef } from 'react';

export default function Sheet({ title, onClose, children, large }) {
  const ref = useRef(null);
  useEffect(() => { if (!ref.current.open) ref.current.showModal(); }, []);
  return (
    <dialog ref={ref} className={`sheet ${large ? 'large' : ''}`} aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }} onMouseDown={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="sheet-in"><div className="sheet-h"><h2>{title}</h2><button className="x" onClick={onClose} aria-label="Fermer">×</button></div>{children}</div>
    </dialog>
  );
}
