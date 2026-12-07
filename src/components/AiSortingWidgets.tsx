import React, { useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Loader2,
  MessageSquare,
  Recycle,
  Send,
  Sparkles,
  Upload,
} from 'lucide-react';
import { AI_CLASSIFIER_PRESETS, WASTE_CATEGORIES } from '../data/mockData';
import { Language, WasteCategoryKey } from '../types';
import { SafeImage } from './SafeImage';

interface ClassifierProps {
  lang: Language;
  onScheduleCategory?: (category: WasteCategoryKey) => void;
}

export const AiWasteClassifierWidget: React.FC<ClassifierProps> = ({
  lang,
  onScheduleCategory,
}) => {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(AI_CLASSIFIER_PRESETS[0].id);
  const [customPreviewUrl, setCustomPreviewUrl] = useState<string | null>(null);
  const [customFileName, setCustomFileName] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activePreset =
    AI_CLASSIFIER_PRESETS.find((item) => item.id === selectedPresetId) || AI_CLASSIFIER_PRESETS[0];

  const categoryDetail =
    WASTE_CATEGORIES.find((cat) => cat.key === activePreset.category) || WASTE_CATEGORIES[1];

  const handleSelectPreset = (presetId: string) => {
    setCustomPreviewUrl(null);
    setCustomFileName(null);
    setIsAnalyzing(true);
    setSelectedPresetId(presetId);
    window.setTimeout(() => setIsAnalyzing(false), 380);
  };

  const handleUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setCustomPreviewUrl(objectUrl);
    setCustomFileName(file.name);
    setIsAnalyzing(true);

    // Heuristic filename match for realistic prototype demonstration
    const lower = file.name.toLowerCase();
    let matchedId = 'pet-bottles';
    if (lower.includes('veg') || lower.includes('food') || lower.includes('organic') || lower.includes('fruit')) {
      matchedId = 'kitchen-organics';
    } else if (lower.includes('paper') || lower.includes('box') || lower.includes('card')) {
      matchedId = 'cardboard-paper';
    } else if (lower.includes('glass') || lower.includes('can') || lower.includes('metal') || lower.includes('tin')) {
      matchedId = 'glass-aluminum';
    }
    setSelectedPresetId(matchedId);
    window.setTimeout(() => setIsAnalyzing(false), 550);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#253B2D]/10 overflow-hidden shadow-sm">
      <div className="px-6 py-5 border-b border-[#253B2D]/10 flex flex-wrap items-center justify-between gap-3 bg-[#F3F7ED]/60">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#246B45]">
            <Camera className="w-4 h-4" />
            <span>{lang === 'bn' ? 'কম্পিউটার ভিশন প্রোটোটাইপ' : 'Visual Material Recognition'}</span>
          </div>
          <h3 className="text-xl font-bold text-[#253B2D] mt-1">
            {lang === 'bn' ? 'AI ওয়েস্ট ইমেজ ক্লাসিফায়ার' : 'AI Waste Image Classifier'}
          </h3>
        </div>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#246B45] text-white text-sm font-medium hover:bg-[#1e593a] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Upload className="w-4 h-4" />
            <span>{lang === 'bn' ? 'ছবি আপলোড করুন' : 'Upload Photo'}</span>
          </button>
        </div>
      </div>

      <div className="p-6 space-y-5">
        {/* Sample preset switcher */}
        <div>
          <p className="text-xs font-medium text-[#68766B] mb-2.5">
            {lang === 'bn'
              ? 'নমুনা ছবি নির্বাচন করুন বা নিজস্ব ছবি আপলোড করুন:'
              : 'Choose a sample household item or upload your own photo:'}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {AI_CLASSIFIER_PRESETS.map((preset) => {
              const active = !customPreviewUrl && selectedPresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset.id)}
                  className={`text-left p-2 rounded-xl border transition-all cursor-pointer ${
                    active
                      ? 'border-[#246B45] bg-[#DCEEDD]/55'
                      : 'border-[#253B2D]/10 bg-[#F3F7ED]/40 hover:border-[#246B45]/40'
                  }`}
                >
                  <div className="h-14 w-full rounded-lg overflow-hidden mb-1.5">
                    <SafeImage
                      src={preset.image}
                      alt={lang === 'bn' ? preset.labelBn : preset.label}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-xs font-medium text-[#253B2D] line-clamp-1">
                    {lang === 'bn' ? preset.labelBn : preset.label}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Preview + Result Split */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
          <div className="md:col-span-5 rounded-xl overflow-hidden border border-[#253B2D]/10 bg-[#F3F7ED] relative min-h-[210px]">
            <SafeImage
              src={customPreviewUrl || activePreset.image}
              alt={customFileName || (lang === 'bn' ? activePreset.detectedItemBn : activePreset.detectedItem)}
              className="w-full h-full object-cover min-h-[210px]"
            />
            {isAnalyzing && (
              <div className="absolute inset-0 bg-[#253B2D]/70 backdrop-blur-[2px] flex flex-col items-center justify-center text-white gap-2">
                <Loader2 className="w-6 h-6 animate-spin text-[#E7B85A]" />
                <span className="text-xs font-medium">
                  {lang === 'bn' ? 'উপাদান বিশ্লেষণ চলছে...' : 'Analyzing material...'}
                </span>
              </div>
            )}
          </div>

          <div className="md:col-span-7 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#253B2D]/10">
                <div>
                  <span className="text-xs text-[#68766B]">
                    {lang === 'bn' ? 'শনাক্তকৃত ক্যাটাগরি' : 'Detected Category'}
                  </span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Recycle className="w-4 h-4 text-[#246B45]" />
                    <span className="text-lg font-bold text-[#253B2D]">
                      {lang === 'bn' ? categoryDetail.nameBn : categoryDetail.name}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs text-[#68766B]">
                    {lang === 'bn' ? 'নির্ভুলতা · পয়েন্ট' : 'Confidence · Rate'}
                  </span>
                  <p className="text-sm font-semibold text-[#246B45] font-mono-tabular mt-0.5">
                    {activePreset.confidence}% · +{activePreset.pointsPerKg} {lang === 'bn' ? 'পয়েন্ট/কেজি' : 'pts/kg'}
                  </p>
                </div>
              </div>

              <div className="mt-3">
                <p className="text-sm font-semibold text-[#253B2D]">
                  {customFileName
                    ? `${lang === 'bn' ? 'আপলোডকৃত ছবি:' : 'Uploaded:'} ${customFileName}`
                    : lang === 'bn'
                      ? activePreset.detectedItemBn
                      : activePreset.detectedItem}
                </p>
                <p className="text-xs text-[#3D8B5B] font-medium mt-0.5">
                  {lang === 'bn' ? activePreset.recyclabilityBn : activePreset.recyclability}
                </p>
              </div>

              <div className="mt-3.5 space-y-2">
                <p className="text-xs font-semibold text-[#253B2D]">
                  {lang === 'bn' ? 'নিষ্পত্তি নির্দেশনা:' : 'Disposal Instructions:'}
                </p>
                <ul className="space-y-1.5">
                  {(lang === 'bn' ? activePreset.instructionsBn : activePreset.instructions).map(
                    (step, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-[#253B2D]/85 leading-relaxed">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#246B45] shrink-0 mt-0.5" />
                        <span>{step}</span>
                      </li>
                    ),
                  )}
                </ul>
              </div>
            </div>

            {onScheduleCategory && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onScheduleCategory(activePreset.category)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#DCEEDD] text-[#246B45] text-xs font-semibold hover:bg-[#cde5cf] transition-colors cursor-pointer"
                >
                  <span>
                    {lang === 'bn'
                      ? `${categoryDetail.nameBn} পিকআপ অনুরোধ করুন`
                      : `Schedule ${categoryDetail.name} Pickup`}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  binSuggestion?: string;
}

interface ChatbotProps {
  lang: Language;
  onOpenGuide?: () => void;
}

export const AiSortingChatbotWidget: React.FC<ChatbotProps> = ({ lang, onOpenGuide }) => {
  const initialMessages: ChatMessage[] =
    lang === 'bn'
      ? [
          {
            id: 'm1',
            sender: 'user',
            text: 'তেল মাখা পিৎজা বক্স ও পরিষ্কার দুধের কার্টন কোন পাত্রে রাখব?',
          },
          {
            id: 'm2',
            sender: 'bot',
            text: 'পিৎজা বক্সের পরিষ্কার উপরের অংশ ছিঁড়ে শুকনো কাগজ বান্ডিলে দিন, আর তেল মাখা নিচের অংশ জৈব কম্পোস্ট পাত্রে রাখুন। দুধের টেট্রা প্যাক ধুয়ে শুকিয়ে রিসাইকেল ব্যাগে দিন।',
            binSuggestion: 'কাগজ বান্ডিল + সবুজ কম্পোস্ট পাত্র',
          },
        ]
      : [
          {
            id: 'm1',
            sender: 'user',
            text: 'Where should I put an oily pizza box and rinsed UHT milk cartons?',
          },
          {
            id: 'm2',
            sender: 'bot',
            text: 'Tear off the clean lid of the pizza box for the Paper bundle, and place the oil-stained bottom into Organic Compost. Rinse and flatten UHT milk cartons before placing them in your Dry Recyclables bag.',
            binSuggestion: 'Dry Fiber Bundle + Green Compost Bin',
          },
        ];

  const [messagesByLang, setMessagesByLang] = useState<Record<Language, ChatMessage[]>>({
    en: [
      {
        id: 'en-1',
        sender: 'user',
        text: 'Where should I put an oily pizza box and rinsed UHT milk cartons?',
      },
      {
        id: 'en-2',
        sender: 'bot',
        text: 'Tear off the clean lid of the pizza box for the Paper bundle, and place the oil-stained bottom into Organic Compost. Rinse and flatten UHT milk cartons before placing them in your Dry Recyclables bag.',
        binSuggestion: 'Dry Fiber Bundle + Green Compost Bin',
      },
    ],
    bn: [
      {
        id: 'bn-1',
        sender: 'user',
        text: 'তেল মাখা পিৎজা বক্স ও পরিষ্কার দুধের কার্টন কোন পাত্রে রাখব?',
      },
      {
        id: 'bn-2',
        sender: 'bot',
        text: 'পিৎজা বক্সের পরিষ্কার উপরের অংশ ছিঁড়ে শুকনো কাগজ বান্ডিলে দিন, আর তেল মাখা নিচের অংশ জৈব কম্পোস্ট পাত্রে রাখুন। দুধের কার্টন ধুয়ে শুকিয়ে রিসাইকেল ব্যাগে দিন।',
        binSuggestion: 'শুকনো কাগজ বান্ডিল + সবুজ কম্পোস্ট পাত্র',
      },
    ],
  });

  const [input, setInput] = useState('');
  const messages = messagesByLang[lang] || initialMessages;

  const quickPrompts =
    lang === 'bn'
      ? [
          'ভাঙা কাঁচের গ্লাস কিভাবে দিব?',
          'চা পাতা ও নারকেলের খোসা?',
          'চিপসের প্যাকেট কি রিসাইকেল হয়?',
        ]
      : [
          'How do I pack broken glass?',
          'Tea leaves & coconut shells?',
          'Are chip wrappers recyclable?',
        ];

  const generateBotReply = (query: string): { text: string; binSuggestion: string } => {
    const q = query.toLowerCase();
    if (q.includes('glass') || q.includes('কাঁচ') || q.includes('broken') || q.includes('ভাঙা')) {
      return lang === 'bn'
        ? {
            text: 'ভাঙা কাঁচ কখনোই খালি প্লাস্টিক ব্যাগে রাখবেন না। মোটা খবরের কাগজ বা শক্ত কার্টনে মুড়িয়ে স্পষ্টভাবে "সাবধান: ভাঙা কাঁচ" লিখে আলাদা বক্সে সংগ্রাহকের হাতে দিন।',
            binSuggestion: 'সুরক্ষিত কাঁচের বক্স (নিরাপত্তা লেবেলসহ)',
          }
        : {
            text: 'Never place loose broken glass in polybags. Wrap shards in thick newspaper inside a taped cardboard box, label it "Caution: Glass", and hand it directly to your collector.',
            binSuggestion: 'Protected Glass Carton (Labeled)',
          };
    }
    if (q.includes('tea') || q.includes('coconut') || q.includes('চা') || q.includes('নারকেল') || q.includes('kitchen')) {
      return lang === 'bn'
        ? {
            text: 'ব্যবহৃত চা পাতা ও সবজির খোসা সবুজ কম্পোস্ট পাত্রে দিন। নারকেলের শক্ত খোসা আলাদা বাগান/জ্বালানি কাঠের সাথে শুকনো রাখলে ভালো হয়।',
            binSuggestion: 'সবুজ কম্পোস্ট পাত্র (+১২ পয়েন্ট/কেজি)',
          }
        : {
            text: 'Used tea leaves, coffee grounds, and vegetable peels go straight into your Green Compost Bin. Hard coconut shells should be kept dry beside organic yard waste for easier processing.',
            binSuggestion: 'Green Compost Bin (+12 pts/kg)',
          };
    }
    if (q.includes('chip') || q.includes('wrapper') || q.includes('চিপস') || q.includes('sachet') || q.includes('প্যাকেট')) {
      return lang === 'bn'
        ? {
            text: 'ফয়েল-যুক্ত চিপসের প্যাকেট সাধারণ PET বোতলের সাথে মেশাবেন না। পরিষ্কার ও শুকনো অবস্থায় আলাদা ছোট পাউচে জমিয়ে রাখলে বিশেষ রিকভারি রুটে সংগ্রহ করা হয়।',
            binSuggestion: 'শুষ্ক মাল্টি-লেয়ার পাউচ (আলাদা রাখুন)',
          }
        : {
            text: 'Foil-lined chip wrappers are multi-layer plastic and must stay separate from clear PET bottles. Shake out crumbs, keep them dry in a sealed pouch, and log under dry plastic recovery.',
            binSuggestion: 'Separate Dry Wrapper Pouch',
          };
    }
    return lang === 'bn'
      ? {
          text: 'পরিষ্কার ও শুকনো প্লাস্টিক, কাগজ, কাঁচ এবং ধাতব বর্জ্য ভেজা রান্নাঘরের বর্জ্য থেকে আলাদা রাখুন। প্রতিটি পরিষ্কার কেজিতে আপনি ১২ থেকে ৪২ পর্যন্ত আর্থ গোল্ড পয়েন্ট পাবেন।',
          binSuggestion: 'শুকনো বর্জ্য বনাম জৈব বর্জ্য পৃথক রাখুন',
        }
      : {
          text: 'Keep clean dry recyclables (Plastic, Paper, Glass, Metal) separate from wet kitchen organics. Rinsing containers takes 10 seconds and ensures you earn full Earth Gold points (12–42 pts/kg).',
          binSuggestion: 'Separate Dry Recyclables & Green Compost',
        };
  };

  const handleSend = (textToSend?: string) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed) return;
    const reply = generateBotReply(trimmed);
    const userMsg: ChatMessage = { id: `u-${Date.now()}`, sender: 'user', text: trimmed };
    const botMsg: ChatMessage = {
      id: `b-${Date.now() + 1}`,
      sender: 'bot',
      text: reply.text,
      binSuggestion: reply.binSuggestion,
    };
    setMessagesByLang((prev) => ({
      ...prev,
      [lang]: [...prev[lang], userMsg, botMsg],
    }));
    if (!textToSend) setInput('');
  };

  return (
    <div className="bg-white rounded-2xl border border-[#253B2D]/10 overflow-hidden shadow-sm flex flex-col h-full">
      <div className="px-6 py-5 border-b border-[#253B2D]/10 flex items-center justify-between gap-3 bg-[#F3F7ED]/60">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#246B45]">
            <MessageSquare className="w-4 h-4" />
            <span>{lang === 'bn' ? 'দ্বিভাষিক সর্টিং সহায়তা' : 'Bilingual Disposal Assistant'}</span>
          </div>
          <h3 className="text-xl font-bold text-[#253B2D] mt-1">
            {lang === 'bn' ? 'AI সর্টিং চ্যাটবট' : 'AI Sorting Chatbot'}
          </h3>
        </div>
        {onOpenGuide && (
          <button
            type="button"
            onClick={onOpenGuide}
            className="text-xs font-semibold text-[#246B45] hover:underline cursor-pointer whitespace-nowrap shrink-0"
          >
            {lang === 'bn' ? 'পূর্ণ নির্দেশিকা' : 'Full Guide'}
          </button>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        {/* Conversation thread */}
        <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-[#246B45] text-white rounded-br-sm'
                    : 'bg-[#F3F7ED] text-[#253B2D] border border-[#253B2D]/10 rounded-bl-sm'
                }`}
              >
                <p>{msg.text}</p>
                {msg.binSuggestion && (
                  <div className="mt-2 pt-2 border-t border-[#253B2D]/10 flex items-center gap-1.5 text-xs font-semibold text-[#246B45]">
                    <Sparkles className="w-3.5 h-3.5 text-[#E7B85A] shrink-0" />
                    <span>{msg.binSuggestion}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-3 pt-2 border-t border-[#253B2D]/10">
          {/* Quick prompt buttons */}
          <div className="flex flex-wrap gap-1.5">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleSend(prompt)}
                className="px-3 py-1.5 rounded-lg bg-[#DCEEDD]/60 hover:bg-[#DCEEDD] text-[#253B2D] text-xs font-medium transition-colors cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                lang === 'bn'
                  ? 'বর্জ্য পৃথকীকরণ নিয়ে প্রশ্ন লিখুন...'
                  : 'Ask how to sort an item (e.g., broken glass)...'
              }
              className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-[#253B2D]/15 bg-[#F3F7ED]/40 text-sm text-[#253B2D] placeholder:text-[#68766B] focus:outline-none focus:border-[#246B45]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#246B45] text-white text-sm font-medium hover:bg-[#1e593a] transition-colors cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">{lang === 'bn' ? 'পাঠান' : 'Send'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
