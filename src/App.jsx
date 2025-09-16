import React, { useState } from "react";
import Navigation from "./components/Navigation";
import Register from "./components/Register";
import Chat from "./components/Chat";
import { useAccount } from "wagmi";

function App() {
  const [activeView, setActiveView] = useState("register");
  const { isConnected } = useAccount();

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\\'60\\' height=\\'60\\' viewBox=\\'0 0 60 60\\' xmlns=\\'http://www.w3.org/2000/svg\\'%3E%3Cg fill=\\'none\\' fill-rule=\\'evenodd\\%3E%3Cg fill=\\'%236366f1\\' fill-opacity=\\'0.03\\'%3E%3Ccircle cx=\\'30\\' cy=\\'30\\' r=\\'1\\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-40" />

      <div className="relative z-10">
        {/* Top Navigation */}
        <Navigation activeView={activeView} onViewChange={setActiveView} />

        <main className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            {/* Hero Section */}
            <div className="text-center mb-12">
              {/* <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-4">
                FrenZone
              </h1> */}
              <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
                Connect your wallet, register your profile, and join the decentralized conversation.
                FrenZone brings frens together with secure, transparent, blockchain-powered communication.
              </p>
            </div>

            {/* Main Content */}
            <div className="bg-white/60 backdrop-blur-lg rounded-2xl shadow-xl border border-white/20 overflow-hidden">
              <div className="p-8">
                {isConnected ? (
                  activeView === "register" ? <Register /> : <Chat />
                ) : (
                  <div className="text-center text-gray-600">
                    Please connect your wallet to continue.
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
