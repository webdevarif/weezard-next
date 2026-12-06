"use client";

import React, { useState } from 'react'
import Image from 'next/image'
import { Button } from './button';
import { Link, usePathname } from "@/lib/i18n/routing";
import { useConsultationModal } from './ConsultationModal';
import { ChevronDown } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./sheet"

interface MenuItem {
  label: string;
  href: string;
  items?: MenuItem[];
}

const Header = ({ variant }: { variant: "default" | "secondary" }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { openConsultationModal } = useConsultationModal();

  const MenuItems: MenuItem[] = [
    {
      label: 'Home',
      href: '/'
    },
    {
      label: 'Services',
      href: '/services',
      items: [
        {
          label: 'Web Design',
          href: '/services/web-design'
        },
        {
          label: 'Website Development',
          href: '/services/web-development'
        },
        {
          label: 'Digital Marketing',
          href: '/services/digital-marketing'
        }
      ]
    },
    {
      label: 'Portfolio',
      href: '/portfolio',
    },
    {
      label: 'Blog',
      href: '/blog',
    },
    {
      label: 'About Us',
      href: '/about-us',
    },
    {
      label: 'Contact',
      href: '/contact-us',
    }
  ]

  return (
    <header className='e-header relative z-[10] pt-[8px] pb-[13px] lg:py-[14px] bg-[#F5F7FA]/80 backdrop-blur-[15px] lg:min-h-[80px] min-h-[50px] flex items-center justify-center shadow-[0px_17px_70px_rgba(37,75,148,0.07)]'>
      <div className="container grid grid-cols-[1fr_auto] xl:grid-cols-[auto_1fr_auto] items-center gap-3">
        {/* Logo */}
        <div className="e-header__logo max-w-[92px] lg:max-w-[20vw]">
          <Link href="/">
            <Image src="/header-logo.svg" alt="Logo" width={162} height={50} />
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="e-header__nav hidden xl:flex justify-center">
          <motion.ul 
            className="flex items-center gap-[12px]"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.1
                }
              }
            }}
          >
            {MenuItems.map((item, index) => (
              <motion.li 
                key={item.label} 
                className="relative group"
                variants={{
                  hidden: { opacity: 0, y: -10 },
                  visible: { opacity: 1, y: 0 }
                }}
                whileHover={{ scale: 1.05 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                {item.items ? (
                  <DesktopDropdown item={item} pathname={pathname} isActive={pathname.startsWith(item.href)} />
                ) : (
                  <Link
                    href={item.href}
                    className={`inline-flex items-center justify-center font-dm-sans text-heading-2 px-[10px] py-[6px] font-semibold rounded-none transition-colors border-b ${
                      (item.href === '/' ? pathname === '/' : pathname.startsWith(item.href))
                        ? 'text-purple border-purple'
                        : 'text-secondary border-transparent hover:text-purple hover:border-purple'
                    }`}
                  >
                    {item.label}
                  </Link>
                )}
              </motion.li>
            ))}
          </motion.ul>
        </nav>

        {/* Actions - Desktop Button + Mobile Menu Toggle */}
        <div className="e-header__actions flex items-center gap-3">
          {/* Desktop CTA Button */}
          <Button
            size={'lg'}
            onClick={openConsultationModal}
            className='rounded-full hidden md:flex font-dm-sans font-semibold text-purple border-solid border-purple hover:bg-purple hover:border-purple hover:text-white cursor-pointer'
            variant="outline"
          >
            Get a Free Consultation
          </Button>

          {/* Mobile & Tablet (<1280px) Menu Toggle */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="xl:hidden ms-auto p-0 relative"
                aria-label="Toggle menu"
              >
                <svg 
                  width="24" 
                  height="24" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  xmlns="http://www.w3.org/2000/svg"
                  className="overflow-visible !w-[20px] !h-[20px]"
                >
                  {/* Top Line - morphs to X diagonal */}
                  <motion.line
                    x1="4"
                    x2="20"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    initial={false}
                    animate={{
                      y1: mobileMenuOpen ? 12 : 6,
                      y2: mobileMenuOpen ? 12 : 6,
                      rotate: mobileMenuOpen ? 45 : 0,
                      pathLength: 1,
                    }}
                    transition={{ 
                      duration: 0.4, 
                      ease: [0.4, 0, 0.2, 1],
                      pathLength: { duration: 0.3, delay: mobileMenuOpen ? 0.1 : 0 }
                    }}
                    style={{ 
                      transformOrigin: "center",
                      pathLength: 1,
                    }}
                  />
                  
                  {/* Middle Line - fades out with scale */}
                  <motion.line
                    x1="4"
                    y1="12"
                    x2="20"
                    y2="12"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    initial={false}
                    animate={{
                      opacity: mobileMenuOpen ? 0 : 1,
                      scaleX: mobileMenuOpen ? 0 : 1,
                      pathLength: mobileMenuOpen ? 0 : 1,
                    }}
                    transition={{ 
                      duration: 0.2, 
                      ease: "easeInOut",
                      pathLength: { duration: 0.3 }
                    }}
                    style={{ transformOrigin: "center" }}
                  />
                  
                  {/* Bottom Line - morphs to X diagonal */}
                  <motion.line
                    x1="4"
                    x2={mobileMenuOpen ? "20" : "16"}
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    initial={false}
                    animate={{
                      y1: mobileMenuOpen ? 12 : 18,
                      y2: mobileMenuOpen ? 12 : 18,
                      x2: mobileMenuOpen ? 20 : 16,
                      rotate: mobileMenuOpen ? -45 : 0,
                      pathLength: 1,
                    }}
                    transition={{ 
                      duration: 0.4, 
                      ease: [0.4, 0, 0.2, 1],
                      pathLength: { duration: 0.3, delay: mobileMenuOpen ? 0.1 : 0 }
                    }}
                    style={{ 
                      transformOrigin: "center",
                      pathLength: 1,
                    }}
                  />
                </svg>
              </Button>
            </SheetTrigger>
            <SheetContent side="top" className="w-full rounded-b-[16px] bg-white px-[20px] py-[30px] shadow-[0px_20px_60px_rgba(37,75,148,0.13)] border-0">
              <SheetHeader className="sr-only">
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <motion.nav 
                className="flex flex-col gap-[6px]"
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: { opacity: 0 },
                  visible: {
                    opacity: 1,
                    transition: {
                      staggerChildren: 0.06
                    }
                  }
                }}
              >
                {MenuItems.map((item) => {
                  const isItemActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
                  return (
                    <motion.div 
                      key={item.label}
                      variants={{
                        hidden: { opacity: 0, y: -8 },
                        visible: { opacity: 1, y: 0 }
                      }}
                    >
                      {item.items ? (
                        <MobileSubMenu
                          item={item}
                          pathname={pathname}
                          onLinkClick={() => setMobileMenuOpen(false)}
                        />
                      ) : (
                        <Link
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`flex items-center w-full px-[10px] py-[6px] font-dm-sans text-[18px] leading-[27px] font-semibold transition-colors border-b ${
                            isItemActive
                              ? 'text-purple border-purple'
                              : 'text-secondary border-transparent hover:text-purple'
                          }`}
                        >
                          {item.label}
                        </Link>
                      )}
                    </motion.div>
                  );
                })}
              </motion.nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}

// Desktop Dropdown Component
function DesktopDropdown({ item, pathname, isActive }: { item: MenuItem; pathname: string; isActive?: boolean }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div 
      className="relative"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <Link 
        href={item.href}
        className={`inline-flex items-center justify-center gap-1 font-dm-sans text-heading-2 px-[10px] py-[6px] font-semibold rounded-none transition-colors border-b ${
          isActive ? 'text-purple border-purple' : 'text-secondary border-transparent hover:text-purple hover:border-purple'
        }`}
      >
        <span>{item.label}</span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="h-4 w-4" />
        </motion.div>
      </Link>
      <AnimatePresence>
        {isOpen && (
          <motion.ul 
            className="absolute left-0 top-full mt-1 w-[260px] bg-white rounded-b-[16px] shadow-[0px_20px_60px_rgba(37,75,148,0.13)] py-[16px] px-[24px] space-y-[6px] z-50 overflow-hidden"
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            onMouseEnter={() => setIsOpen(true)}
            onMouseLeave={() => setIsOpen(false)}
          >
            {item.items?.map((subItem, index) => {
              const isSubActive = pathname === subItem.href;
              return (
                <motion.li 
                  key={subItem.label}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Link
                    href={subItem.href}
                    className={`block px-[10px] py-[6px] font-dm-sans text-[18px] leading-[27px] font-semibold transition-colors border-b ${
                      isSubActive
                        ? 'text-purple border-purple'
                        : 'text-secondary border-transparent hover:text-purple'
                    }`}
                  >
                    {subItem.label}
                  </Link>
                </motion.li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

// Mobile SubMenu Component matching Figma 68180:37080 & 68180:37062
function MobileSubMenu({
  item,
  pathname,
  onLinkClick,
}: {
  item: MenuItem;
  pathname: string;
  onLinkClick: () => void;
}) {
  const isParentActive = pathname.startsWith(item.href);
  const [isOpen, setIsOpen] = useState(isParentActive);

  return (
    <div>
      <div
        className={`flex items-center justify-between w-full px-[10px] py-[6px] border-b transition-colors ${
          isParentActive ? 'border-purple text-purple' : 'border-transparent text-secondary'
        }`}
      >
        <Link
          href={item.href}
          onClick={onLinkClick}
          className={`font-dm-sans text-[18px] leading-[27px] font-semibold transition-colors flex-1 ${
            isParentActive ? 'text-purple' : 'text-secondary hover:text-purple'
          }`}
        >
          {item.label}
        </Link>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={`p-1 transition-colors cursor-pointer ${
            isParentActive ? 'text-purple' : 'text-secondary hover:text-purple'
          }`}
          aria-label={`Toggle ${item.label} menu`}
        >
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="h-[20px] w-[20px]" />
          </motion.div>
        </button>
      </div>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div 
            className="bg-white rounded-b-[16px] py-[16px] px-[24px] flex flex-col gap-[6px] overflow-hidden"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {item.items?.map((subItem, index) => {
              const isSubActive = pathname === subItem.href;
              return (
                <motion.div
                  key={subItem.label}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.04 }}
                >
                  <Link
                    href={subItem.href}
                    onClick={onLinkClick}
                    className={`block px-[10px] py-[6px] font-dm-sans text-[18px] leading-[27px] font-semibold transition-colors border-b ${
                      isSubActive
                        ? 'text-purple border-purple'
                        : 'text-secondary border-transparent hover:text-purple'
                    }`}
                  >
                    {subItem.label}
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}


export default Header;
