// Dedicated notification worker only: this does not cache the application shell.
const timers = new Map();
self.addEventListener("install", (event) => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data || !data.journeyId) return;
  const previous = timers.get(data.journeyId);
  if (previous) clearTimeout(previous);
  timers.delete(data.journeyId);

  if (data.type === "SCHEDULE_REMINDER") {
    const delay = Math.max(0, data.deadlineAt - Date.now());
    const timer = setTimeout(async () => {
      timers.delete(data.journeyId);
      try { await self.registration.showNotification(data.title, {
        body: data.body,
        tag: data.tag,
        icon: "/saheli-192.png",
        badge: "/saheli-192.png",
        data: { url: "/journey" },
      }); } catch { /* Browser delivery failed; in-app overdue recovery remains available. */ }
    }, Math.min(delay, 2147483647));
    timers.set(data.journeyId, timer);
  }
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/journey", self.location.origin).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const existing = windows.find((client) => client.url.startsWith(self.location.origin));
    if (existing) {
      await existing.navigate(target);
      await existing.focus();
    } else {
      await self.clients.openWindow(target);
    }
  })());
});
