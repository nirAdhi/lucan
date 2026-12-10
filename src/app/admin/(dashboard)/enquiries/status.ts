/** The life of an enquiry, in order. Shared by the page and its actions. */
export const ENQUIRY_STATUSES = ["new", "contacted", "booked", "closed"] as const;

export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export const STATUS_LABELS: Record<EnquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  booked: "Booked",
  closed: "Closed",
};
