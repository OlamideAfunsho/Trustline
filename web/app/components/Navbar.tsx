"use client";

import React, { useEffect, useState } from "react";
import Logo from "./common/Logo";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Button from "./common/Button";

const Navbar = () => {
  const navLinks = [
    {
      name: "Product",
      href: "",
    },
    {
      name: "How it works",
      href: "",
    },
    {
      name: "Trust Report",
      href: "",
    },
    {
      name: "Method",
      href: "",
    },
  ];

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "auto";
  }, [isMenuOpen]);

  const handleNavClick = (id: string) => {
    const section = document.querySelector(id);
    if (section) {
      section.scrollIntoView({ behavior: "smooth" });
      setIsMenuOpen(false); // Close menu after clicking
    }
  };

  return (
    <>
      <section className="md:px-20 lg:px-57.5 ">
        <div className="flex justify-between items-center bg-[#FFFFFF] border border-[#EAEAEA] md:rounded-full px-3 py-3">
          <Logo />

          {/* Desktop Menu */}
          <div className="hidden md:flex gap-4">
            {navLinks.map((navLink) => {
              return (
                <Link
                  key={navLink.name}
                  href={navLink.href}
                  className="text-[#5A675F] hover:text-[#15803D] text-[14px] px-3.5 py-1.75"
                >
                  <p>{navLink.name}</p>
                </Link>
              );
            })}
          </div>

          <div className="hidden md:block">
            <Button />
          </div>

          <Menu
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="block md:hidden"
          />

          {/* Mobile Menu */}
          <AnimatePresence>
            {isMenuOpen && (
              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
                className={`fixed top-0 left-0 w-full h-screen bg-white/10 backdrop-blur-md bg-opacity-60 text-base flex flex-col lg:hidden items-center justify-center gap-6 font-medium text-[#5A675F] transition-all duration-500 ${isMenuOpen ? "translate-x-0" : "-translate-x-full"}`}
              >
                <X
                  className="absolute top-4 right-4 md:right-8 cursor-pointer"
                  onClick={() => setIsMenuOpen(false)}
                />

                {navLinks.map((navLink, i) => (
                  <Link
                    key={i}
                    href={navLink.href}
                    onClick={() => handleNavClick(navLink.href)}
                  >
                    {navLink.name}
                  </Link>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </>
  );
};

export default Navbar;
