"use client";
import { useState, useEffect } from "react";
async function call(action: string, sub?: PushSubscription) {
  const data = new FormData();
  data.set("action", action);
  if (sub) data.set("subscription", JSON.stringify(sub));
  const res = await fetch("/api/partner", { method: "POST", body: data });
  if (!res.ok) throw Error("Push konnte nicht eingerichtet werden.");
  return await res.json();
}
export default function Push() {
  const [on, set] = useState(false),
    [note, say] = useState(""),
    [busy, wait] = useState(false);
  useEffect(() => {
    if ("serviceWorker" in navigator)
      navigator.serviceWorker
        .getRegistration("/partner")
        .then((r) => r?.pushManager?.getSubscription())
        .then((s) => set(Boolean(s)))
        .catch(() => {});
  }, []);
  async function toggle() {
    wait(true);
    try {
      if (
        !("PushManager" in window) ||
        !("serviceWorker" in navigator) ||
        !("Notification" in window)
      )
        throw Error("Dieser Browser unterstützt hier kein Web-Push.");
      if (!on && (await Notification.requestPermission()) !== "granted")
        throw Error(
          "Bitte Benachrichtigungen in den Website-Einstellungen erlauben.",
        );
      const reg = await navigator.serviceWorker.register("/td-partner-sw.js", {
        scope: "/partner",
      });
      if (!reg.active) await navigator.serviceWorker.ready;
      const old = await reg.pushManager.getSubscription();
      if (on && old) {
        await call("pushOff", old);
        await old.unsubscribe();
        set(false);
        say("Push deaktiviert.");
        return;
      }
      const { key } = await call("pushKey");
      const sub =
        old ||
        (await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: key,
        }));
      try {
        await call("pushOn", sub);
      } catch (e) {
        if (!old) await sub.unsubscribe();
        throw e;
      }
      set(true);
      say("Dieses Gerät erhält eine Meldung je Vermittlung.");
    } catch (e) {
      say(String(e));
    } finally {
      wait(false);
    }
  }
  return (
    <div>
      <button disabled={busy} onClick={toggle}>
        {on ? "Push deaktivieren" : "Push bei jeder Vermittlung aktivieren"}
      </button>
      <p role="status">
        {note ||
          "Nur auf eigenen Geräten aktivieren. Meldungen bleiben nach dem Abmelden aktiv."}
      </p>
    </div>
  );
}
