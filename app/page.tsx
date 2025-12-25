"use client";

import { useState, useEffect, useRef } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  AnimatePresence,
} from "framer-motion";
import Confetti from "react-confetti";
import { Heart, Music } from "lucide-react";
import Image from "next/image";

export default function Home() {
  const [showConfetti, setShowConfetti] = useState(false);
  const [showAchievement, setShowAchievement] = useState(false);
  const [showResume, setShowResume] = useState(false);
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window !== "undefined") {
      return window.innerWidth < 768;
    }
    return false;
  });
  const [shakeCount, setShakeCount] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const noButtonRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Music notes for floating animation
  const [musicNotes, setMusicNotes] = useState<
    Array<{ id: number; x: number; note: string }>
  >([]);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springConfig = { damping: 25, stiffness: 300 };
  const xSpring = useSpring(x, springConfig);
  const ySpring = useSpring(y, springConfig);

  // Floating hearts - pre-generate random values
  const [hearts] = useState(() => {
    const width = typeof window !== "undefined" ? window.innerWidth : 1200;
    const height = typeof window !== "undefined" ? window.innerHeight : 800;
    return Array.from({ length: 15 }, (_, i) => ({
      id: i,
      initialX: Math.random() * width,
      initialY: Math.random() * height,
      initialScale: Math.random() * 0.5 + 0.5,
      animateY: Math.random() * -100 - 50,
      animateX: Math.random() * 100 - 50,
      animateScale: Math.random() * 0.3 + 0.7,
      duration: Math.random() * 10 + 10,
    }));
  });

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!noButtonRef.current || !containerRef.current || isMobile) return;

      const button = noButtonRef.current;
      const container = containerRef.current;
      const buttonRect = button.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();

      const buttonCenterX = buttonRect.left + buttonRect.width / 2;
      const buttonCenterY = buttonRect.top + buttonRect.height / 2;

      const distance = Math.sqrt(
        Math.pow(e.clientX - buttonCenterX, 2) +
          Math.pow(e.clientY - buttonCenterY, 2)
      );

      if (distance < 150) {
        const angle = Math.atan2(
          e.clientY - buttonCenterY,
          e.clientX - buttonCenterX
        );

        const newX = Math.cos(angle + Math.PI) * 200;
        const newY = Math.sin(angle + Math.PI) * 200;

        const maxX = containerRect.width - buttonRect.width;
        const maxY = containerRect.height - buttonRect.height;

        const clampedX = Math.max(
          0,
          Math.min(maxX, buttonRect.left - containerRect.left + newX)
        );
        const clampedY = Math.max(
          0,
          Math.min(maxY, buttonRect.top - containerRect.top + newY)
        );

        x.set(clampedX);
        y.set(clampedY);
      }
    };

    if (!isMobile) {
      window.addEventListener("mousemove", handleMouseMove);
      return () => window.removeEventListener("mousemove", handleMouseMove);
    }
  }, [isMobile, x, y]);

  const handleYesClick = () => {
    setShowConfetti(true);
    setShowAchievement(true);
    setTimeout(() => setShowConfetti(false), 5000);
  };

  const handleNoClick = () => {
    if (isMobile) {
      setShakeCount((prev) => prev + 1);
    }
  };

  const handleNoTouch = () => {
    if (isMobile) {
      setShakeCount((prev) => prev + 1);
    }
  };

  const toggleMusic = () => {
    if (!audioRef.current) {
      const newAudio = new Audio("/from-the-start.mp3");
      newAudio.loop = true;
      newAudio.volume = 0.3;
      audioRef.current = newAudio;
      newAudio.play().catch((err) => {
        console.error("Error playing audio:", err);
      });
      setIsPlaying(true);
    } else {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play().catch((err) => {
          console.error("Error playing audio:", err);
        });
        setIsPlaying(true);
      }
    }
  };

  // Generate music notes when playing
  useEffect(() => {
    if (!isPlaying) {
      // Clear notes when music stops
      const timeout = setTimeout(() => {
        setMusicNotes([]);
      }, 2100); // Wait for animations to finish
      return () => clearTimeout(timeout);
    }

    const noteInterval = setInterval(() => {
      const newNote = {
        id: Date.now() + Math.random(),
        x: Math.random() * 60 - 30,
        note: Math.random() > 0.5 ? "♪" : "♫",
      };
      setMusicNotes((prev) => [...prev, newNote]);

      setTimeout(() => {
        setMusicNotes((prev) => prev.filter((n) => n.id !== newNote.id));
      }, 2000);
    }, 500);

    return () => {
      clearInterval(noteInterval);
    };
  }, [isPlaying]);

  const chatMessages = [
    "Hey... 👉👈",
    "I've been thinking about you a lot lately... 💭",
    "And I was wondering... 🤔",
    "Would you maybe... possibly... 🥺",
    "Want to grab coffee with me? ☕️✨",
    "I promise I'm not as awkward in person! 😅",
    "Pretty please? 🥺💕",
  ];

  return (
    <div
      ref={containerRef}
      className="min-h-screen bg-gradient-to-r from-pink-200 via-purple-200 to-indigo-200 animate-gradient-x py-8 px-4 sm:px-8 relative overflow-hidden"
    >
      {/* Floating Hearts Background */}
      {hearts.map((heart) => (
        <motion.div
          key={heart.id}
          className="absolute text-pink-300/30 text-4xl pointer-events-none"
          initial={{
            x: heart.initialX,
            y: heart.initialY,
            scale: heart.initialScale,
          }}
          animate={{
            y: [null, heart.initialY + heart.animateY],
            x: [null, heart.initialX + heart.animateX],
            opacity: [0.3, 0.6, 0.3],
            scale: [null, heart.animateScale],
          }}
          transition={{
            duration: heart.duration,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <Heart className="w-8 h-8 fill-current" />
        </motion.div>
      ))}

      {/* Music Player Button - Bottom Left */}
      <div className="fixed bottom-6 left-6 z-40 flex items-center gap-3">
        <motion.button
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={toggleMusic}
          className="relative bg-white/30 backdrop-blur-md rounded-full p-4 shadow-lg border-2 border-pink-300/50 hover:bg-white/50 transition-colors w-14 h-14 flex items-center justify-center"
          aria-label="Toggle music"
        >
          {isPlaying ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-400 to-purple-400 flex items-center justify-center"
            >
              <div className="w-3 h-3 bg-white rounded-full"></div>
            </motion.div>
          ) : (
            <Music className="w-6 h-6 text-pink-600" />
          )}

          {/* Floating Music Notes */}
          <AnimatePresence>
            {musicNotes.map((note) => (
              <motion.div
                key={note.id}
                initial={{ opacity: 0, y: 0, x: note.x }}
                animate={{ opacity: [0, 1, 0], y: -60, x: note.x }}
                exit={{ opacity: 0 }}
                transition={{ duration: 2, ease: "easeOut" }}
                className="absolute text-pink-500 text-2xl pointer-events-none"
                style={{ left: "50%", transform: "translateX(-50%)" }}
              >
                {note.note}
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.button>

        {/* Tooltip */}
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white/80 backdrop-blur-md rounded-full px-4 py-2 text-sm text-pink-700 font-nunito font-medium shadow-lg border border-pink-200/50 whitespace-nowrap"
        >
          Click for vibes 🎧
        </motion.div>
      </div>

      {showConfetti && typeof window !== "undefined" && (
        <Confetti
          width={window.innerWidth}
          height={window.innerHeight}
          recycle={false}
          numberOfPieces={500}
          colors={["#ff6b9d", "#ffc1cc", "#ffb3d1", "#ff91a4", "#ff69b4"]}
        />
      )}

      <AnimatePresence>
        {showAchievement && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm"
            onClick={() => setShowAchievement(false)}
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 180 }}
              className="bg-white/90 backdrop-blur-md rounded-3xl p-8 shadow-2xl max-w-md mx-4 text-center border-4 border-pink-300"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-4xl font-bold text-pink-600 mb-6 font-pacifico">
                It&apos;s a date! 🎉
              </h2>

              {/* Picture with floating hearts */}
              <div className="relative mb-6">
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                  className="relative inline-block"
                >
                  <Image
                    src="/ntdat.png"
                    alt="His picture"
                    width={250}
                    height={250}
                    className="mx-auto rounded-full border-4 border-pink-300 shadow-2xl"
                  />

                  {/* Floating hearts around the picture */}
                  {[...Array(8)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute text-pink-400 text-2xl"
                      initial={{
                        x: "50%",
                        y: "50%",
                        scale: 0,
                      }}
                      animate={{
                        x: `calc(50% + ${
                          Math.cos((i * Math.PI * 2) / 8) * 140
                        }px)`,
                        y: `calc(50% + ${
                          Math.sin((i * Math.PI * 2) / 8) * 140
                        }px)`,
                        scale: [0, 1, 0.8],
                        rotate: [0, 360],
                      }}
                      transition={{
                        delay: 0.5 + i * 0.1,
                        duration: 2,
                        repeat: Infinity,
                        repeatDelay: 0.5,
                        ease: "easeInOut",
                      }}
                      style={{
                        left: "50%",
                        top: "50%",
                        transform: "translate(-50%, -50%)",
                      }}
                    >
                      <Heart className="w-6 h-6 fill-current" />
                    </motion.div>
                  ))}
                </motion.div>
              </div>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="text-xl text-gray-700 font-nunito mb-6 italic"
              >
                Look at that smile. How could I say no? 😊
              </motion.p>

              <button
                onClick={() => setShowAchievement(false)}
                className="px-6 py-2 bg-pink-500 text-white rounded-full hover:bg-pink-600 transition-colors font-nunito font-semibold"
              >
                Yay! 🎊
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showResume && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm p-4"
            onClick={() => setShowResume(false)}
          >
            <motion.div
              initial={{ scale: 0.8, rotate: -5, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              exit={{ scale: 0.8, rotate: 5, opacity: 0 }}
              whileHover={{ rotate: 2, scale: 1.02 }}
              className="bg-white/80 backdrop-blur-md rounded-3xl p-6 sm:p-8 shadow-2xl max-w-lg mx-auto border-2 border-pink-200"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="card-body">
                <h2 className="card-title text-3xl font-pacifico text-pink-600 mb-4 justify-center">
                  <Heart className="w-6 h-6 fill-pink-500 text-pink-500" />
                  Why Me? (Girlfriend Resume)
                </h2>
                <ul className="space-y-3 text-gray-700 font-nunito text-lg">
                  <li className="flex items-start gap-3">
                    <span className="text-pink-400 text-2xl">✨</span>
                    <span>I smell really good</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-pink-400 text-2xl">🎮</span>
                    <span>
                      I will listen to you explain your video game lore
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-pink-400 text-2xl">👕</span>
                    <span>
                      I look great in your hoodies (sorry, I&apos;m stealing
                      them)
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-pink-400 text-2xl">👑</span>
                    <span>10/10 Passenger Princess rating</span>
                  </li>
                </ul>
                <button
                  onClick={() => setShowResume(false)}
                  className="mt-6 px-6 py-2 bg-pink-500 text-white rounded-full hover:bg-pink-600 transition-colors font-nunito font-semibold mx-auto"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-3xl mx-auto space-y-8 relative z-10">
        {/* Hero Section with Cute GIF */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center pt-8"
        >
          <div className="mb-6 animate-float">
            <img
              src="hero.webp"
              alt="Cute bear"
              width={300}
              height={300}
              className="mx-auto rounded-full border-4 border-pink-300 shadow-2xl w-[300px] h-[300px] object-cover"
            />
          </div>
          <motion.h1
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="text-6xl sm:text-7xl font-pacifico text-pink-600 drop-shadow-lg"
          >
            Will you go on a date with me? 💕
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.5 }}
            className="text-xl sm:text-2xl text-pink-500/80 font-nunito mt-4 italic"
          >
            (I&apos;ve been practicing this in my head for days... 🥺)
          </motion.p>
        </motion.div>

        {/* iMessage Chat Bubbles with Staggered Animation */}
        <div className="space-y-3 px-4">
          {chatMessages.map((message, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: 50, scale: 0.8 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{
                delay: 1.0 + index * 0.4,
                duration: 0.5,
                type: "spring",
                stiffness: 100,
              }}
              className="chat chat-end"
            >
              <div className="chat-bubble bg-white/70 backdrop-blur-md text-gray-800 font-nunito border-2 border-pink-200/50 shadow-lg text-base sm:text-lg">
                {message}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Cute typing indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0] }}
          transition={{
            delay: 1.0 + chatMessages.length * 0.4 + 0.5,
            duration: 1.5,
            repeat: Infinity,
            repeatDelay: 0.5,
          }}
          className="flex justify-end px-4"
        >
          <div className="flex gap-1">
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
              className="w-2 h-2 bg-pink-400 rounded-full"
            />
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
              className="w-2 h-2 bg-pink-400 rounded-full"
            />
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
              className="w-2 h-2 bg-pink-400 rounded-full"
            />
          </div>
        </motion.div>

        {/* Why Me Button - Opens Modal */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: 1.0 + chatMessages.length * 0.4 + 2,
            duration: 0.5,
          }}
          className="flex justify-center"
        >
          <motion.button
            whileHover={{ scale: 1.05, rotate: 2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowResume(true)}
            className="bg-white/50 backdrop-blur-md rounded-full px-6 py-3 text-pink-700 font-nunito font-semibold border-2 border-pink-300/50 shadow-lg hover:bg-white/70 transition-colors flex items-center gap-2 animate-pulse"
          >
            <span className="text-2xl">💌</span>
            Why should you say yes? 🥺
            <span className="text-2xl">💌</span>
          </motion.button>
        </motion.div>

        {/* Buttons Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: 1.0 + chatMessages.length * 0.4 + 3,
            duration: 0.5,
          }}
          className="relative min-h-[200px] flex items-center justify-center py-12"
        >
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
              delay: 1.0 + chatMessages.length * 0.4 + 3.2,
              duration: 0.5,
            }}
            className="absolute -top-8 text-center text-pink-600/80 font-nunito italic text-sm sm:text-base"
          >
            So... what do you say? 👉👈
          </motion.p>
          <div className="relative w-full flex flex-col sm:flex-row gap-6 items-center justify-center">
            {/* Yes Button */}
            <motion.button
              whileHover={{ scale: 1.1, rotate: 5 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleYesClick}
              className="btn btn-primary btn-lg rounded-full px-8 py-4 text-xl font-nunito font-bold bg-pink-500 hover:bg-pink-600 border-none shadow-2xl flex items-center gap-2 backdrop-blur-sm z-10 relative"
            >
              <Heart className="w-6 h-6 fill-white" />
              Yes! 🎉
            </motion.button>

            {/* No Button - Running */}
            {!isMobile ? (
              <motion.button
                ref={noButtonRef}
                style={{
                  x: xSpring,
                  y: ySpring,
                }}
                onClick={handleNoClick}
                className="btn btn-outline btn-lg rounded-full px-8 py-4 text-xl font-nunito font-bold border-2 border-gray-400 text-gray-600 hover:bg-gray-100 bg-white/80 backdrop-blur-sm z-0"
              >
                No 😢
              </motion.button>
            ) : (
              <motion.button
                ref={noButtonRef}
                animate={
                  shakeCount > 0
                    ? {
                        x: [0, -10, 10, -10, 10, 0],
                        rotate: [0, -5, 5, -5, 5, 0],
                      }
                    : {}
                }
                transition={{ duration: 0.5 }}
                onClick={handleNoClick}
                onTouchStart={handleNoTouch}
                className="btn btn-outline btn-lg rounded-full px-8 py-4 text-xl font-nunito font-bold border-2 border-gray-400 text-gray-600 hover:bg-gray-100 bg-white/80 backdrop-blur-sm relative z-10"
              >
                {shakeCount > 0 ? "Don't even try it 😤" : "No 😢"}
              </motion.button>
            )}
          </div>
        </motion.div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 0.5 }}
          className="text-center text-pink-700/70 font-nunito text-sm pb-8"
        >
          <p>Made with 💕 and a lot of hope</p>
        </motion.div>
      </div>
    </div>
  );
}
