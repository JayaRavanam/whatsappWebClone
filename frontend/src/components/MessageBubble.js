import React from "react";

export default function MessageBubble({ message }) {
  const isOutgoing = message.outgoing;
  const bubbleClass = isOutgoing
    ? "bg-green-500 text-white self-end rounded-l-lg rounded-br-lg"
    : "bg-white text-gray-800 self-start rounded-r-lg rounded-bl-lg border border-gray-300";

  const statusColors = {
    sent: "text-gray-400",
    delivered: "text-blue-500",
    read: "text-blue-700",
  };

  return (
    <div className={`flex flex-col max-w-xs ${isOutgoing ? "ml-auto" : ""}`}>
      <div className={`px-4 py-2 ${bubbleClass} break-words`}>
        {message.text}
      </div>
      <div
        className={`text-xs mt-1 ${
          isOutgoing ? "text-right" : "text-left"
        } flex items-center space-x-1`}
      >
        <span>{new Date(message.timestamp).toLocaleTimeString()}</span>
        {isOutgoing && (
          <span className={statusColors[message.status] || "text-gray-400"}>
            {message.status}
          </span>
        )}
      </div>
    </div>
  );
}
