"use client";
import { ref, onValue } from "firebase/database";
import { database } from "@/lib/firebase";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { AlertCircle, X } from "lucide-react";

export default function StressAlert() {
  const { data: session } = useSession();
  const [showDialog, setShowDialog] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (!session) return;

    const userId = session.user.id;
    const messagesRef = ref(database, `messages/${userId}`);
    let isInitialLoad = true;

    const unsubscribe = onValue(messagesRef, (snapshot) => {
      const data = snapshot.val();

      if (isInitialLoad) {
        isInitialLoad = false;
        return;
      }

      if (data) {
        setShowDialog(true);
      }
    });

    return () => unsubscribe();
  }, [session]);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setShowDialog(false);
      setIsClosing(false);
    }, 300);
  };

  if (!showDialog) return null;

  return (
    <div
      className={`fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50 transition-opacity duration-300 ${
        isClosing ? "opacity-0" : "opacity-100"
      }`}
      onClick={handleClose}
    >
      <div
        className={`bg-gradient-to-br from-white to-red-50 rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4 relative overflow-hidden transform transition-all duration-300 ${
          isClosing ? "scale-95 opacity-0" : "scale-100 opacity-100"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Decorative background elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-red-100 rounded-full blur-3xl opacity-50 -mr-16 -mt-16"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-orange-100 rounded-full blur-2xl opacity-50 -ml-12 -mb-12"></div>

        {/* Close button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-red-100 transition-colors duration-200 text-gray-500 hover:text-red-600"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Content */}
        <div className="relative z-10 text-center">
          {/* Icon */}
          <div className="mb-6 flex justify-center">
            <div className="relative">
              <div className="absolute inset-0 bg-red-500 rounded-full blur-xl opacity-30 animate-pulse"></div>
              <div className="relative bg-gradient-to-br from-red-500 to-red-600 rounded-full p-4 shadow-lg">
                <AlertCircle className="w-10 h-10 text-white" />
              </div>
            </div>
          </div>

          {/* Title */}
          <h2 className="text-3xl font-bold mb-3 bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
            Time for a Break!
          </h2>

          {/* Message */}
          <p className="text-gray-700 text-lg mb-6 leading-relaxed">
            You seem stressed 😓
            <br />
            <span className="text-gray-600">
              Take a moment to breathe and relax.
            </span>
          </p>

          {/* Breathing reminder */}
          <div className="mb-6 p-4 bg-white/80 backdrop-blur rounded-xl border border-red-100 shadow-sm">
            <p className="text-sm text-gray-600 mb-2 font-medium">
              Quick Breathing Exercise
            </p>
            <p className="text-xs text-gray-500">
              Inhale for 4 seconds, hold for 4, exhale for 4
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleClose}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 font-semibold"
            >
              I'll Take a Break
            </button>
            <button
              onClick={handleClose}
              className="px-6 py-3 bg-white text-gray-700 rounded-xl hover:bg-gray-50 transition-all duration-200 shadow-md hover:shadow-lg border border-gray-200 font-medium"
            >
              Later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
