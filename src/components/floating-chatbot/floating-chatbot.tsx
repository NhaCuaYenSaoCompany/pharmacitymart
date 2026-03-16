'use client';

import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import { useState, useRef, useEffect } from "react";
import { cn } from "~/utils/cn";
import { chatbotApi } from "~/apis/chatbot-api/chatbot-api";

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  message: string;
  timestamp: Date;
}

interface UserInfo {
  name: string;
  email: string;
}

type ChatStep = 'closed' | 'form' | 'chat';

export function FloatingChatbot() {
  const t = useTranslations();
  const [step, setStep] = useState<ChatStep>('closed');
  const [userInfo, setUserInfo] = useState<UserInfo>({ name: '', email: '' });
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [rating, setRating] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleOpenChat = () => {
    setStep('form');
  };

  const handleCloseChat = () => {
    setStep('closed');
    setUserInfo({ name: '', email: '' });
    setMessages([]);
    setInputMessage('');
    setSessionId(null);
    setRating(null);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (userInfo.name.trim() && userInfo.email.trim()) {
      setIsLoading(true);
      try {
        const title = `Session for ${userInfo.name} - ${new Date().toLocaleString()}`;
        const response = await chatbotApi.createSession(title);
        setSessionId(response.id);
        setStep('chat');
        
        // Add welcome message
        setMessages([
          {
            id: 'welcome',
            sender: 'bot',
            message: t('chatbot.greetingMessage', { name: userInfo.name }),
            timestamp: new Date()
          }
        ]);
      } catch (error) {
        console.error("Failed to create session:", error);
        // Fallback or error message
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inputMessage.trim() && sessionId) {
      const userMsgText = inputMessage;
      const newMessage: ChatMessage = {
        id: Date.now().toString(),
        sender: 'user',
        message: userMsgText,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, newMessage]);
      setInputMessage('');
      setIsLoading(true);

      try {
        const response = await chatbotApi.chatWithSession(sessionId, userMsgText);
        
        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          sender: 'bot',
          message: response.response,
          timestamp: new Date()
        }]);
      } catch (error) {
        console.error("Failed to send message:", error);
        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          sender: 'bot',
          message: "Sorry, I encountered an error. Please try again.",
          timestamp: new Date()
        }]);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleRateSession = async (score: number) => {
    if (sessionId) {
      try {
        await chatbotApi.rateSession(sessionId, score);
        setRating(score);
      } catch (error) {
        console.error("Failed to rate session:", error);
      }
    }
  };

  return (
    <>
      {/* Floating Button */}
      {step === 'closed' && (
        <button
          onClick={handleOpenChat}
          className={cn(
            "fixed bottom-6 right-6 z-50",
            "w-14 h-14 rounded-full",
            "bg-blue-600 hover:bg-blue-700",
            "text-white shadow-lg",
            "flex items-center justify-center",
            "transition-all duration-300 hover:scale-110",
            "focus:outline-none focus:ring-4 focus:ring-blue-300"
          )}
          aria-label={t('chatbot.openChat')}
        >
          <Icon icon="mdi:chat" className="w-6 h-6" />
        </button>
      )}

      {/* Chat Bubble */}
      {(step === 'form' || step === 'chat') && (
        <div
          className={cn(
            "fixed bottom-6 right-6 z-50",
            "w-96 bg-white rounded-2xl shadow-2xl",
            "flex flex-col overflow-hidden",
            "animate-in slide-in-from-bottom-5 duration-300"
          )}
          style={{ height: '600px', maxHeight: 'calc(100vh - 100px)' }}
        >
          {/* Header */}
          <div className="bg-blue-600 text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                <Icon icon="mdi:robot" className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold">{t('chatbot.title')}</h3>
                <p className="text-xs text-blue-100">{t('chatbot.subtitle')}</p>
              </div>
            </div>
            <button
              onClick={handleCloseChat}
              className="w-8 h-8 rounded-full hover:bg-blue-700 flex items-center justify-center transition-colors"
              aria-label={t('chatbot.close')}
            >
              <Icon icon="mdi:close" className="w-5 h-5" />
            </button>
          </div>

          {/* Contact Form Step */}
          {step === 'form' && (
            <div className="flex-1 p-6 flex flex-col justify-center">
              <div className="mb-6 text-center">
                <Icon icon="mdi:account-circle" className="w-16 h-16 mx-auto text-blue-600 mb-4" />
                <h4 className="text-xl font-semibold text-gray-800 mb-2">
                  {t('chatbot.form.title')}
                </h4>
                <p className="text-sm text-gray-600">
                  {t('chatbot.form.description')}
                </p>
              </div>

              <form onSubmit={handleSubmitForm} className="space-y-4">
                <div>
                  <label htmlFor="chatbot-name" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('chatbot.form.name')}
                  </label>
                  <input
                    id="chatbot-name"
                    type="text"
                    value={userInfo.name}
                    onChange={(e) => setUserInfo(prev => ({ ...prev, name: e.target.value }))}
                    className={cn(
                      "w-full px-4 py-2 border border-gray-300 rounded-lg",
                      "focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                      "outline-none transition-all"
                    )}
                    placeholder={t('chatbot.form.namePlaceholder')}
                    required
                    disabled={isLoading}
                  />
                </div>

                <div>
                  <label htmlFor="chatbot-email" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('chatbot.form.email')}
                  </label>
                  <input
                    id="chatbot-email"
                    type="email"
                    value={userInfo.email}
                    onChange={(e) => setUserInfo(prev => ({ ...prev, email: e.target.value }))}
                    className={cn(
                      "w-full px-4 py-2 border border-gray-300 rounded-lg",
                      "focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                      "outline-none transition-all"
                    )}
                    placeholder={t('chatbot.form.emailPlaceholder')}
                    required
                    disabled={isLoading}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className={cn(
                    "w-full py-3 px-4 bg-blue-600 hover:bg-blue-700",
                    "text-white font-semibold rounded-lg",
                    "transition-colors duration-200",
                    "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
                    "disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  )}
                >
                  {isLoading && <Icon icon="mdi:loading" className="w-5 h-5 animate-spin" />}
                  {t('chatbot.form.continue')}
                </button>
              </form>
            </div>
          )}

          {/* Chat Step */}
          {step === 'chat' && (
            <>
              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex",
                      msg.sender === 'user' ? 'justify-end' : 'justify-start'
                    )}
                  >
                    <div
                      className={cn(
                        "max-w-[80%] px-4 py-2 rounded-2xl",
                        msg.sender === 'user'
                          ? 'bg-blue-600 text-white rounded-br-none'
                          : 'bg-white text-gray-800 rounded-bl-none shadow-sm'
                      )}
                    >
                      <p className="text-sm whitespace-pre-wrap">{msg.message}</p>
                      <span className={cn(
                        "text-xs mt-1 block",
                        msg.sender === 'user' ? 'text-blue-100' : 'text-gray-500'
                      )}>
                        {msg.timestamp.toLocaleTimeString('vi-VN', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </span>
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-white text-gray-800 rounded-2xl rounded-bl-none shadow-sm px-4 py-3">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Rating Area */}
              <div className="px-4 py-2 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
                <span className="text-xs text-gray-500">Rate this chat:</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => handleRateSession(star)}
                      className="focus:outline-none transition-transform hover:scale-110"
                    >
                      <Icon
                        icon={rating && star <= rating ? "mdi:star" : "mdi:star-outline"}
                        className={cn(
                          "w-5 h-5",
                          rating && star <= rating ? "text-yellow-400" : "text-gray-400 hover:text-yellow-400"
                        )}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Input Area */}
              <div className="p-4 bg-white border-t border-gray-200">
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    className={cn(
                      "flex-1 px-4 py-2 border border-gray-300 rounded-full",
                      "focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                      "outline-none transition-all"
                    )}
                    placeholder={t('chatbot.inputPlaceholder')}
                    disabled={isLoading}
                  />
                  <button
                    type="submit"
                    disabled={!inputMessage.trim() || isLoading}
                    className={cn(
                      "w-10 h-10 rounded-full bg-blue-600 hover:bg-blue-700",
                      "text-white flex items-center justify-center",
                      "transition-colors duration-200",
                      "disabled:bg-gray-300 disabled:cursor-not-allowed",
                      "focus:outline-none focus:ring-2 focus:ring-blue-500"
                    )}
                    aria-label={t('chatbot.send')}
                  >
                    <Icon icon="mdi:send" className="w-5 h-5" />
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
