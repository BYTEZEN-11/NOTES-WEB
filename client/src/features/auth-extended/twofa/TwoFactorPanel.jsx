import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { twoFactorService } from '../../../api/services.js';

export default function TwoFactorPanel() {
  const [setup, setSetup] = useState(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);

  const start = async () => {
    setBusy(true);
    try {
      const r = await twoFactorService.setup();
      setSetup(r?.data || {});
    } catch (e) {
      toast.error(e.response?.data?.message || '2FA setup unavailable');
    } finally {
      setBusy(false);
    }
  };

  const verify = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    setBusy(true);
    try {
      await twoFactorService.verify(code.trim());
      toast.success('2FA enabled');
      setSetup(null);
      setCode('');
    } catch (e2) {
      toast.error(e2.response?.data?.message || 'Invalid code');
    } finally {
      setBusy(false);
    }
  };

  const disable = async () => {
    const c = prompt('Enter your current 2FA code to disable:');
    if (!c) return;
    try {
      await twoFactorService.disable(c);
      toast.success('2FA disabled');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    }
  };

  return (
    <section className="twofa-panel">
      <header>
        <h3>Two-Factor Authentication</h3>
        <p className="muted small">Use an authenticator app for a second sign-in factor.</p>
      </header>
      {!setup ? (
        <button type="button" className="btn primary" onClick={start} disabled={busy}>
          {busy ? 'Setting up…' : 'Enable 2FA'}
        </button>
      ) : (
        <form className="twofa-setup" onSubmit={verify}>
          <p>Scan this QR with your authenticator app:</p>
          {setup.qrDataUrl ? <img src={setup.qrDataUrl} alt="2FA QR" /> : null}
          {setup.secret ? <code className="twofa-secret">{setup.secret}</code> : null}
          <input
            placeholder="6-digit code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            maxLength={8}
            inputMode="numeric"
            autoComplete="one-time-code"
          />
          <button type="submit" className="btn primary" disabled={busy}>Verify & enable</button>
          <button type="button" className="btn ghost" onClick={() => setSetup(null)}>Cancel</button>
        </form>
      )}
      <button type="button" className="btn ghost small danger" onClick={disable}>Disable 2FA</button>
    </section>
  );
}
