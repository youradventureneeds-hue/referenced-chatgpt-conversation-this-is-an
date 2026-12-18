import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import Link from "next/link";
export const metadata: Metadata = { title: "The Great Indian Outdoors | Outdoor jobs in India", description: "Find outdoor jobs in India: trek leading, outdoor education, conservation, adventure sports and gap-year roles, plus seasons abroad with trusted organizations." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body><SiteHeader />{children}<footer>The Great Indian Outdoors · Outdoor careers in India and beyond <span style={{display:"inline-flex",gap:16,marginLeft:20,flexWrap:"wrap"}}><Link href="/forum">Community forum</Link><Link href="/privacy">Privacy</Link><Link href="/data-deletion">Data requests</Link></span></footer></body></html>; }
