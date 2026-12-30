self.addEventListener("push", (event) => {
  const id = event.data?.json()?.id || "";
  event.waitUntil(
    self.registration.showNotification("TD Fahrzeugcodierung", {
      body: "Neue Vermittlung · " + id,
      tag: "td-" + id,
      icon: "/td-logo-status.webp",
    }),
  );
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow("/partner"));
});
