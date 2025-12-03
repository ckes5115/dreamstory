import React, { useState, useEffect, useRef } from "react";
import {
  Send,
  User,
  Bot,
  Key,
  Feather,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Share2,
  Copy,
  LogIn,
  PlusCircle,
  Globe,
  Shuffle,
  MoreHorizontal,
  Play,
  Heart,
  Eye,
  EyeOff,
  Save,
  Loader2,
  XCircle,
  Sparkles,
  RotateCcw,
  Brackets,
  Lightbulb,
  X,
  AlertTriangle,
} from "lucide-react";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
  signInWithCustomToken,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  setDoc,
  onSnapshot,
  updateDoc,
  arrayUnion,
  getDoc,
} from "firebase/firestore";

// ==========================================
// ✅ 已填入您的 Firebase 設定
// ==========================================
const firebaseConfig = {
  apiKey: "AIzaSyAV_J8pex-yDV56ysU6brFrXDQB6IFNqL0",
  authDomain: "dream-world-50b92.firebaseapp.com",
  projectId: "dream-world-50b92",
  storageBucket: "dream-world-50b92.firebasestorage.app",
  messagingSenderId: "670080407824",
  appId: "1:670080407824:web:0803981740be628429ed95",
  measurementId: "G-NBQDRZ6E1Z",
};
// ==========================================

// 初始化 Firebase
let app, auth, db;
let firebaseError = null;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
} catch (e) {
  console.error("Firebase 初始化失敗:", e);
  firebaseError = e.message;
}

const appId = "codesandbox-rpg-v3-3-ready";

// --- Constants ---
const GENRES = [
  "無限流",
  "戀愛/言情",
  "職場/寫實",
  "懸疑/推理",
  "奇幻魔法",
  "賽博龐克",
  "古風/武俠",
  "末日生存",
  "克蘇魯神話",
  "校園日常",
  "宮廷權謀",
  "星際科幻",
];

const PRESET_WORLDS = [
  "這是一個被『系統』控制的無限流世界，玩家需要在各個恐怖副本中存活並尋找回到現實的方法。",
  "一間位於繁華都市角落的深夜食堂，只在凌晨營業，每個客人都帶著一個無法訴說的秘密。",
  "數百年後的廢土世界，人類文明已崩塌，巨大且神祕的植物覆蓋了曾經的摩天大樓，變異生物橫行。",
  "充滿魔法與蒸氣龐克風格的浮空城市，飛空艇是主要交通工具，鍊金術士與機械師掌握著世界的真理。",
  "看似普通的現代職場，但你發現這間跨國公司的同事似乎都不是『人類』，而你是唯一的人類員工。",
  "一座與世隔絕的古老莊園，收到神秘邀請函的賓客們接連失蹤，暴風雪封鎖了唯一的出路。",
];

const AGE_OPTIONS = Array.from({ length: 90 }, (_, i) => i + 10);
const HEIGHT_OPTIONS = Array.from({ length: 81 }, (_, i) => i + 140);
const WEIGHT_OPTIONS = Array.from({ length: 111 }, (_, i) => i + 30);

// --- Helpers ---
const useStickyState = (key, defaultValue) => {
  const [value, setValue] = useState(() => {
    const stickyValue = window.localStorage.getItem(key);
    if (stickyValue !== null) {
      try {
        return JSON.parse(stickyValue);
      } catch (e) {
        return stickyValue;
      }
    }
    return defaultValue;
  });

  useEffect(() => {
    if (value === undefined || value === null) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  }, [key, value]);

  return [value, setValue];
};

const copyToClipboard = (text) => {
  try {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-9999px";
    textArea.style.top = "0";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const successful = document.execCommand("copy");
    document.body.removeChild(textArea);
    if (successful) {
      alert(`已複製 ID: ${text}`);
    } else {
      prompt("請手動複製 ID:", text);
    }
  } catch (err) {
    prompt("請手動複製 ID:", text);
  }
};

// --- Components ---

const GuidePanel = ({ isOpen, content, isLoading, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center pointer-events-none">
      <div
        className="absolute inset-0 bg-black/20 pointer-events-auto transition-opacity"
        onClick={onClose}
      />
      <div className="w-full max-w-3xl bg-[#FDFDFB] rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.1)] pointer-events-auto transform transition-transform duration-300 ease-out max-h-[80vh] flex flex-col border-t border-[#E0E0D8]">
        <div className="w-full flex justify-center pt-3 pb-1" onClick={onClose}>
          <div className="w-12 h-1.5 bg-[#E0E0D8] rounded-full" />
        </div>
        <div className="flex justify-between items-center px-6 py-3 border-b border-[#F0F0EB]">
          <div className="flex items-center gap-2 text-[#8B5E3C] font-bold">
            <Lightbulb size={20} className="fill-[#8B5E3C]" />
            GM 的指引與分析
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#F0F0EB] rounded-full text-[#8C8C8C]"
          >
            <X size={20} />
          </button>
        </div>
        <div className="p-6 overflow-y-auto custom-scrollbar flex-1 font-serif text-[#4a4a4a] leading-7 whitespace-pre-wrap">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-8 gap-3 text-[#8C8C8C]">
              <Loader2 size={32} className="animate-spin text-[#8DA399]" />
              <span className="text-sm tracking-widest">
                正在分析當前局勢...
              </span>
            </div>
          ) : (
            content || "暫無指引內容"
          )}
        </div>
      </div>
    </div>
  );
};

const ContextMenu = ({
  x,
  y,
  onContinue,
  onRegenerate,
  onGuide,
  onClose,
  isAiMessage,
}) => {
  useEffect(() => {
    const handleClickOutside = () => onClose();
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [onClose]);

  return (
    <div
      className="fixed z-50 bg-white shadow-xl rounded-lg border border-[#E0E0D8] overflow-hidden py-1 w-48 animate-fadeIn"
      style={{ top: y, left: x }}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        onClick={onContinue}
        className="w-full text-left px-4 py-3 text-sm text-[#4a4a4a] hover:bg-[#F5F5F0] flex items-center gap-2 border-b border-gray-100"
      >
        <Play size={14} className="text-[#8DA399]" /> 繼續生成 (補完)
      </button>
      <button
        onClick={onGuide}
        className="w-full text-left px-4 py-3 text-sm text-[#4a4a4a] hover:bg-[#F5F5F0] flex items-center gap-2 border-b border-gray-100"
      >
        <Lightbulb size={14} className="text-[#E6A23C]" /> 請求指引 (Hint)
      </button>
      {isAiMessage && (
        <button
          onClick={onRegenerate}
          className="w-full text-left px-4 py-3 text-sm text-[#4a4a4a] hover:bg-[#F5F5F0] flex items-center gap-2"
        >
          <RotateCcw size={14} className="text-[#A0A0A0]" /> 重答此句 (Regen)
        </button>
      )}
    </div>
  );
};

const MessageBubble = ({ message, index, onContextMenu }) => {
  const isUser = message.role === "user";
  const timerRef = useRef(null);

  const formatText = (text) => {
    if (!text) return "";
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={index} className="text-[#8B5E3C] font-bold">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  const handleTouchStart = (e) => {
    timerRef.current = setTimeout(() => {
      const touch = e.touches[0];
      onContextMenu(e, touch.clientX, touch.clientY, message, index);
    }, 600);
  };

  const handleTouchEnd = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  const handleRightClick = (e) => {
    e.preventDefault();
    onContextMenu(e, e.clientX, e.clientY, message, index);
  };

  return (
    <div
      className={`flex w-full mb-6 ${isUser ? "justify-end" : "justify-start"}`}
    >
      <div
        className={`flex max-w-[90%] md:max-w-[80%] ${
          isUser ? "flex-row-reverse" : "flex-row"
        } items-start gap-3`}
      >
        <div
          className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center shadow-sm ${
            isUser ? "bg-[#8DA399]" : "bg-[#D6CFC7]"
          }`}
        >
          {isUser ? (
            <User size={18} className="text-white" />
          ) : (
            <Bot size={18} className="text-[#5c5c5c]" />
          )}
        </div>
        <div
          onContextMenu={handleRightClick}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className={`p-4 rounded-xl text-[15px] leading-7 shadow-sm border relative group select-text ${
            isUser
              ? "bg-[#8DA399] text-white rounded-tr-none border-[#8DA399]"
              : "bg-white text-[#4a4a4a] rounded-tl-none border-[#E5E5E0] cursor-context-menu active:bg-gray-50 transition-colors"
          }`}
        >
          <div className="whitespace-pre-wrap tracking-wide font-serif">
            {formatText(message.text)}
          </div>
          {!isUser && (
            <div className="absolute -right-6 top-2 opacity-0 group-hover:opacity-100 transition-opacity hidden sm:block">
              <MoreHorizontal size={16} className="text-[#D6CFC7]" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const SetupScreen = ({ onJoin, onCreate, loading, onCancelLoading }) => {
  const [mode, setMode] = useState("menu");
  const [showApiKey, setShowApiKey] = useState(false);
  const [roomId, setRoomId] = useState("");
  const [localCreating, setLocalCreating] = useState(false);
  const [generatingField, setGeneratingField] = useState(null);

  const [apiKey, setApiKey] = useStickyState("rpg_apiKey", "");
  const [worldSetting, setWorldSetting] = useStickyState(
    "rpg_worldSetting",
    "一間位於森林深處的療癒咖啡館，這裡接待的不只是人類，還有迷路的靈魂與森林小精靈。"
  );
  const [startScenario, setStartScenario] = useStickyState(
    "rpg_startScenario",
    "風鈴響起，木門被推開，一位看起來心事重重的客人走了進來..."
  );
  const [selectedGenres, setSelectedGenres] = useStickyState(
    "rpg_selectedGenres",
    []
  );

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [charName, setCharName] = useStickyState("rpg_charName", "");
  const [charGender, setCharGender] = useStickyState("rpg_charGender", "");
  const [charAge, setCharAge] = useStickyState("rpg_charAge", "");
  const [charHeight, setCharHeight] = useStickyState("rpg_charHeight", "");
  const [charWeight, setCharWeight] = useStickyState("rpg_charWeight", "");
  const [charOrientation, setCharOrientation] = useStickyState(
    "rpg_charOrientation",
    "不談戀愛"
  );
  const [charDesc, setCharDesc] = useStickyState(
    "rpg_charDesc",
    "這間咖啡館的店長，擅長聆聽與沖泡特調咖啡。"
  );

  const handleRandomWorld = () => {
    const random =
      PRESET_WORLDS[Math.floor(Math.random() * PRESET_WORLDS.length)];
    setWorldSetting(random);
  };

  const handleSmartGenerate = async (target) => {
    if (!apiKey) return alert("請先輸入 API Key 才能使用 AI 生成功能");
    setGeneratingField(target);

    let prompt = "";
    if (target === "charDesc") {
      const charStats = [
        charName && `姓名:${charName}`,
        charGender && `性別:${charGender}`,
        charAge && `年齡:${charAge}`,
        charHeight && `身高:${charHeight}cm`,
        charWeight && `體重:${charWeight}kg`,
        charOrientation && `戀愛偏好:${charOrientation}`,
      ]
        .filter(Boolean)
        .join(", ");

      const basePrompt = `你是 RPG 企劃。請根據世界觀「${worldSetting}」與類型「${selectedGenres.join(
        ", "
      )}」。`;
      const conditionPrompt = charStats
        ? `已知角色設定為[${charStats}]，請務必基於這些設定，`
        : "";
      prompt = `${basePrompt}${conditionPrompt}創作一個有趣且符合上述所有條件的主角簡介(約50字)，讓角色形象更立體。只回傳內容。`;
    } else if (target === "startScenario") {
      prompt = `你是 RPG 企劃。請根據世界觀「${worldSetting}」與主角設定「${charDesc}」，創作一個充滿懸念的開場(約50字)。只回傳內容。`;
    }

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        }
      );
      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) {
        if (target === "charDesc") setCharDesc(text);
        if (target === "startScenario") setStartScenario(text);
      }
    } catch (e) {
      alert("生成失敗: " + e.message);
    } finally {
      setGeneratingField(null);
    }
  };

  const toggleGenre = (genre) => {
    if (selectedGenres.includes(genre)) {
      setSelectedGenres(selectedGenres.filter((g) => g !== genre));
    } else {
      if (selectedGenres.length >= 3) {
        alert("最多只能選擇 3 個類型標籤");
        return;
      }
      setSelectedGenres([...selectedGenres, genre]);
    }
  };

  const handleCreate = async () => {
    if (!apiKey.trim()) return alert("請輸入 Gemini API Key");
    if (!charGender) return alert("請選擇角色性別");

    setLocalCreating(true);
    try {
      await onCreate({
        apiKey: apiKey.trim(),
        worldSetting,
        startScenario,
        genres: selectedGenres,
        character: {
          name: charName || "隨機生成",
          gender: charGender,
          age: charAge || "隨機生成",
          height: charHeight ? `${charHeight}cm` : "隨機生成",
          weight: charWeight ? `${charWeight}kg` : "隨機生成",
          orientation: charOrientation,
          description: charDesc,
        },
      });
    } catch (e) {
      console.error(e);
      alert("建立失敗: " + e.message);
      setLocalCreating(false);
    }
  };

  const handleJoin = () => {
    if (!apiKey.trim()) return alert("請輸入 Gemini API Key");
    if (!roomId.trim()) return alert("請輸入房間 ID");
    onJoin(roomId.trim(), apiKey.trim());
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#F5F5F0] text-[#8DA399] gap-4">
        <div className="flex items-center gap-2">
          <div className="animate-spin">
            <RefreshCw size={24} />
          </div>
          <span>正在恢復您的冒險...</span>
        </div>
        <button
          onClick={onCancelLoading}
          className="flex items-center gap-2 px-4 py-2 text-xs text-[#8C8C8C] bg-white border border-[#E0E0D8] rounded-full hover:bg-[#E5E5E0] transition-colors shadow-sm"
        >
          <XCircle size={14} /> 取消 / 返回選單
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#F5F5F0] text-[#4a4a4a] p-4 font-sans">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden border border-[#E0E0D8]">
        <div className="bg-[#D6CFC7] p-8 text-center">
          <h1 className="text-3xl font-serif font-bold text-[#5C5248] flex items-center justify-center gap-3">
            <Globe className="text-[#5C5248]" />
            <span>Cloud RPG v3.2</span>
          </h1>
          <p className="text-[#756A5D] text-sm mt-2 tracking-widest">
            CodeSandbox Edition
          </p>
        </div>

        <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
          <div>
            <label className="block text-xs font-bold text-[#8C8C8C] uppercase tracking-wider mb-2 flex items-center gap-1">
              <Key size={12} /> Gemini API Key (必填)
            </label>
            <div className="relative">
              <input
                type={showApiKey ? "text" : "password"}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="貼上您的 API Key"
                className="w-full bg-[#FAFAFA] border border-[#E0E0D8] rounded-lg p-3 pr-10 text-sm focus:ring-2 focus:ring-[#D6CFC7] outline-none"
              />
              <button
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#8C8C8C] hover:text-[#5C5248]"
              >
                {showApiKey ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <p className="text-[10px] text-[#A0A0A0] mt-1 flex items-center gap-1">
              <Save size={10} /> 您的 API Key 與設定將自動儲存於瀏覽器
            </p>
          </div>

          {mode === "menu" && (
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setMode("create")}
                className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-[#8DA399] rounded-xl hover:bg-[#F0F5F2] transition-colors gap-2 text-[#8DA399]"
              >
                <PlusCircle size={32} />
                <span className="font-bold">創建新故事</span>
              </button>
              <button
                onClick={() => setMode("join")}
                className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-[#D6CFC7] rounded-xl hover:bg-[#F5F5F0] transition-colors gap-2 text-[#8C8C8C]"
              >
                <LogIn size={32} />
                <span className="font-bold">加入舊故事</span>
              </button>
            </div>
          )}

          {mode === "join" && (
            <div className="animate-fadeIn space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#8C8C8C] uppercase tracking-wider mb-2">
                  房間 ID (Room ID)
                </label>
                <input
                  type="text"
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                  placeholder="輸入朋友分享的 ID"
                  className="w-full bg-[#FAFAFA] border border-[#E0E0D8] rounded-lg p-3 text-sm focus:ring-2 focus:ring-[#D6CFC7] outline-none"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setMode("menu")}
                  className="flex-1 py-3 text-[#8C8C8C] hover:bg-gray-100 rounded-xl transition-colors"
                >
                  返回
                </button>
                <button
                  onClick={handleJoin}
                  className="flex-1 bg-[#8DA399] text-white font-bold py-3 rounded-xl hover:bg-[#7A8F85] transition-colors"
                >
                  進入房間
                </button>
              </div>
            </div>
          )}

          {mode === "create" && (
            <div className="animate-fadeIn space-y-5">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-bold text-[#8C8C8C] uppercase tracking-wider">
                    世界觀
                  </label>
                  <button
                    onClick={handleRandomWorld}
                    className="flex items-center gap-1 text-[10px] bg-[#E5E5E0] hover:bg-[#D6CFC7] text-[#5C5248] px-2 py-1 rounded transition-colors"
                  >
                    <Shuffle size={10} /> 隨機世界
                  </button>
                </div>
                <textarea
                  value={worldSetting}
                  onChange={(e) => setWorldSetting(e.target.value)}
                  className="w-full bg-[#FAFAFA] border border-[#E0E0D8] rounded-lg p-3 text-sm h-20 focus:ring-2 focus:ring-[#D6CFC7] outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#8C8C8C] uppercase tracking-wider mb-2">
                  題材類型 (可多選)
                  <span
                    className={`ml-2 text-[10px] ${
                      selectedGenres.length === 3
                        ? "text-red-400"
                        : "text-[#8DA399]"
                    }`}
                  >
                    {selectedGenres.length}/3
                  </span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {GENRES.map((g) => (
                    <button
                      key={g}
                      onClick={() => toggleGenre(g)}
                      className={`px-3 py-1 rounded-full text-xs transition-all border ${
                        selectedGenres.includes(g)
                          ? "bg-[#8DA399] text-white border-[#8DA399] shadow-sm"
                          : "bg-white text-[#8C8C8C] border-[#E0E0D8] hover:border-[#D6CFC7]"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border border-[#E0E0D8] rounded-lg p-4 bg-[#FCFCFA]">
                <div className="mb-3">
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-xs font-bold text-[#8C8C8C] uppercase tracking-wider">
                      角色簡介
                    </label>
                    <button
                      onClick={() => handleSmartGenerate("charDesc")}
                      disabled={generatingField === "charDesc"}
                      className="flex items-center gap-1 text-[10px] bg-[#E5E5E0] hover:bg-[#D6CFC7] text-[#5C5248] px-2 py-1 rounded transition-colors disabled:opacity-50"
                    >
                      {generatingField === "charDesc" ? (
                        <Loader2 size={10} className="animate-spin" />
                      ) : (
                        <Shuffle size={10} />
                      )}{" "}
                      AI 隨機生成
                    </button>
                  </div>
                  <textarea
                    value={charDesc}
                    onChange={(e) => setCharDesc(e.target.value)}
                    className="w-full bg-white border border-[#E0E0D8] rounded-lg p-3 text-sm h-20 focus:ring-2 focus:ring-[#D6CFC7] outline-none resize-none"
                  />
                </div>

                <button
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center justify-between w-full text-xs text-[#8DA399] font-bold uppercase tracking-wider hover:text-[#7A8F85] transition-colors"
                >
                  <span>詳細個資與戀愛偏好</span>
                  {showAdvanced ? (
                    <ChevronUp size={14} />
                  ) : (
                    <ChevronDown size={14} />
                  )}
                </button>

                {showAdvanced && (
                  <div className="grid grid-cols-2 gap-3 mt-4 animate-fadeIn">
                    <div className="col-span-2 bg-[#F0F5F2] p-3 rounded-lg border border-[#E0E0D8]">
                      <label className="block text-xs font-bold text-[#8DA399] mb-2 flex items-center gap-1">
                        <Heart size={12} /> 戀愛對象偏好
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {["喜歡男生", "喜歡女生", "都喜歡", "不談戀愛"].map(
                          (opt) => (
                            <button
                              key={opt}
                              onClick={() => setCharOrientation(opt)}
                              className={`flex-1 py-2 text-xs rounded border transition-colors ${
                                charOrientation === opt
                                  ? "bg-[#8DA399] text-white border-[#8DA399]"
                                  : "bg-white text-[#8C8C8C] border-[#E0E0D8]"
                              }`}
                            >
                              {opt}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                    <input
                      type="text"
                      placeholder="姓名"
                      value={charName}
                      onChange={(e) => setCharName(e.target.value)}
                      className="w-full p-2 text-xs border border-[#E0E0D8] rounded bg-white"
                    />
                    <select
                      value={charGender}
                      onChange={(e) => setCharGender(e.target.value)}
                      className="w-full p-2 text-xs border border-[#E0E0D8] rounded bg-white text-[#4a4a4a]"
                    >
                      <option value="" disabled>
                        請選擇性別
                      </option>
                      <option value="男">男</option>
                      <option value="女">女</option>
                      <option value="非二元">非二元</option>
                      <option value="其他">其他</option>
                    </select>
                    <select
                      value={charAge}
                      onChange={(e) => setCharAge(e.target.value)}
                      className="w-full p-2 text-xs border border-[#E0E0D8] rounded bg-white text-[#4a4a4a]"
                    >
                      <option value="">年齡 (隨機)</option>
                      {AGE_OPTIONS.map((a) => (
                        <option key={a} value={a}>
                          {a} 歲
                        </option>
                      ))}
                    </select>
                    <select
                      value={charHeight}
                      onChange={(e) => setCharHeight(e.target.value)}
                      className="w-full p-2 text-xs border border-[#E0E0D8] rounded bg-white text-[#4a4a4a]"
                    >
                      <option value="">身高 (隨機)</option>
                      {HEIGHT_OPTIONS.map((h) => (
                        <option key={h} value={h}>
                          {h} cm
                        </option>
                      ))}
                    </select>
                    <select
                      value={charWeight}
                      onChange={(e) => setCharWeight(e.target.value)}
                      className="w-full p-2 text-xs border border-[#E0E0D8] rounded bg-white text-[#4a4a4a]"
                    >
                      <option value="">體重 (隨機)</option>
                      {WEIGHT_OPTIONS.map((w) => (
                        <option key={w} value={w}>
                          {w} kg
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-xs font-bold text-[#8C8C8C] uppercase tracking-wider">
                    開場情境
                  </label>
                  <button
                    onClick={() => handleSmartGenerate("startScenario")}
                    disabled={generatingField === "startScenario"}
                    className="flex items-center gap-1 text-[10px] bg-[#E5E5E0] hover:bg-[#D6CFC7] text-[#5C5248] px-2 py-1 rounded transition-colors disabled:opacity-50"
                  >
                    {generatingField === "startScenario" ? (
                      <Loader2 size={10} className="animate-spin" />
                    ) : (
                      <Shuffle size={10} />
                    )}{" "}
                    AI 隨機生成
                  </button>
                </div>
                <textarea
                  value={startScenario}
                  onChange={(e) => setStartScenario(e.target.value)}
                  className="w-full bg-[#FAFAFA] border border-[#E0E0D8] rounded-lg p-3 text-sm h-16 focus:ring-2 focus:ring-[#D6CFC7] outline-none resize-none"
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setMode("menu")}
                  className="flex-1 py-3 text-[#8C8C8C] hover:bg-gray-100 rounded-xl transition-colors"
                >
                  返回
                </button>
                <button
                  onClick={handleCreate}
                  disabled={localCreating}
                  className={`flex-1 font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 ${
                    localCreating
                      ? "bg-[#D6CFC7] text-white cursor-wait"
                      : "bg-[#8DA399] text-white hover:bg-[#7A8F85]"
                  }`}
                >
                  {localCreating ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />{" "}
                      建立世界中...
                    </>
                  ) : (
                    "開始冒險"
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default function App() {
  // 檢查是否設定錯誤
  if (
    firebaseError ||
    !firebaseConfig ||
    firebaseConfig.apiKey === "請填入你的API_KEY"
  ) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-[#F5F5F0] p-6 text-center">
        <div className="mb-4 rounded-full bg-red-100 p-4 text-red-500">
          <AlertTriangle size={48} />
        </div>
        <h1 className="mb-2 text-2xl font-bold text-[#5C5248]">
          Firebase 設定未完成
        </h1>
        <p className="mb-6 text-[#8C8C8C]">
          請打開 <code>src/App.js</code> 檔案，將最上方的{" "}
          <code>firebaseConfig</code> <br />
          替換成您在 Firebase 後台申請到的資料。
        </p>
        <div className="rounded-lg border border-red-200 bg-white p-4 text-left text-sm text-red-600 shadow-sm">
          <p className="font-bold">錯誤訊息：</p>
          <code>{firebaseError || "API Key 為預設值，請填入真實資料"}</code>
        </div>
      </div>
    );
  }

  // --- 正常程式邏輯 ---
  const [user, setUser] = useState(null);
  const [apiKey, setApiKey] = useState("");
  const apiKeyRef = useRef("");
  const [gameId, setGameId] = useState(null);
  const [gameData, setGameData] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(true);
  const [contextMenu, setContextMenu] = useState({
    visible: false,
    x: 0,
    y: 0,
    message: null,
    index: -1,
  });

  const [guideOpen, setGuideOpen] = useState(false);
  const [guideContent, setGuideContent] = useState("");
  const [guideLoading, setGuideLoading] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    apiKeyRef.current = apiKey;
  }, [apiKey]);

  useEffect(() => {
    const initAuth = async () => {
      try {
        if (
          typeof __initial_auth_token !== "undefined" &&
          __initial_auth_token
        ) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (e) {
        console.error("Auth init error:", e);
        setIsSyncing(false);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const lastGameId = window.localStorage.getItem("rpg_lastGameId");
        let storedApiKey = window.localStorage.getItem("rpg_apiKey");
        try {
          if (storedApiKey) storedApiKey = JSON.parse(storedApiKey);
        } catch (e) {}
        if (lastGameId && storedApiKey) {
          setApiKey(storedApiKey);
          setGameId(lastGameId);
        } else {
          setIsSyncing(false);
        }
      } else {
        setIsSyncing(false);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || !gameId) return;
    const gameDocRef = doc(
      db,
      "artifacts",
      appId,
      "public",
      "data",
      "rpg_sessions_v2_2",
      gameId
    );

    const unsubscribe = onSnapshot(
      gameDocRef,
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setGameData(data);
          setMessages(data.messages || []);
          setIsSyncing(false);
        } else {
          console.error("Game not found");
          setGameId(null);
          window.localStorage.removeItem("rpg_lastGameId");
          setIsSyncing(false);
        }
      },
      (error) => {
        console.error("Snapshot error:", error);
        alert(
          `連線錯誤: ${error.message} (請檢查 Firebase 權限是否設為測試模式)`
        );
        setIsSyncing(false);
      }
    );
    return () => unsubscribe();
  }, [user, gameId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const createGame = async (config) => {
    if (!user) {
      alert("尚未登入 Firebase，請檢查網路連線或 Firebase 設定。");
      return;
    }
    setIsSyncing(true);
    setApiKey(config.apiKey);
    const newId = Math.random().toString(36).substring(2, 8).toUpperCase();
    const initialData = {
      config,
      messages: [],
      createdAt: new Date().toISOString(),
      ownerId: user.uid,
    };

    try {
      await setDoc(
        doc(
          db,
          "artifacts",
          appId,
          "public",
          "data",
          "rpg_sessions_v2_2",
          newId
        ),
        initialData
      );
      setGameId(newId);
      window.localStorage.setItem("rpg_lastGameId", newId);
    } catch (e) {
      console.error("Create game error:", e);
      alert("建立遊戲失敗: " + e.message);
      setIsSyncing(false);
    }
  };

  const joinGame = (id, key) => {
    setApiKey(key);
    setGameId(id);
    window.localStorage.setItem("rpg_lastGameId", id);
    window.localStorage.setItem("rpg_apiKey", JSON.stringify(key));
    setIsSyncing(true);
  };

  const handleExitGame = () => {
    if (confirm("確定要離開當前房間嗎？")) {
      setGameId(null);
      setMessages([]);
      setGameData(null);
      window.localStorage.removeItem("rpg_lastGameId");
      setIsSyncing(false);
    }
  };

  const handleCancelLoading = () => {
    setGameId(null);
    setIsSyncing(false);
    window.localStorage.removeItem("rpg_lastGameId");
  };

  // --- AI Logic ---
  const generateSystemPrompt = (
    config,
    currentMessages,
    isContinuation = false
  ) => {
    const c = config.character;
    const genreText =
      config.genres && config.genres.length > 0
        ? `故事類型: ${config.genres.join(", ")}`
        : "";
    if (isContinuation)
      return `你是一個專業的小說家。上一段 AI 回覆似乎被切斷了。請**緊接著**上一句話，繼續將它說完。請不要重複，直接補完。`;
    return `
      你是一個專業的互動式小說家與遊戲主持人 (GM)。
      【世界觀】${config.worldSetting} ${genreText}
      【玩家角色】${c.description} (姓名:${c.name}, 性別:${c.gender}, 年齡:${
      c.age
    }) 體格: ${c.height}, ${c.weight}
      【重要】玩家戀愛偏好: ${c.orientation}
      【核心規則】
      1. **禁止代入玩家**：嚴禁描寫玩家角色的動作、心理活動或決定。
      2. **被動等待**：描述完當下發生的事情後，請立即停止，等待玩家回應。
      3. **戀愛與NPC互動**：若故事涉及情感發展或重要 NPC 登場，請務必遵守玩家的「戀愛偏好」。
      4. **沉浸式結尾**：**嚴禁**在結尾加上「請決定你的行動」、「你現在知道了」這類出戲提示。請直接停在劇情發生的當下。
      5. **文風**：使用優美、細膩的莫蘭迪色調風格筆觸。依照「${genreText}」的風格進行調整。
      6. **語言**：繁體中文。
      【當前任務】${
        currentMessages.length === 0
          ? `請根據開場情境：「${config.startScenario}」開始故事。`
          : "請根據玩家的行動繼續故事。"
      }
    `;
  };

  const triggerAIStart = async (data, key) => {
    if (isLoading) return;
    await callGeminiAPI([], data.config, key);
  };

  const callGeminiAPI = async (
    history,
    config,
    key,
    isContinuation = false
  ) => {
    setIsLoading(true);
    const systemPrompt = generateSystemPrompt(config, history, isContinuation);
    const contents = [
      { role: "user", parts: [{ text: systemPrompt }] },
      ...history.map((m) => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: m.text }],
      })),
    ];
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${key}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents,
            generationConfig: { temperature: 0.9, maxOutputTokens: 1000 },
          }),
        }
      );
      const resData = await response.json();
      if (resData.error) throw new Error(resData.error.message);
      const aiText = resData.candidates?.[0]?.content?.parts?.[0]?.text;
      if (aiText) {
        const docRef = doc(
          db,
          "artifacts",
          appId,
          "public",
          "data",
          "rpg_sessions_v2_2",
          gameId
        );
        if (isContinuation) {
          const snap = await getDoc(docRef);
          if (snap.exists()) {
            const currentMsgs = snap.data().messages || [];
            const lastMsg = currentMsgs[currentMsgs.length - 1];
            if (lastMsg && lastMsg.role === "model") {
              lastMsg.text += " " + aiText;
              await updateDoc(docRef, { messages: currentMsgs });
            } else {
              await updateDoc(docRef, {
                messages: arrayUnion({
                  role: "model",
                  text: aiText,
                  timestamp: Date.now(),
                }),
              });
            }
          }
        } else {
          await updateDoc(docRef, {
            messages: arrayUnion({
              role: "model",
              text: aiText,
              timestamp: Date.now(),
            }),
          });
        }
      }
    } catch (error) {
      alert("連線錯誤: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAskGuide = async () => {
    setContextMenu({ ...contextMenu, visible: false });
    setGuideOpen(true);
    setGuideLoading(true);
    setGuideContent("");
    try {
      const guidePrompt = `你現在是這場 TRPG 的主持人 (GM) 與場外顧問。請閱讀以下的故事進展，並針對「玩家」當前的處境，提供一段簡短的局勢分析，以及 3 個可行的行動建議。\n【要求】1. 語氣要是「場外提示」的感覺，客觀且有幫助。2. 請列點顯示建議。3. 不要推進劇情，只是給建議。\n【對話紀錄】${messages
        .slice(-6)
        .map((m) => `${m.role === "user" ? "玩家" : "GM"}: ${m.text}`)
        .join("\n")}`;
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: guidePrompt }] }],
          }),
        }
      );
      const resData = await response.json();
      setGuideContent(
        resData.candidates?.[0]?.content?.parts?.[0]?.text ||
          "無法分析當前局勢..."
      );
    } catch (e) {
      setGuideContent("連線錯誤，無法取得指引。");
    } finally {
      setGuideLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading || !gameId) return;
    const userText = input.trim();
    setInput("");
    const docRef = doc(
      db,
      "artifacts",
      appId,
      "public",
      "data",
      "rpg_sessions_v2_2",
      gameId
    );
    const newMessage = { role: "user", text: userText, timestamp: Date.now() };
    try {
      await updateDoc(docRef, { messages: arrayUnion(newMessage) });
      await callGeminiAPI([...messages, newMessage], gameData.config, apiKey);
    } catch (e) {
      console.error(e);
    }
  };

  const handleContinueGeneration = async () => {
    setContextMenu({ ...contextMenu, visible: false });
    if (!gameId || !gameData) return;
    await callGeminiAPI(messages, gameData.config, apiKey, true);
  };

  const handleRegenerate = async () => {
    setContextMenu({ ...contextMenu, visible: false });
    if (!gameId || !gameData || contextMenu.index === -1) return;
    const newHistory = messages.slice(0, contextMenu.index);
    setMessages(newHistory);
    const docRef = doc(
      db,
      "artifacts",
      appId,
      "public",
      "data",
      "rpg_sessions_v2_2",
      gameId
    );
    try {
      await updateDoc(docRef, { messages: newHistory });
      await callGeminiAPI(newHistory, gameData.config, apiKey);
    } catch (e) {
      console.error("Regen error", e);
      alert("重答失敗，請檢查連線");
    }
  };

  const handleRetryStart = async () => {
    if (!gameData || !apiKeyRef.current) return;
    await callGeminiAPI([], gameData.config, apiKeyRef.current);
  };

  const copyRoomId = () => {
    copyToClipboard(gameId);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const insertParentheses = () => {
    if (!inputRef.current) return;
    const start = inputRef.current.selectionStart;
    const end = inputRef.current.selectionEnd;
    const text = input;
    const newValue = text.substring(0, start) + "()" + text.substring(end);
    setInput(newValue);
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.selectionStart = start + 1;
        inputRef.current.selectionEnd = start + 1;
        inputRef.current.focus();
      }
    }, 0);
  };

  if (!user || isSyncing)
    return <SetupScreen loading={true} onCancelLoading={handleCancelLoading} />;
  if (!gameId)
    return (
      <SetupScreen onJoin={joinGame} onCreate={createGame} loading={false} />
    );

  return (
    <div
      className="flex flex-col h-screen bg-[#F5F5F0] text-[#4a4a4a] font-sans"
      onClick={() => setContextMenu({ ...contextMenu, visible: false })}
    >
      {contextMenu.visible && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          onContinue={handleContinueGeneration}
          onRegenerate={handleRegenerate}
          onGuide={handleAskGuide}
          onClose={() => setContextMenu({ ...contextMenu, visible: false })}
          isAiMessage={contextMenu.message?.role === "model"}
        />
      )}
      <GuidePanel
        isOpen={guideOpen}
        content={guideContent}
        isLoading={guideLoading}
        onClose={() => setGuideOpen(false)}
      />
      <header className="flex items-center justify-between px-6 py-4 bg-[#EBEBE6] border-b border-[#D6CFC7] z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="text-[#8C8C8C] bg-white p-2 rounded-full shadow-sm">
            <BookOpen size={20} />
          </div>
          <div>
            <h1 className="font-serif font-bold text-lg text-[#5C5248] tracking-widest flex items-center gap-2">
              CLOUD RPG{" "}
              <span className="text-[10px] text-[#8DA399] font-sans">v3.2</span>
            </h1>
            <div
              className="flex items-center gap-2 text-xs text-[#8C8C8C] font-mono cursor-pointer hover:text-[#8DA399]"
              onClick={copyRoomId}
            >
              <span>ID: {gameId}</span> <Copy size={10} />
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={copyRoomId}
            className="p-2 text-[#8C8C8C] hover:text-[#8DA399] bg-white rounded-full"
          >
            <Share2 size={20} />
          </button>
          <button
            onClick={handleExitGame}
            className="p-2 text-[#8C8C8C] hover:text-[#A89B91] bg-white rounded-full"
            title="離開/重置"
          >
            <RefreshCw size={20} />
          </button>
        </div>
      </header>
      <main className="flex-1 overflow-y-auto p-4 sm:p-8 custom-scrollbar bg-[#F5F5F0]">
        <div className="max-w-3xl mx-auto w-full h-full">
          {messages.length === 0 && !isLoading ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50">
              <div className="p-4 bg-[#D6CFC7] rounded-full">
                <Sparkles size={32} className="text-white" />
              </div>
              <p className="font-serif text-[#8C8C8C]">故事尚未開始...</p>
              <button
                onClick={handleRetryStart}
                className="px-6 py-2 bg-[#8DA399] text-white rounded-full shadow-sm hover:bg-[#7A8F85] transition-all text-sm flex items-center gap-2"
              >
                <Play size={14} /> 喚醒說書人
              </button>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <MessageBubble
                key={idx}
                message={msg}
                index={idx}
                onContextMenu={(e, x, y, m, i) => {
                  setContextMenu({ visible: true, x, y, message: m, index: i });
                }}
              />
            ))
          )}
          {isLoading && (
            <div className="flex w-full justify-start mb-6 animate-pulse">
              <div className="flex flex-row items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-[#D6CFC7] flex items-center justify-center">
                  <Feather size={16} className="text-[#5c5c5c]" />
                </div>
                <div className="bg-white p-4 rounded-xl rounded-tl-none border border-[#E5E5E0]">
                  <span className="text-sm text-[#8C8C8C] font-serif italic">
                    AI 正在思考...
                  </span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>
      <footer className="p-4 sm:p-6 bg-[#F5F5F0]">
        <div className="max-w-3xl mx-auto w-full relative">
          <div className="bg-white rounded-2xl shadow-sm border border-[#E0E0D8] flex items-end overflow-hidden focus-within:ring-1 focus-within:ring-[#D6CFC7] transition-shadow">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="寫下你的行動..."
              disabled={isLoading}
              className="w-full bg-transparent text-[#4a4a4a] placeholder-[#B0B0B0] px-4 py-4 outline-none resize-none h-[60px] max-h-32 overflow-hidden scrollbar-hide font-serif text-base"
              rows={1}
            />
            <div className="flex items-center gap-1 m-2">
              <button
                onClick={insertParentheses}
                disabled={isLoading}
                className="p-2 rounded-xl text-[#8C8C8C] hover:bg-[#F5F5F0] hover:text-[#8DA399] transition-colors"
                title="插入動作括號 ()"
              >
                <Brackets size={20} strokeWidth={2} />
              </button>
              <button
                onClick={handleSendMessage}
                disabled={!input.trim() || isLoading}
                className={`p-2 rounded-xl transition-all flex-shrink-0 ${
                  input.trim() && !isLoading
                    ? "bg-[#8DA399] text-white hover:bg-[#7A8F85] shadow-sm"
                    : "bg-[#E5E5E0] text-[#B0B0B0] cursor-not-allowed"
                }`}
              >
                <Send size={20} strokeWidth={1.5} />
              </button>
            </div>
          </div>
          <p className="text-center mt-3 text-[10px] text-[#A0A0A0] uppercase tracking-widest">
            長按/右鍵訊息可使用「請求指引」
          </p>
        </div>
      </footer>
    </div>
  );
}
