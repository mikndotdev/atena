import { useLogto } from "@logto/react";
import { cn } from "cn";
import { SiGithub } from "@icons-pack/react-simple-icons";
import { BookUserIcon, PrinterIcon, SlidersHorizontalIcon, UserRoundIcon } from "lucide-react";
import { Outlet, useLocation } from "react-router";
import { AccountPill } from "@/components/AccountPill";
import { BrandLogo } from "@/components/BrandLogo";
import { Footer } from "@/components/mikn/Footer";
import { Header } from "@/components/mikn/Header";
import { MobileTabBar, type TabItem } from "@/components/MobileTabBar";
import { useSignIn } from "@/lib/auth";
import MikanCat from "@/assets/img/mikan-cat.png";

const copyright = `2020-${new Date().getFullYear()} MikanDev`;

const navigation: TabItem[] = [
  { name: "住所録", href: "/addresses", match: "/addresses/*", icon: BookUserIcon },
  { name: "差出人", href: "/senders", icon: UserRoundIcon },
  {
    name: "印刷",
    href: "/print",
    match: ["/print", "/print/editor", "/print/:bookId/editor"],
    icon: PrinterIcon,
  },
  {
    name: "印刷設定",
    href: "/print/config",
    match: "/print/config/*",
    icon: SlidersHorizontalIcon,
  },
];

const social = [{ name: "GitHub", href: "https://github.com/mikndotdev", icon: SiGithub }];

const links = [
  {
    name: "Resources",
    children: [
      { name: "Account Center", href: "https://account.mikandev.com/" },
      { name: "MikanDev", href: "https://mikn.dev" },
    ],
  },
  {
    name: "Support",
    children: [{ name: "Contact", href: "https://mikn.dev/contact" }],
  },
  {
    name: "Legal",
    children: [
      { name: "Terms", href: "https://docs.mikn.dev/legal/terms" },
      { name: "Privacy", href: "https://docs.mikn.dev/legal/privacy" },
    ],
  },
];

export function Layout() {
  const { pathname } = useLocation();
  const { isAuthenticated } = useLogto();
  const signIn = useSignIn();
  const showTabBar = pathname !== "/";

  return (
    <>
      <Header
        brand={{ name: "Atena", href: "/", logo: <BrandLogo />, showTitle: false }}
        navigation={navigation}
        buttons={isAuthenticated ? [] : [{ title: "ログイン", onClick: () => signIn() }]}
        actions={isAuthenticated && <AccountPill />}
        color="#FF7700"
        current={pathname}
        mobileMenu={false}
      />
      <main className="mx-auto min-h-svh max-w-5xl px-4 py-24 md:px-8">
        <Outlet />
      </main>
      <Footer
        social={social}
        links={links}
        copyright={copyright}
        className={cn(
          "bg-secondary font-bold text-white",
          showTabBar && "pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-0",
        )}
      >
        <div className="flex items-center self-end">
          <img src={MikanCat} width={200} height={100} alt=":3" className="mb-0 ml-2" />
        </div>
      </Footer>
      {showTabBar && <MobileTabBar items={navigation} pathname={pathname} />}
    </>
  );
}
