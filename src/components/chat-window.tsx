import { useState } from "react";
import ChatInput from "./chat-input";
import ChatBubble, { Message } from "./chat-bubble";

type Props = {};

const dummyMessages: Message[] = [
  { role: "assistant", content: "Hello! How can I help?", status:"read", timestamp: "10:30 AM" },
  { role: "user", content: "Build me a chat UI", timestamp: "10:31 AM", status: "read" },
  { role: "assistant", content: "Sure, here’s an example.", timestamp: "10:32 AM" },
  { role: "user", content: "Thanks!", timestamp: "10:33 AM", status: "read" },
];


function ChatWindow({}: Props) {
  const [messages, setMessages] = useState<
    Message[]
  >(dummyMessages);
  return (
    
      <div className="flex flex-1 max-w-2xl flex-col-reverse space-y-2.5 pb-0 px-4">
        <ChatInput
        onSend={(msg) =>
          setMessages((m) => [...m, { role: "user", content: msg ,timestamp:new Date().toISOString().split('T')[0] }])
        }
      />
      <div className=" px-2 pb-2">
        {messages.map((msg ,id:number) => (
        <ChatBubble key={id} {...msg} />
      ))}
      </div>
      
    </div>
  );
}

export default ChatWindow;
