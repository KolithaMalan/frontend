import { useEffect, useState } from 'react';
import { FiUser, FiPhone, FiMail, FiCreditCard } from 'react-icons/fi';
import Modal from '../common/Modal';
import { driversAPI } from '../../services/api';
import toast from 'react-hot-toast';

const EMPTY = { name: '', phone: '', email: '', licenseNumber: '', notes: '' };
const PHONE_RE = /^0\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Field = ({ id, label, icon: Icon, error, hint, required, ...props }) => (
  <div>
    <label htmlFor={id} className="label">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <div className="relative">
      {Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />}
      <input
        id={id}
        className={`input ${Icon ? 'pl-9' : ''} ${error ? 'input-error' : ''}`}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
    </div>
    {error ? (
      <p id={`${id}-error`} className="field-error">{error}</p>
    ) : (
      hint && <p className="field-hint">{hint}</p>
    )}
  </div>
);

const DriverFormModal = ({ isOpen, onClose, driver = null, onSuccess }) => {
  const isEditing = !!driver;
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setForm(
      driver
        ? {
            name: driver.name || '',
            phone: driver.phone || '',
            email: driver.email || '',
            licenseNumber: driver.licenseNumber || '',
            notes: driver.notes || '',
          }
        : EMPTY
    );
    setErrors({});
  }, [driver, isOpen]);

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: '' }));
  };

  const validate = () => {
    const er = {};
    if (form.name.trim().length < 2) er.name = 'Enter the driver’s full name';
    if (!PHONE_RE.test(form.phone.trim())) er.phone = 'Use a 10-digit number starting with 0 (e.g. 0771234567)';
    if (form.email && !EMAIL_RE.test(form.email.trim())) er.email = 'Enter a valid email or leave it empty';
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      licenseNumber: form.licenseNumber.trim(),
      notes: form.notes.trim(),
    };

    setSaving(true);
    try {
      if (isEditing) {
        await driversAPI.update(driver._id, payload);
        toast.success(`${payload.name} updated`);
      } else {
        await driversAPI.create(payload);
        toast.success(`${payload.name} added to drivers`);
      }
      onSuccess?.();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not save the driver. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit driver' : 'Add driver'}
      subtitle="Drivers are assigned to rides; they don’t sign in."
      size="md"
    >
      <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-6 space-y-4">
        <Field id="driver-name" label="Full name" icon={FiUser} required value={form.name} onChange={set('name')} error={errors.name} autoComplete="off" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field id="driver-phone" label="Phone" icon={FiPhone} required inputMode="tel" placeholder="0771234567" value={form.phone} onChange={set('phone')} error={errors.phone} hint="Assignment SMS goes here" />
          <Field id="driver-license" label="Licence no." icon={FiCreditCard} value={form.licenseNumber} onChange={set('licenseNumber')} />
        </div>
        <Field id="driver-email" label="Email" icon={FiMail} type="email" value={form.email} onChange={set('email')} error={errors.email} hint="Optional. Used for assignment emails." />
        <div>
          <label htmlFor="driver-notes" className="label">Notes</label>
          <textarea id="driver-notes" rows={3} className="textarea" value={form.notes} onChange={set('notes')} maxLength={500} />
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn btn-outline">Cancel</button>
          <button type="submit" disabled={saving} className="btn btn-primary">
            {saving && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
            {saving ? 'Saving...' : isEditing ? 'Save changes' : 'Add driver'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default DriverFormModal;
