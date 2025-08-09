import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import Sidebar from "./components/Sidebar";
import ChatWindow from "./components/ChatWindow";
import { io } from "socket.io-client";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

export default function App() {
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const socketRef = useRef();

  useEffect(() => {
    loadChats();

    socketRef.current = io(API_URL);
    socketRef.current.on("new_message", (msg) => {
      if (msg.wa_id === activeChat?._id) {
        setMessages((prev) => [...prev, msg]);
      }

      setChats((prev) => {
        const idx = prev.findIndex((c) => c._id === msg.wa_id);
        if (idx !== -1) {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            lastMessage: msg.text,
            lastTimestamp: msg.timestamp,
          };
          return updated.sort(
            (a, b) => new Date(b.lastTimestamp) - new Date(a.lastTimestamp)
          );
        } else {
          return [
            {
              _id: msg.wa_id,
              name: msg.name,
              lastMessage: msg.text,
              lastTimestamp: msg.timestamp,
            },
            ...prev,
          ];
        }
      });
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, [activeChat]);

  async function loadChats() {
    try {
      const res = await axios.get(`${API_URL}/chats`);
      setChats(res.data);
    } catch (error) {
      console.error("Failed to load chats:", error);
    }
  }

  async function loadMessages(chat) {
    setActiveChat(chat);
    try {
      const res = await axios.get(`${API_URL}/chats/${chat._id}`);
      setMessages(res.data);
    } catch (error) {
      console.error("Failed to load messages:", error);
    }
  }

  async function handleSend() {
    if (!input.trim() || !activeChat) return;
    setSending(true);
    try {
      const res = await axios.post(`${API_URL}/send`, {
        wa_id: activeChat._id,
        name: activeChat.name,
        text: input.trim(),
      });
      setMessages((prev) => [...prev, res.data]);
      setInput("");
    } catch (error) {
      console.error("Failed to send message:", error);
    }
    setSending(false);
  }

  return (
    <div className="h-screen flex">
      <Sidebar
        chats={chats}
        onSelect={loadMessages}
        activeId={activeChat?._id}
        onRefresh={loadChats}
      />
      <ChatWindow
        chat={activeChat}
        messages={messages}
        onSend={handleSend}
        sending={sending}
        input={input}
        setInput={setInput}
      />
    </div>
  );
}
