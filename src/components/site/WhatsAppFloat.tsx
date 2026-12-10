import { wa } from "@/lib/utils";

export default function WhatsAppFloat({
  phone,
  brandName = "PI PRODUCTIONS",
}: {
  phone: string;
  brandName?: string;
}) {
  return (
    <a
      href={wa(phone, `Hello ${brandName}, I want to enquire about a shoot.`)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-[60] rounded-full bg-[#1f8f4d] px-5 py-3.5 font-black text-white shadow-2xl"
    >
      WhatsApp
    </a>
  );
}
