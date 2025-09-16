import React, { useEffect, useState } from "react";
import { MessageCircle, UserPlus } from "lucide-react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount, useReadContract } from "wagmi";
import { REGISTRY_ABI } from "../config/ABI";

export default function Navigation({ activeView, onViewChange }) {
  const { address } = useAccount();
  const [isRegistered, setIsRegistered] = useState(false);

  // Call Registry contract to check profile
  const { data: profile } = useReadContract({
    address: import.meta.env.VITE_REGISTRY_ADDRESS,
    abi: REGISTRY_ABI,
    functionName: "getProfile",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  useEffect(() => {
    if (profile && profile.name && profile.name.length > 0) {
      setIsRegistered(true);
    } else {
      setIsRegistered(false);
    }
  }, [profile]);

  return (
    <nav className="bg-white/90 backdrop-blur-sm border-b border-gray-200/50 sticky top-0 z-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
              <MessageCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                FrenZone
              </h1>
              <p className="text-xs text-gray-500">Decentralized Messaging</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex space-x-1 bg-gray-100/80 backdrop-blur-sm rounded-xl p-1 shadow-inner">
            {/* Register tab */}
            <button
              onClick={() => onViewChange("register")}
              className={`flex items-center space-x-2 px-6 py-3 rounded-lg text-sm font-medium transition-all duration-300 ${
                activeView === "register"
                  ? "bg-white text-blue-600 shadow-lg transform scale-105"
                  : "text-gray-600 hover:text-gray-900 hover:bg-white/50"
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>Register</span>
            </button>

            {/* Chat tab (disabled if not registered) */}
            <button
              onClick={() => isRegistered && onViewChange("chat")}
              disabled={!isRegistered}
              className={`flex items-center space-x-2 px-6 py-3 rounded-lg text-sm font-medium transition-all duration-300 ${
                activeView === "chat" && isRegistered
                  ? "bg-white text-blue-600 shadow-lg transform scale-105"
                  : isRegistered
                  ? "text-gray-600 hover:text-gray-900 hover:bg-white/50"
                  : "text-gray-400 cursor-not-allowed opacity-50"
              }`}
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat</span>
            </button>
          </div>

          {/* Wallet Connect (RainbowKit) */}
          <div className="flex items-center">
            <ConnectButton showBalance={false} chainStatus="icon" />
          </div>
        </div>
      </div>
    </nav>
  );
}
