import React, { useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble";
import Header from "./Header";

export default function ChatWindow({
  chat,
  messages,
  onSend,
  sending,
  input,
  setInput,
}) {
  const scrollRef = useRef();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, chat]);

  if (!chat) {
    return (
      <div className="flex-grow flex items-center justify-center text-gray-500">
        Select a chat to start messaging
      </div>
    );
  }

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  return (
    <div className="flex flex-col flex-grow">
      <Header title={chat.name || chat._id} subtitle={chat._id} />
      <div
        ref={scrollRef}
        className="flex-grow overflow-y-auto p-4 bg-gray-50 space-y-2"
      >
        {messages.map((msg) => (
          <MessageBubble key={msg._id || msg.id} message={msg} />
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSend();
        }}
        className="border-t border-gray-300 p-3 flex items-center space-x-2"
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          className="flex-grow resize-none border border-gray-300 rounded px-3 py-2 focus:outline-green-500"
          placeholder="Type a message"
          disabled={sending}
        />
        <button
          type="submit"
          disabled={sending || input.trim() === ""}
          className="bg-green-500 text-white px-4 py-2 rounded disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </div>
  );
}
