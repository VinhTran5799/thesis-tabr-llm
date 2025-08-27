import { useState } from 'react';
import { useImmer } from 'use-immer';
import api from '../../api';
import { parseSSEStream } from '../../utils';
import ChatMessages from '../Chat/ChatMessages';
import ChatInput from '../Chat/ChatInput';

function Chatbot() {
  const [chatId, setChatId] = useState(null);
  const [messages, setMessages] = useImmer([]);
  const [newMessage, setNewMessage] = useState('');

  const isLoading = messages.length && messages[messages.length - 1].loading;

  async function submitNewMessage() {
    const trimmedMessage = newMessage.trim();
    if (!trimmedMessage || isLoading) return;

    setMessages(draft => [...draft,
      { role: 'user', content: trimmedMessage },
      { role: 'assistant', content: '', sources: [], loading: true }
    ]);
    setNewMessage('');

    let chatIdOrNew = chatId;
    try {
      if (!chatId) {
        const { id } = await api.createChat();
        setChatId(id);
        chatIdOrNew = id;
      }

      const stream = await api.sendChatMessage(chatIdOrNew, trimmedMessage);
      for await (const rawChunk of parseSSEStream(stream)) {
        let parsed;
        try {
          parsed = JSON.parse(rawChunk);
        } catch (err) {
          console.warn('Skipping non-JSON chunk:', rawChunk);
          continue;
        }

        if (parsed.type === 'text') {
          setMessages(draft => {
            draft[draft.length - 1].content += parsed.content;
          });
        } else if (parsed.type === 'image') {
          setMessages(draft => {
            draft[draft.length - 1].image = parsed.content;
          });
        }
      }

      setMessages(draft => {
        draft[draft.length - 1].loading = false;
      });
    } catch (err) {
      console.log(err);
      setMessages(draft => {
        draft[draft.length - 1].loading = false;
        draft[draft.length - 1].error = true;
      });
    }
  }

  return (
    <div className='flex flex-col min-h-full w-full max-w-3xl mx-auto px-4'>
      <header className='sticky top-0 shrink-0 z-20 bg-white'>
        <div className='flex flex-col h-full w-full gap-1 pt-4 pb-2'>
          <h1 className='font-urbanist text-[1.65rem] font-semibold'>Healthcare AI Chatbot</h1>
        </div>
      </header>
      <div className='relative grow flex flex-col gap-6 pt-6'>
      {messages.length === 0 && (
        <div className='mt-3 font-urbanist text-primary-blue text-xl font-light space-y-2'>
           <p>Welcome!</p>
          <p>I am powered by cutting-edge advancements in healthcare technology.
</p>
          <p>Feel free to ask me any questions regarding your healthcare concerns, and I will provide you with informed insights</p>
        </div>
      )}
      <ChatMessages
        messages={messages}
        isLoading={isLoading}
      />
      <ChatInput
        newMessage={newMessage}
        isLoading={isLoading}
        setNewMessage={setNewMessage}
        submitNewMessage={submitNewMessage}
      />
    </div>
    </div>
   
  );
}

export default Chatbot;