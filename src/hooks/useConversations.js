import { useState } from 'react';

const useConversations = () => {
  const [conversations, setConversations] = useState([
    { id: 1, title: 'New Conversation', messages: [], timestamp: Date.now() },
  ]);
  const [activeConversationId, setActiveConversationId] = useState(1);
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');

  const addConversation = () => {
    const newConv = {
      id: Date.now(),
      title: 'New Conversation',
      messages: [],
      timestamp: Date.now(),
    };
    setConversations((prev) => [newConv, ...prev]);
    setActiveConversationId(newConv.id);
  };

  const deleteConversation = (id) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeConversationId === id && conversations.length > 1) {
      const nextConv = conversations.find((c) => c.id !== id);
      setActiveConversationId(nextConv ? nextConv.id : null);
    }
  };

  const editConversation = (id, newTitle) => {
    setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, title: newTitle } : c)));
    setEditingId(null);
  };

  const addMessageToConversation = (convId, message) => {
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === convId
          ? {
              ...conv,
              messages: [...conv.messages, message],
              title: conv.messages.length === 0 ? message.content.slice(0, 30) : conv.title,
            }
          : conv,
      ),
    );
  };

  return {
    conversations,
    activeConversationId,
    setActiveConversationId,
    editingId,
    setEditingId,
    editValue,
    setEditValue,
    addConversation,
    deleteConversation,
    editConversation,
    addMessageToConversation,
  };
};
export default useConversations;
