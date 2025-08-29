import { useEffect, useRef, useState } from "react";

export default function ChatInput({ onSend } : {  onSend?: (message: string) => void}) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Auto-grow textarea up to 200px
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  }, [value]);

  const send = () => {
    const msg = value.trim();
    if (!msg) return;
    onSend?.(msg);
    setValue("");
  };

  const onKeyDown = (e :  React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div className=" pb-1 flex items-center ">
      <div className="mx-auto w-full max-w-3xl ">
        <div className="relative rounded-2xl bg-black/50 pt-1">
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            rows={1}
            placeholder="Message Ark Agent"
            className="w-full resize-none bg-transparent px-4 py-3 pr-12
                       text-sm text-white placeholder-white/40 focus:outline-none"
          />
          <button
            onClick={send}
            disabled={!value.trim()}
            className="absolute bottom-2.5 right-2.5 inline-flex h-9 w-9
                       items-center justify-center  rounded-xl bg-white text-black
                       transition hover:opacity-90 disabled:cursor-not-allowed
                       disabled:opacity-40"
            aria-label="Send message"
            title="Send"
          >
            {/* Paper plane icon */}
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
              <path d="M2.01 21 23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </button>
        </div>        
      </div>
    </div>
  );
}
