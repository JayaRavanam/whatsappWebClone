import React from "react";
import Header from "./Header";

export default function Sidebar({ chats, onSelect, activeId, onRefresh }) {
  return (
    <div className="w-80 border-r border-gray-300 flex flex-col">
      <Header
        title="WhatsApp Clone"
        // If you want a refresh button, you can add it inside Sidebar separately or extend Header for actions.
      />
      <div className="overflow-y-auto flex-grow">
        {chats.length === 0 && (
          <div className="p-4 text-center text-gray-500">No chats found</div>
        )}
        {chats.map((chat) => (
          <div
            key={chat._id}
            onClick={() => onSelect(chat)}
            className={`cursor-pointer p-3 border-b border-gray-200 hover:bg-gray-100 flex flex-col ${
              activeId === chat._id ? "bg-green-50" : ""
            }`}
          >
            <div className="font-semibold">{chat.name || chat._id}</div>
            <div className="text-sm text-gray-600 truncate">{chat.lastMessage}</div>
            <div className="text-xs text-gray-400 mt-1">
              {new Date(chat.lastTimestamp).toLocaleString()}
            </div>
          </div>
        ))}
      </div>
      <div className="p-4 border-t border-gray-300">
        <button
          className="w-full bg-green-500 text-white py-2 rounded"
          onClick={onRefresh}
          title="Refresh Chats"
        >
          &#x21bb; Refresh
        </button>
      </div>
    </div>
  );
}
