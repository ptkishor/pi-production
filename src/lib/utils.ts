export function youtubeId(url: string): string | null {
  return url.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/)?.[1] ?? null;
}

export function embedUrl(type: string, url: string): string {
  if (type === "YOUTUBE") {
    const id = youtubeId(url);
    return id ? `https://www.youtube.com/embed/${id}?rel=0` : url;
  }
  if (type === "VIMEO") {
    const id = url.match(/vimeo\.com\/(\d+)/)?.[1];
    return id ? `https://player.vimeo.com/video/${id}` : url;
  }
  return url;
}

export const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

export const wa = (num: string, text: string) =>
  `https://wa.me/${num}?text=${encodeURIComponent(text)}`;

export const WHATSAPP_PRIMARY =
  process.env.NEXT_PUBLIC_WHATSAPP_PRIMARY || "918051661805";
export const WHATSAPP_SECONDARY =
  process.env.NEXT_PUBLIC_WHATSAPP_SECONDARY || "919430964030";
