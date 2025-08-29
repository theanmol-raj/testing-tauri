import { useState } from "react";
import { Circle, Flame, Search, Radar, Key, LockKeyholeOpen, FileText } from "lucide-react";
import "./App.css";
import { getCurrentWebviewWindow } from "@tauri-apps/api/webviewWindow";
import InteractiveTerminal from "./components/interactive-terminal";
import ChatWindow from "./components/chat-window";
const phases = [
  { name: "Reconnaissance", icon: <Search size={16} /> },
  { name: "Scanning", icon: <Radar size={16} /> },
  { name: "Exploitation", icon: <Key size={16} /> },
  { name: "Persistence", icon: <LockKeyholeOpen size={16} /> },
  { name: "Reporting", icon: <FileText size={16} /> },
];

function App() {
  const [active, setActive] = useState("Reconnaissance");
  const appWindow = getCurrentWebviewWindow();
  
  return (
    <main className="h-full font-sans w-full bg-background text-foreground text-sm flex-1 flex flex-col relative">
      <div className="flex justify-between items-start pr-4 py-1 pl-2  text-white select-none sticky top-0">
        <div className=" flex items-center space-x-1"><Flame size={20} strokeWidth={0} className="fill-primary" absoluteStrokeWidth /> <span className=" font-bold mr-1">ARK </span> Terminal</div>
         <div className="flex justify-around w-screen max-w-sm bg-black/60 p-1 rounded-xl">
  {phases.map(({ name, icon }) => {
    const isActive = active === name;
    return (
      <button
        key={name}
        onClick={() => setActive(name)}
        className={`flex-1 ${
          isActive
            ? 'bg-background rounded-xl text-primary'
            : 'text-white/60 hover:text-white'
        } p-2 flex items-center justify-center space-x-2 focus:outline-none`}
      >
        {icon}
        {/* {isActive && (
          <span className="tracking-widest font-light text-xs">{name}</span>
        )} */}
      </button>
    );
  })}
</div>
        <div className="flex items-center space-x-3 pt-1">
          {/* Minimize */}
          <button
            onClick={async () => {
              await appWindow.minimize()
            }}
            className="rounded text-transparent"
          >
            <Circle size={16} strokeWidth={1} className="fill-green-500"  />
          </button>
          <button
            onClick={async () => {
              await appWindow.toggleMaximize()
            }}
            className="rounded text-transparent"
          >
            <Circle size={16} strokeWidth={1} className="fill-yellow-500"  />
          </button>
          <button
            onClick={() => appWindow.close()}
            className="rounded text-transparent"
          >
            <Circle size={16} strokeWidth={1} className="fill-red-500"  />
          </button>
        </div>
      </div>
      <div className=" flex-1  flex">
        <div className="flex-1 flex "><InteractiveTerminal/></div>
        
        <div className="flex-1 max-w-2xl flex "><ChatWindow/></div>
        {/* <Terminal/> */}
      </div>
    </main>
  );
}

export default App;
