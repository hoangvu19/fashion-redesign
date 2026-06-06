import { useEffect, useRef, useState } from 'react';
import { MessageCircle, Sparkles } from 'lucide-react';

export function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<{ from: 'user' | 'bot'; text: string }[]>([
    { from: 'bot', text: 'Xin chào! Tôi là AI Stylist. Tôi có thể giúp bạn tìm trang phục phù hợp với thời tiết và phong cách. Bạn cần tư vấn gì?' },
  ]);
  const [input, setInput] = useState('');
  const winRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // auto scroll when messages change
    if (winRef.current) winRef.current.scrollTop = winRef.current.scrollHeight;
  }, [messages, open]);

  function send() {
    if (!input.trim()) return;
    const text = input.trim();
    setMessages((m) => [...m, { from: 'user', text }]);
    setInput('');
    setTimeout(() => {
      setMessages((m) => [...m, { from: 'bot', text: `Gợi ý (demo): ${text} — thử phối áo + quần linen nhẹ.` }]);
    }, 800);
  }

  return (
    <>
      <button className="chat-toggle" aria-label="AI Stylist" onClick={() => setOpen((s) => !s)}>
        <MessageCircle size={20} />
      </button>

      {open && (
        <div className="chat-panel" role="dialog" aria-label="AI Stylist">
          <div className="chat-header">
            <div className="chat-title">
              <div className="chat-title-icon"><Sparkles size={18} /></div>
              <div>
                <strong>AI Stylist</strong>
                <div className="chat-sub">Luôn sẵn sàng tư vấn</div>
              </div>
            </div>
            <button className="chat-close" onClick={() => setOpen(false)}>✕</button>
          </div>

          <div className="chat-window" ref={winRef}>
            {messages.map((m, i) => (
              <div key={i} className={`chat-msg ${m.from}`}>
                <div className="chat-bubble">{m.text}</div>
              </div>
            ))}
          </div>

          <div className="chat-input">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Nhập câu hỏi của bạn..." />
            <button className="send-btn" onClick={send} aria-label="Gửi">
              ➤
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default Chatbot;
