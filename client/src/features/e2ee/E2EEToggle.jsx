import { useState } from 'react';
import { encrypt, decrypt } from '../e2ee/crypto.js';

export default function E2EEToggle({ enabled, onToggle, value, onChange, passphrase }) {
  const [localPass, setLocalPass] = useState(passphrase || '');

  const handleToggle = async () => {
    if (!enabled) {
      if (!localPass) {
        alert('Enter a passphrase to enable E2EE');
        return;
      }
      try {
        const ct = await encrypt(value || '', localPass);
        onChange?.(ct);
        onToggle?.(true, localPass);
      } catch (e) {
        alert('Encryption failed: ' + e.message);
      }
    } else {
      if (!localPass) {
        alert('Enter passphrase to decrypt');
        return;
      }
      try {
        const pt = await decrypt(value, localPass);
        onChange?.(pt);
        onToggle?.(false, localPass);
      } catch (e) {
        alert('Decryption failed (wrong passphrase?)');
      }
    }
  };

  return (
    <div className="e2ee-toggle">
      <label className="check">
        <input type="checkbox" checked={!!enabled} onChange={handleToggle} />
        E2EE {enabled ? '(encrypted)' : '(plaintext)'}
      </label>
      <input
        type="password"
        placeholder="Passphrase"
        value={localPass}
        onChange={(e) => setLocalPass(e.target.value)}
        autoComplete="off"
      />
    </div>
  );
}
