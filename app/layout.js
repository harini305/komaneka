import "@fontsource/marcellus/400.css";
import "@fontsource-variable/figtree";
import "./globals.css";
export const metadata = {
  title: "Komaneka Resorts | Boutique resorts in Ubud and Keramas Beach, Bali",
  description: "Five boutique resorts founded, designed and run by a Balinese couple from Ubud. Choose a Komaneka resort for your home address in Bali.",
  icons: { icon: "/img/logo-black.svg" },
};
export default function RootLayout({ children }) {
  return (<html lang="en"><body>{children}</body></html>);
}
