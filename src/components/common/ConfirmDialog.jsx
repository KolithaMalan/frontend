import Modal from './Modal';
import { FiAlertTriangle, FiCheckCircle, FiInfo, FiXCircle } from 'react-icons/fi';

const TYPES = {
  warning: { icon: FiAlertTriangle, tone: 'bg-amber-50 text-amber-600', button: 'btn-warning' },
  danger: { icon: FiXCircle, tone: 'bg-red-50 text-red-600', button: 'btn-danger' },
  success: { icon: FiCheckCircle, tone: 'bg-green-50 text-green-600', button: 'btn-success' },
  info: { icon: FiInfo, tone: 'bg-primary-50 text-primary-600', button: 'btn-primary' },
};

const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm action',
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'warning',
  loading = false,
  children,
}) => {
  const config = TYPES[type] || TYPES.warning;
  const Icon = config.icon;

  return (
    <Modal isOpen={isOpen} onClose={loading ? undefined : onClose} size="sm" showCloseButton={false}>
      <div className="p-6">
        <div className="flex gap-4">
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${config.tone}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-base font-bold text-gray-900">{title}</h3>
            <p className="mt-1 text-sm text-muted">{message}</p>
            {children}
          </div>
        </div>
        <div className="flex flex-col-reverse sm:flex-row gap-2 sm:justify-end mt-6">
          <button type="button" onClick={onClose} disabled={loading} className="btn btn-outline">
            {cancelText}
          </button>
          <button type="button" onClick={onConfirm} disabled={loading} className={`btn ${config.button}`}>
            {loading && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
            {loading ? 'Working...' : confirmText}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmDialog;
