import { useEffect, useId, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX } from 'react-icons/fi';

const SIZES = {
  sm: 'sm:max-w-md',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
  xl: 'sm:max-w-4xl',
  full: 'sm:max-w-6xl',
};

/**
 * Accessible modal. On phones it slides up as a bottom sheet; on larger
 * screens it is a centred dialog. Escape and the backdrop close it.
 */
const Modal = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = 'md',
  showCloseButton = true,
  closeOnOverlay = true,
}) => {
  const titleId = useId();
  const panelRef = useRef(null);
  // Latest onClose without re-running the effect below. Parents often pass a new
  // function on every render (e.g. while typing), and re-running the effect used
  // to pull focus out of the text field after each keystroke.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onCloseRef.current?.();
    };
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Move focus into the dialog once, when it opens: a field marked
    // data-autofocus if there is one, otherwise the dialog itself
    const t = setTimeout(() => {
      const panel = panelRef.current;
      if (!panel || panel.contains(document.activeElement)) return;
      const field = panel.querySelector('[data-autofocus]');
      (field || panel).focus();
    }, 50);
    return () => {
      clearTimeout(t);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0"
            style={{ background: 'var(--overlay)' }}
            onClick={closeOnOverlay ? onClose : undefined}
          />

          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
            tabIndex={-1}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className={`relative flex flex-col w-full ${SIZES[size] || SIZES.md} max-h-[92vh] sm:max-h-[88vh] bg-surface border border-default rounded-t-2xl sm:rounded-2xl outline-none`}
            style={{ boxShadow: 'var(--shadow-pop)' }}
          >
            {(title || showCloseButton) && (
              <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4 border-b border-default">
                <div className="min-w-0">
                  {title && (
                    <h2 id={titleId} className="text-lg font-bold text-gray-900 truncate">
                      {title}
                    </h2>
                  )}
                  {subtitle && <p className="text-sm text-muted mt-0.5">{subtitle}</p>}
                </div>
                {showCloseButton && (
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close"
                    className="btn btn-ghost btn-icon -mr-2 -mt-1"
                  >
                    <FiX className="w-5 h-5" />
                  </button>
                )}
              </div>
            )}

            <div className="flex-1 overflow-y-auto overscroll-contain">{children}</div>

            {footer && <div className="px-5 sm:px-6 py-4 border-t border-default bg-surface-muted rounded-b-2xl">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default Modal;
