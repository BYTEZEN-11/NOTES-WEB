import { useState } from 'react';
import toast from 'react-hot-toast';
import { emailVerifyService, passwordResetService } from '../../../api/services.js';

export default function EmailVerificationPanel() {
  const [busy, setBusy] = useState(false);

  const request = async () => {
    setBusy(true);
    try {
      await emailVerifyService.request();
      toast.success('If your account is unverified, a verification email was sent.');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to send');
    } finally {
      setBusy(false);
    }
  };

  const sendReset = async () => {
    const email = prompt('Enter your account email:');
    if (!email) return;
    setBusy(true);
    try {
      await passwordResetService.request(email);
      toast.success('If that email exists, a reset link was sent.');
    } catch (e) {
      toast.error('Failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="email-verify-panel">
      <header>
        <h3>Email & password</h3>
        <p className="muted small">Verify your email or reset your password.</p>
      </header>
      <div className="email-verify-actions">
        <button type="button" className="btn ghost" onClick={request} disabled={busy}>
          Resend verification email
        </button>
        <button type="button" className="btn ghost" onClick={sendReset} disabled={busy}>
          Send password reset link
        </button>
      </div>
    </section>
  );
}
