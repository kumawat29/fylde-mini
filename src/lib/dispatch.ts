const ukTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  hourCycle: "h23",
});

/**
 * Return the UK calendar date ("YYYY-MM-DD") on which an order that our
 * prescriber approved at `approvedAt` will be dispatched by the pharmacy.
 *
 * Rules:
 *  - The pharmacy dispatches Monday to Friday only.
 *  - Orders approved BEFORE 12:00 (midday) UK time on a dispatch day go out
 *    the same day. At 12:00 or later, they go out on the next dispatch day.
 *  - `closures` lists extra closed dates ("YYYY-MM-DD", UK dates), e.g. bank
 *    holidays and Christmas. A closed date is never a dispatch day.
 *  - "UK time" means Europe/London, so remember GMT in winter and BST
 *    (GMT+1) in summer. The server itself runs in UTC.
 *
 * You may not add new npm dependencies for this part.
 */
export function nextDispatchDate(
  approvedAt: Date,
  closures: string[] = [],
): string {
  const { year, month, day, hour } = Object.fromEntries(
    ukTime.formatToParts(approvedAt).map(({ type, value }) => [type, value]),
  );

  // Use UTC only for calendar arithmetic so clock changes can't shift the UK date.
  const date = new Date(`${year}-${month}-${day}T00:00:00Z`);
  if (Number(hour) >= 12) {
    date.setUTCDate(date.getUTCDate() + 1);
  }

  const closedDates = new Set(closures);
  const isoDate = () => date.toISOString().slice(0, 10);
  while ([0, 6].includes(date.getUTCDay()) || closedDates.has(isoDate())) {
    date.setUTCDate(date.getUTCDate() + 1);
  }
  return isoDate();
}
