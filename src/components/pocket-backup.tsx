import { useState, type ChangeEvent } from "react";
import { decodeGuestBackup, encodeGuestBackup, guestTrackerTitle, type GuestProfile } from "../lib/pocket-guest";
import { PocketDialog } from "./pocket-dialog";

export function PocketBackup({ profile, close, restore }: {
  profile: GuestProfile | null;
  close: () => void;
  restore: (profile: GuestProfile) => Promise<void>;
}) {
  const [candidate, setCandidate] = useState<GuestProfile | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const installed = window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;

  const download = () => {
    if (!profile) return;
    const url = URL.createObjectURL(new Blob([encodeGuestBackup(profile)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "pocket-sidekick-backup.json";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const chooseFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    setError("");
    setCandidate(null);
    setBusy(true);
    try {
      const next = file.size <= 10_000_000 ? decodeGuestBackup(await file.text()) : null;
      if (!next) {
        setError("Choose a valid Pocket Sidekick backup file.");
        return;
      }
      if (profile) setCandidate(next);
      else await restore(next);
    } catch {
      setError("Couldn’t open that backup. Try choosing the file again.");
    } finally {
      setBusy(false);
    }
  };

  return <PocketDialog title="Install & backup" close={close}>
    <div className="pocket-backup">
      {!installed && <section>
        <h3>Add to your Home Screen</h3>
        <p>On iPhone or iPad, open this link in Safari. Tap Share, then Add to Home Screen. Open Pocket from its new icon to set up your sidekick.</p>
        <p>On Android or desktop, look for Install or Add to Home Screen in your browser menu.</p>
      </section>}
      <section>
        <h3>Move or back up your progress</h3>
        <p>Your progress is saved in this browser or installed app. To move your character, goals, and history to another browser or Home Screen app, export a backup here and open the file there.</p>
        <div className="pocket-backup-actions">
          {profile && <button type="button" className="outline-button" disabled={busy} onClick={download}>Export backup</button>}
          <label className="field"><span>Restore backup</span>
            <input type="file" accept=".json,application/json" disabled={busy} onChange={event => void chooseFile(event)} />
          </label>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        {candidate && <div className="pocket-backup-confirm">
          <p>Restore <strong>{guestTrackerTitle(candidate.setup.character.name)}</strong> and replace the sidekick, goals, and history saved here?</p>
          <button type="button" className="primary-button" disabled={busy} onClick={async () => {
            setBusy(true);
            try { await restore(candidate); }
            catch { setError("Couldn’t restore that backup."); setBusy(false); }
          }}>Replace with backup</button>
          <button type="button" className="outline-button" disabled={busy} onClick={() => setCandidate(null)}>Keep current profile</button>
        </div>}
      </section>
    </div>
  </PocketDialog>;
}
