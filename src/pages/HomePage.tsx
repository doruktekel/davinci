// export default HomePage;
import React, { useState } from "react";
import { motion } from "framer-motion";
import type { Variants } from "framer-motion";

// Type definitions
interface LinkProps {
  to: string;
  children: React.ReactNode;
  className?: string;
}

// Simple Link component wrapper
const Link: React.FC<LinkProps> = ({ to, children, className }) => (
  <a href={to} className={className}>
    {children}
  </a>
);

type HoveredSection = "posts" | "users" | null;

const HomePage: React.FC = () => {
  const [hoveredSection, setHoveredSection] = useState<HoveredSection>(null);

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.8,
        staggerChildren: 0.2,
      },
    },
  };

  const sectionVariants: Variants = {
    hidden: {
      opacity: 0,
      y: 50,
      scale: 0.95,
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.6,
        ease: "easeOut",
      },
    },
  };

  const backgroundVariants: Variants = {
    initial: {
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    },
    posts: {
      background:
        "linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 50%, #000000 100%)",
      transition: { duration: 0.8, ease: "easeInOut" },
    },
    users: {
      background:
        "linear-gradient(135deg, #000000 0%, #2d2d2d 50%, #1a1a1a 100%)",
      transition: { duration: 0.8, ease: "easeInOut" },
    },
  };

  const overlayVariants: Variants = {
    hidden: { opacity: 0, y: "100%" },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: "easeOut",
      },
    },
  };

  const textVariants: Variants = {
    initial: {
      color: "#ffffff",
      textShadow: "0px 0px 0px rgba(255,255,255,0)",
    },
    hover: {
      color: "#ffffff",
      textShadow: "0px 0px 20px rgba(255,255,255,0.8)",
      transition: { duration: 0.3 },
    },
  };

  const pulseVariants: Variants = {
    initial: { scale: 1 },
    pulse: {
      scale: [1, 1.05, 1],
      transition: {
        duration: 2,
        repeat: Infinity,
        ease: "easeInOut",
      },
    },
  };

  const handleHoverStart = (section: HoveredSection): void => {
    setHoveredSection(section);
  };

  const handleHoverEnd = (): void => {
    setHoveredSection(null);
  };

  return (
    <motion.div
      className="w-full min-h-screen grid grid-cols-2 relative overflow-hidden"
      variants={backgroundVariants}
      initial="initial"
      animate={hoveredSection || "initial"}
    >
      {/* Animated background particles */}
      <div className="absolute inset-0 pointer-events-none">
        {Array.from({ length: 20 }, (_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full opacity-20"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -20, 0],
              opacity: [0.2, 0.8, 0.2],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      {/* Posts Section */}
      <motion.div
        className="relative"
        variants={sectionVariants}
        initial="hidden"
        animate="visible"
        onHoverStart={() => handleHoverStart("posts")}
        onHoverEnd={handleHoverEnd}
      >
        <Link to="/posts" className="block w-full h-full relative">
          {/* Animated overlay from bottom */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"
            variants={overlayVariants}
            initial="hidden"
            animate={hoveredSection === "posts" ? "visible" : "hidden"}
          />

          {/* Glowing border effect */}
          <motion.div
            className="absolute inset-0 border-r border-white/10"
            animate={
              hoveredSection === "posts"
                ? {
                    boxShadow: "inset -5px 0 20px rgba(255,255,255,0.1)",
                  }
                : {
                    boxShadow: "inset 0 0 0px rgba(255,255,255,0)",
                  }
            }
            transition={{ duration: 0.4 }}
          />

          <motion.div
            className="flex justify-center items-center h-full relative z-10"
            variants={pulseVariants}
            animate={hoveredSection === "posts" ? "pulse" : "initial"}
          >
            <motion.h1
              className="text-8xl uppercase font-bold select-none"
              variants={textVariants}
              initial="initial"
              animate={hoveredSection === "posts" ? "hover" : "initial"}
            >
              posts
            </motion.h1>
          </motion.div>

          {/* Sliding accent */}
          <motion.div
            className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-blue-500 to-purple-500"
            initial={{ width: 0 }}
            animate={
              hoveredSection === "posts" ? { width: "100%" } : { width: 0 }
            }
            transition={{ duration: 0.4, ease: "easeOut" }}
          />
        </Link>
      </motion.div>

      {/* Users Section */}
      <motion.div
        className="relative"
        variants={sectionVariants}
        initial="hidden"
        animate="visible"
        onHoverStart={() => handleHoverStart("users")}
        onHoverEnd={handleHoverEnd}
      >
        <Link to="/users" className="block w-full h-full relative">
          {/* Animated overlay from bottom */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"
            variants={overlayVariants}
            initial="hidden"
            animate={hoveredSection === "users" ? "visible" : "hidden"}
          />

          {/* Glowing border effect */}
          <motion.div
            className="absolute inset-0 border-l border-white/10"
            animate={
              hoveredSection === "users"
                ? {
                    boxShadow: "inset 5px 0 20px rgba(255,255,255,0.1)",
                  }
                : {
                    boxShadow: "inset 0 0 0px rgba(255,255,255,0)",
                  }
            }
            transition={{ duration: 0.4 }}
          />

          <motion.div
            className="flex justify-center items-center h-full relative z-10"
            variants={pulseVariants}
            animate={hoveredSection === "users" ? "pulse" : "initial"}
          >
            <motion.h1
              className="text-8xl uppercase font-bold select-none"
              variants={textVariants}
              initial="initial"
              animate={hoveredSection === "users" ? "hover" : "initial"}
            >
              users
            </motion.h1>
          </motion.div>

          {/* Sliding accent */}
          <motion.div
            className="absolute bottom-0 right-0 h-1 bg-gradient-to-l from-purple-500 to-pink-500"
            initial={{ width: 0 }}
            animate={
              hoveredSection === "users" ? { width: "100%" } : { width: 0 }
            }
            transition={{ duration: 0.4, ease: "easeOut" }}
          />
        </Link>
      </motion.div>

      {/* Central dividing line with glow effect */}
      <motion.div
        className="absolute left-1/2 top-0 h-full w-px bg-gradient-to-b from-transparent via-white/20 to-transparent transform -translate-x-1/2"
        animate={
          hoveredSection
            ? {
                boxShadow: "0 0 20px rgba(255,255,255,0.5)",
                background:
                  "linear-gradient(to bottom, transparent, rgba(255,255,255,0.4), transparent)",
              }
            : {
                boxShadow: "0 0 0px rgba(255,255,255,0)",
                background:
                  "linear-gradient(to bottom, transparent, rgba(255,255,255,0.2), transparent)",
              }
        }
        transition={{ duration: 0.4 }}
      />
    </motion.div>
  );
};

export default HomePage;
