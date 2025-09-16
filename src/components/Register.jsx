import "@rainbow-me/rainbowkit/styles.css";
import React, { useState } from "react";
import { useAccount, useWriteContract } from "wagmi";
import axios from "axios";
import {
  Upload,
  User,
  ImageIcon,
  Loader2,
  CheckCircle,
  AlertCircle,
  Camera,
} from "lucide-react";
import { REGISTRY_ABI } from "../config/ABI";

export default function Register() {
  const { address } = useAccount();
  const { writeContractAsync, isPending } = useWriteContract();

  const [name, setName] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarURI, setAvatarURI] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [dragActive, setDragActive] = useState(false);

  const contractAddress = import.meta.env.VITE_REGISTRY_ADDRESS;

  // Handle drag events
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) setAvatarFile(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("image/")) setAvatarFile(file);
  };

  // Upload to IPFS
  const uploadToIPFS = async () => {
    if (!avatarFile) return null;
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", avatarFile);
      const res = await axios.post(
        "https://api.pinata.cloud/pinning/pinFileToIPFS",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${import.meta.env.VITE_JWT}`,
          },
        }
      );
      const uri = `https://ipfs.io/ipfs/${res.data.IpfsHash}`;
      setAvatarURI(uri);
      return uri;
    } catch (err) {
      console.error(err);
      return null;
    } finally {
      setIsUploading(false);
    }
  };

  // Register profile on-chain
  const registerProfile = async () => {
    if (!name.trim()) return alert("Enter a name");
    if (!avatarFile) return alert("Upload an avatar");

    try {
      setStatus("loading");
      const uri = await uploadToIPFS();
      if (!uri) throw new Error("IPFS upload failed");

      await writeContractAsync({
        address: contractAddress,
        abi: REGISTRY_ABI,
        functionName: "register",
        args: [`${name}.frenzone`, uri], // switched namespace to .frenzone
      });

      setStatus("success");
      setTimeout(() => setStatus("idle"), 3000);
    } catch (err) {
      console.error("Registration failed:", err);
      setStatus("error");
      setTimeout(() => setStatus("idle"), 3000);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
          <User className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl font-bold">Create Your FrenZone Profile</h2>
        <p className="text-gray-600">Set your username and avatar on-chain</p>
      </div>

      <div className="space-y-8">
        {/* Name Input */}
        <div>
          <label className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
            <User className="w-4 h-4" />
            <span>Display Name</span>
          </label>
          <div className="relative">
            <input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-4">
              <span className="text-gray-400 text-sm">.frenzone</span>
            </div>
          </div>
        </div>

        {/* Avatar Upload */}
        <div>
          <label className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
            <ImageIcon className="w-4 h-4" />
            <span>Profile Avatar</span>
          </label>

          <div
            className={`relative border-2 border-dashed rounded-2xl transition-all duration-300 ${
              dragActive
                ? "border-blue-500 bg-blue-50/50"
                : "border-gray-300 hover:border-gray-400"
            } p-6`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            {avatarFile || avatarURI ? (
              <div className="flex items-center space-x-4">
                <img
                  src={avatarURI || URL.createObjectURL(avatarFile)}
                  alt="preview"
                  className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-lg"
                />
                <p className="text-sm text-gray-500">
                  {avatarFile?.name || "Avatar ready"}
                </p>
              </div>
            ) : (
              <div className="text-center">
                <Camera className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-600">Drag and drop or click to upload</p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              </div>
            )}
          </div>
        </div>

        {/* Register Button */}
        <button
          onClick={registerProfile}
          disabled={!name.trim() || !avatarFile || isPending || isUploading}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 flex items-center justify-center space-x-3"
        >
          {isPending || isUploading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>{isUploading ? "Uploading..." : "Registering..."}</span>
            </>
          ) : status === "success" ? (
            <>
              <CheckCircle className="w-5 h-5" />
              <span>Registered!</span>
            </>
          ) : status === "error" ? (
            <>
              <AlertCircle className="w-5 h-5" />
              <span>Failed</span>
            </>
          ) : (
            <>
              <User className="w-5 h-5" />
              <span>Register</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
