import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Send,
  Plus,
  MessageSquare,
  Search,
  Trash2,
  Edit2,
  Check,
  X,
  SquarePen,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,

  SidebarProvider,
  useSidebar,
} from '@/components/ui/sidebar';
import { useIsMobile } from '@/hooks/use-mobile';
import { Card } from '@/components/ui/card';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import LogoImage from '../../assets/marinenav.png';
import remarkGfm from 'remark-gfm';
import navisSvg from '../../../public/navisLogo.svg';
import { markdownComponents } from '../markdown/Markdown';
// Example: accessing the base URL
const baseUrl = import.meta.env.VITE_APP_BASE_URL;

// Example: secret key (only if VITE_ prefixed)
const secretKey = import.meta.env.VITE_SERVER_SECRET_KEY;

const SidebarToggle = () => {
  const { toggleSidebar } = useSidebar();
  return (
    <Button
      variant="ghost"
      size="icon"
      className="w-8 h-8 sm:w-10 sm:h-10"
      onClick={toggleSidebar}
    >
      <Menu size={18} className="sm:w-5 sm:h-5" />
    </Button>
  );
};

const Layout = () => {
  /** --------------------- State --------------------- */
  const [conversations, setConversations] = useState(() => {
    const saved = localStorage.getItem('conversations');
    return saved ? JSON.parse(saved) : [
      { id: 1, title: 'New Conversation', messages: [], timestamp: Date.now() },
    ];
  });

  const [isStreaming, setIsStreaming] = useState(false);
  const [streamedContent, setStreamedContent] = useState('');

  const [activeConversationId, setActiveConversationId] = useState(() => {
    const saved = localStorage.getItem('activeConversationId');
    return saved ? Number(saved) : 1;
  });
  const [inputValue, setInputValue] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const isMobile = useIsMobile();
  const collapsed = !isMobile && !isSidebarOpen;

  const textareaRef = useRef(null);
  const messagesEndRef = useRef(null);

  const activeConversation = conversations.find((c) => c.id === activeConversationId);

  /** --------------------- Effects --------------------- */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversation?.messages, streamedContent]);

  useEffect(() => {
    localStorage.setItem('conversations', JSON.stringify(conversations));
  }, [conversations]);

  useEffect(() => {
    localStorage.setItem('activeConversationId', activeConversationId);
  }, [activeConversationId]);

  /** --------------------- Handlers --------------------- */

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: inputValue,
      timestamp: Date.now(),
    };

    // Add user message immediately
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === activeConversationId
          ? {
            ...conv,
            messages: [...conv.messages, userMessage],
            title: conv.messages.length === 0 ? inputValue : conv.title,
          }
          : conv,
      ),
    );

    const messageToSend = inputValue;
    setInputValue('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';

    setIsStreaming(true);
    setStreamedContent('');

    try {
      const response = await fetch(baseUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${secretKey}`,
          'Content-Type': 'application/json',
          stream: true,
          // max_tokens: 1000,
        },
        body: JSON.stringify({
          messages: [{ role: 'user', content: `**Identity:** Mental-Wellness AI: ${messageToSend}` }],
          stream: true,
          // max_tokens: 1000,
        }),
      });

      if (!response.body) {
        throw new Error('ReadableStream not supported in this browser.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let done = false;
      let assistantMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: '',
        timestamp: Date.now() + 100,
      };
      let buffer = '';
      let rawResponse = '';

      while (!done) {
        const { value, done: doneReading } = await reader.read();
        done = doneReading;
        if (value) {
          const chunk = decoder.decode(value, { stream: true });
          buffer += chunk;
          const lines = buffer.split('\n');
          buffer = lines.pop();

          for (const line of lines) {
            const trimmedLine = line.trim();
            if (!trimmedLine.startsWith('data: ')) continue;

            const jsonStr = trimmedLine.replace(/^data: /, '').trim();
            if (jsonStr === '[DONE]') {
              done = true;
              break;
            }
            if (jsonStr) {
              try {
                const parsed = JSON.parse(jsonStr);
                const delta = parsed.choices?.[0]?.delta || {};
                if (delta.content) {
                  rawResponse += delta.content;
                  let contentToDisplay = '';

                  const firstPeriodIndex = rawResponse.indexOf('.');
                  if (firstPeriodIndex !== -1) {
                    contentToDisplay = rawResponse.slice(firstPeriodIndex + 1);
                  }

                  assistantMessage.content = contentToDisplay;
                  setStreamedContent(contentToDisplay);
                }
              } catch (err) {
                console.error('Error parsing streaming chunk:', err);
              }
            }
          }
        }
      }

      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === activeConversationId
            ? {
              ...conv,
              messages: [...conv.messages, assistantMessage],
            }
            : conv,
        ),
      );
    } catch (error) {
      console.error('Error sending message:', error);
    }

    setIsStreaming(false);
    setStreamedContent('');
  };

  const handleNewConversation = () => {
    const newConv = {
      id: Date.now(),
      title: 'New Conversation',
      messages: [],
      timestamp: Date.now(),
    };
    setConversations((prev) => [newConv, ...prev]);
    setActiveConversationId(newConv.id);
  };

  const handleDeleteConversation = (id) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeConversationId === id && conversations.length > 1) {
      const nextConv = conversations.find((c) => c.id !== id);
      setActiveConversationId(nextConv ? nextConv.id : null);
    }
  };

  const handleEditConversation = (id, newTitle) => {
    setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, title: newTitle } : c)));
    setEditingId(null);
  };

  const handleTextareaChange = (e) => {
    setInputValue(e.target.value);
    e.target.style.height = 'auto';
    const newHeight = Math.min(e.target.scrollHeight, 200);
    e.target.style.height = `${newHeight}px`;
  };

  const filteredConversations = conversations.filter((conv) =>
    conv.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  /** --------------------- Sidebar Sections --------------------- */
  const renderSidebarHeader = () => (
    <SidebarHeader className="flex items-center justify-between p-4 border-b">
      <div className="flex flex-col items-center w-full gap-2">
        {/* <div className="flex items-center justify-center w-10 h-10 text-2xl bg-blue-100 rounded-full">
          <img src={navisSvg} alt="Logo" className="w-24 h-24" />
        </div> */}
        <span className="justify-center text-sm font-bold text-center sm:text-base lg:text-lg">
          TherapyNest AI
        </span>
      </div>
    </SidebarHeader>
  );

  const renderSidebarContent = () => (
    <SidebarContent>
      <div className="p-3 border-b sm:p-4">
        <Button
          onClick={handleNewConversation}
          className="flex items-center justify-center w-full gap-2 text-sm sm:text-base"
        >
          <SquarePen size={18} />
          {!collapsed && <span>New Chat</span>}
        </Button>

        <div className="relative mt-3 sm:mt-4">
          {collapsed ? (
            <Search
              className="mt-6 ml-3 font-bold text-black -translate-y-1/2 left-3 top-1/2"
              size={20}
            />
          ) : (
            <div>
              <Search
                className="absolute text-gray-400 -translate-y-1/2 left-3 top-1/2"
                size={20}
              />
              <Input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 text-sm rounded-lg sm:text-base"
              />
            </div>
          )}
        </div>
      </div>

      <SidebarGroup>
        {!collapsed && <SidebarGroupLabel className="text-xs sm:text-sm">Chats</SidebarGroupLabel>}
        {!collapsed && (
          <SidebarGroupContent>
            {filteredConversations.map((conv) => (
              <div
                key={conv.id}
                className={`group relative mb-1 rounded-lg transition ${activeConversationId === conv.id ? 'bg-gray-200' : 'hover:bg-gray-100'
                  }`}
              >
                {editingId === conv.id ? (
                  <div className="flex items-center gap-2 p-2">
                    <Input
                      type="text"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="flex-1 text-sm"
                      autoFocus
                    />
                    <Button
                      size="sm"
                      onClick={() => handleEditConversation(conv.id, editValue)}
                      variant="ghost"
                    >
                      <Check size={16} />
                    </Button>
                    <Button size="sm" onClick={() => setEditingId(null)} variant="ghost">
                      <X size={16} />
                    </Button>
                  </div>
                ) : (
                  <button
                    onClick={() => setActiveConversationId(conv.id)}
                    className="flex items-center w-full gap-2 p-2 text-left"
                  >
                    <MessageSquare size={16} className="flex-shrink-0" />
                    {!collapsed && <span className="text-sm break-words">{conv.title}</span>}
                  </button>
                )}

                {!collapsed && (
                  <div className="absolute items-center hidden gap-1 -translate-y-1/2 right-2 top-1/2 group-hover:flex">
                    {/* <Button
                      size="sm"
                      onClick={() => {
                        setEditingId(conv.id);
                        setEditValue(conv.title);
                      }}
                      variant="ghost"
                    >
                      <Edit2 size={14} />
                    </Button> */}
                    <Button
                      size="sm"
                      onClick={() => handleDeleteConversation(conv.id)}
                      variant="ghost"
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </SidebarGroupContent>
        )}
      </SidebarGroup>
    </SidebarContent>
  );
  /** --------------------- Main Chat Sections --------------------- */
  const renderThinkingIndicator = () => (
    <div className="flex justify-start">
      <div className="px-3 py-2 text-gray-800 bg-gray-100 sm:px-4 sm:py-3 rounded-2xl">
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            <span
              className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
              style={{ animationDelay: '0ms' }}
            ></span>
            <span
              className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
              style={{ animationDelay: '150ms' }}
            ></span>
            <span
              className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
              style={{ animationDelay: '300ms' }}
            ></span>
          </div>
          <span className="text-sm text-gray-500">Thinking...</span>
        </div>
      </div>
    </div>
  );

  const renderMessages = () => (
    <div className="flex-1 overflow-y-auto">
      {activeConversation?.messages.length === 0 && !isStreaming ? (
        <div className="flex flex-col items-center justify-center w-full h-full px-3 text-center sm:px-4 md:px-6">
          <MessageSquare size={48} className="mx-auto mb-4 text-gray-400 sm:w-16 sm:h-16" />
          <div className="flex flex-col items-center justify-center w-full max-w-4xl mx-auto text-center">
            <h2 className="mb-2 text-xl font-bold sm:text-2xl">How can I help you?</h2>
            <p className="mb-4 text-sm text-gray-500 sm:mb-6 sm:text-base">
              Start a conversation by typing your message below
            </p>

            <div className="grid w-full grid-cols-2 gap-2 sm:gap-3 md:gap-4 lg:grid-cols-3">
              {[
                { icon: '💬', text: 'What are quick grounding techniques I can use when I feel overwhelmed?' },
                { icon: '🧠', text: 'How can I calm myself during sudden stress or panic?' },
                { icon: '🌧️', text: 'Can you guide me through a short mindfulness or breathing exercise?' },
                { icon: '⚡', text: 'What can I do when my thoughts start racing too fast?' },
                { icon: '🌱', text: 'How do I stay present when I start feeling disconnected or anxious?' },
                { icon: '✨', text: 'How do I regain balance when stress pushes me to my breaking point?' },
              ].map((card, idx) => (
                <button
                  key={idx}
                  className="flex flex-col items-center justify-center p-3 transition bg-white border shadow sm:p-4 rounded-xl sm:rounded-2xl hover:shadow-lg hover:border-blue-500"
                  onClick={() => setInputValue(card.text)}
                >
                  <span className="mb-1 text-2xl sm:mb-2 sm:text-3xl">{card.icon}</span>
                  <span className="text-xs font-medium text-gray-700 sm:text-sm">{card.text}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="w-full h-full px-3 py-4 overflow-y-auto sm:px-4 md:px-6 sm:py-6">
          <div className="max-w-4xl mx-auto space-y-3 sm:space-y-4">
            {activeConversation?.messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`px-3 py-2 sm:px-4 sm:py-2 rounded-2xl max-w-[85%] sm:max-w-[75%] whitespace-pre-wrap text-sm sm:text-base ${msg.role === 'user' ? 'bg-blue-500 text-white font-bold' : 'bg-gray-100 text-foreground'}`}
                >
                  <ReactMarkdown remarkPlugins={remarkGfm} components={markdownComponents}>
                    {msg.content}
                  </ReactMarkdown>
                </div>
              </div>
            ))}

            {isStreaming &&
              (streamedContent ? (
                <div className="flex justify-start">
                  <div className="px-3 py-2 sm:px-4 sm:py-2 rounded-2xl  max-w-[85%] sm:max-w-[75%] bg-gray-100 text-gray-800 whitespace-pre-wrap text-sm sm:text-base">
                    <ReactMarkdown remarkPlugins={remarkGfm} components={markdownComponents}>
                      {streamedContent}
                    </ReactMarkdown>
                  </div>
                </div>
              ) : (
                renderThinkingIndicator()
              ))}
            <div ref={messagesEndRef} />
          </div>
        </div>
      )}
    </div>
  );

  const renderBottomInput = () => (
    <div className="p-3 sm:p-4">
      <div className="flex items-end max-w-4xl gap-2 px-2 mx-auto border shadow-lg sm:px-3 rounded-xl sm:rounded-2xl">
        <Textarea
          ref={textareaRef}
          value={inputValue}
          onChange={handleTextareaChange}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSendMessage(e);
            }
          }}
          placeholder="Ask anything..."
          rows={1}
          className="flex-1 py-3 text-sm border-0 resize-none sm:py-4 sm:text-lg focus-visible:ring-0 focus-visible:ring-offset-0"
          style={{ maxHeight: '200px', overflowY: 'auto' }}
        />
        <Button
          onClick={handleSendMessage}
          disabled={!inputValue.trim() || isStreaming}
          size="icon"
          className="mb-2 bg-gray-600 rounded-lg hover:bg-gray-700 disabled:opacity-50 sm:rounded-xl"
        >
          <Send size={18} className="sm:w-5 sm:h-5" />
        </Button>
      </div>
    </div>
  );

  /** --------------------- Render Layout --------------------- */
  return (
    <SidebarProvider open={isSidebarOpen} onOpenChange={setSidebarOpen}>
      <Sidebar className="transition-all duration-300 border-r">
        {renderSidebarHeader()}
        {renderSidebarContent()}
      </Sidebar>

      <main className="flex flex-col flex-1 w-full h-screen overflow-hidden">
        <header className="flex items-center gap-2 px-3 py-2 bg-white border-b shadow-sm sm:gap-3 sm:px-4 sm:py-3">
          <SidebarToggle />
          <h1 className="text-base font-semibold truncate sm:text-lg">
            {activeConversation?.title || 'New Conversation'}
          </h1>
        </header>

        <div className="flex flex-col flex-1 p-2 overflow-hidden sm:p-3 md:p-4 lg:p-5">
          <Card className="flex flex-col flex-1 h-full overflow-hidden shadow-lg">
            {renderMessages()}
            {renderBottomInput()}
          </Card>
        </div>
      </main>
    </SidebarProvider>
  );
};

export default Layout;
