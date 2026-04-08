export function formatDate(date) {
  return date.toLocaleDateString("fr-FR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
export function formatPrice(price) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(price);
}
export function truncate(text, length) {
  return text.length > length ? text.substring(0, length) + "..." : text;
}
export function template(text) {
  return `Voyager - ${text}`;
}
