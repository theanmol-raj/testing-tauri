import { Bot, Check, CheckCheck, User } from "lucide-react";

type MessageStatus = "sent" | "delivered" | "read";

export type Message = {
  role: "user" | "assistant";
  content: string;
  timestamp: string; // e.g. "10:45 AM"
  status?: MessageStatus; // only for user messages
};

export default function ChatBubble({ role, content, timestamp, status }: Message) {
  const isUser = role === "user";

  return (
    <div
      className={`flex w-full mb-2 items-end gap-2 ${
        isUser ? "justify-end" : "justify-start"
      }`}
    >
      {/* Assistant Icon (left side) */}
      {!isUser && (
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-700 text-white">
          <Bot size={16} />
        </div>
      )}

      {/* Chat Bubble */}
      <div
        className={`relative max-w-[80%] rounded-2xl px-4 py-2 text-sm shadow ${
          isUser
            ? "bg-primary text-white rounded-br-none"
            : "bg-neutral-800 text-white rounded-bl-none"
        }`}
      >
        <p>{content}</p>

        {/* Timestamp + ticks */}
        <div className="mt-1 flex items-center justify-end space-x-1 text-[10px] opacity-70">
          <span className=" text-white">{timestamp}</span>
          {isUser && status === "sent" && <Check size={12} />}
          {isUser && status === "delivered" && <CheckCheck size={12} />}
          {isUser && status === "read" && (
            <CheckCheck size={12} className="text-blue-400" />
          )}
        </div>
      </div>

      {/* User Icon (right side) */}
      {isUser && (
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white">
          <User size={16} />
        </div>
      )}
    </div>
  );
}