import React, { useEffect, useState } from "react";
import { useAccount, useReadContract, useWriteContract } from "wagmi";
import { CHAT_ABI, REGISTRY_ABI } from "../config/ABI";
import { toast } from "sonner";
import { createPublicClient, http } from "viem";
import { sepolia } from "viem/chains";

// .env addresses
const chatAddress = import.meta.env.VITE_CHAT_ADDRESS;
const registryAddress = import.meta.env.VITE_REGISTRY_ADDRESS;

const publicClient = createPublicClient({
  chain: sepolia,
  transport: http(),
});

export default function Chat() {
  const { isConnected } = useAccount();
  const { writeContractAsync } = useWriteContract();

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);

  // Track message count with wagmi
  const { data: messageCount } = useReadContract({
    address: chatAddress,
    abi: CHAT_ABI,
    functionName: "messageCount",
    watch: true,
  });

  // Load messages + profiles
  useEffect(() => {
    if (!messageCount) return;

    const loadMessages = async () => {
      let enriched = [];

      for (let i = 0; i < Number(messageCount); i++) {
        const msg = await publicClient.readContract({
          address: chatAddress,
          abi: CHAT_ABI,
          functionName: "getMessage",
          args: [i],
        });

        // Fetch profile for sender
        let profile;
        try {
          profile = await publicClient.readContract({
            address: registryAddress,
            abi: REGISTRY_ABI,
            functionName: "getProfile",
            args: [msg.sender],
          });
        } catch {
          profile = { name: "", avatar: "" };
        }

        enriched.push({
          id: i,
          sender: msg.sender,
          text: msg.text,
          timestamp: Number(msg.timestamp),
          name:
            profile?.name && profile?.name !== ""
              ? profile.name
              : msg.sender.slice(0, 6) + "..." + msg.sender.slice(-4),
          avatar:
            profile?.avatar && profile?.avatar !== ""
              ? profile.avatar
              : `https://api.dicebear.com/7.x/identicon/svg?seed=${msg.sender}`,
        });
      }

      setMessages(enriched);
    };

    loadMessages();
  }, [messageCount]);

  const sendMessage = async () => {
    if (!isConnected) {
      toast.error("Connect wallet first");
      return;
    }

    if (!message.trim()) return;

    try {
      await writeContractAsync({
        address: chatAddress,
        abi: CHAT_ABI,
        functionName: "sendMessage",
        args: [message],
      });

      setMessage("");
      toast.success("Message sent!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to send message");
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">FrenZone Group Chat</h2>

      {/* Chat box */}
      <div className="border p-4 rounded mb-4 h-80 overflow-y-auto">
        {messages.map((m) => (
          <div key={m.id} className="flex items-start space-x-3 mb-3">
            <img
              src={m.avatar}
              alt={m.name}
              className="w-10 h-10 rounded-full border"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold">{m.name}</span>
                <span className="text-xs text-gray-500">
                  {new Date(m.timestamp * 1000).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              <p className="bg-gray-100 px-3 py-2 rounded-lg">{m.text}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Write a message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="border p-2 rounded flex-1"
        />
        <button
          onClick={sendMessage}
          className="bg-indigo-600 text-white px-4 py-2 rounded"
        >
          Send
        </button>
      </div>
    </div>
  );
}
