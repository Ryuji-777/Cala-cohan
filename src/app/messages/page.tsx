"use client";

import React, { useState, useEffect, useRef } from "react";
import { MOCK_THREADS, MOCK_MESSAGES } from "@/lib/mockData";
import { Send, Paperclip, CheckCircle2 } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import styles from "./Messages.module.css";

interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  message_text: string;
  attachment_urls: string[];
  created_at: string;
}

export default function MessagesPage() {
  const [activeThreadId, setActiveThreadId] = useState<string>(MOCK_THREADS[0]?.id || "");
  const [messages, setMessages] = useState<any[]>(MOCK_MESSAGES);
  const [newMessage, setNewMessage] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();

  const activeThread = MOCK_THREADS.find(t => t.id === activeThreadId);

  useEffect(() => {
    // Scroll to bottom when messages change
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, activeThreadId]);

  useEffect(() => {
    // Subscribe to real-time messages
    const channel = supabase
      .channel("public:messages")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
        },
        (payload) => {
          const newMsg = payload.new as Message;
          // In a fully live app, we'd check if this message belongs to the active thread
          // For now, we simulate receiving it into the active thread
          const simulatedMsg = {
            id: newMsg.id,
            threadId: activeThreadId,
            senderId: newMsg.sender_id,
            text: newMsg.message_text,
            createdAt: newMsg.created_at,
            isMine: false, // We'd compare sender_id to our actual user_id
            attachment_urls: newMsg.attachment_urls
          };
          setMessages(prev => [...prev, simulatedMsg]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, activeThreadId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() && !selectedFile) return;

    let attachmentUrls: string[] = [];

    // Simulate file upload
    if (selectedFile) {
      // In a real app:
      // const { data } = await supabase.storage.from("message-attachments").upload(`public/${selectedFile.name}`, selectedFile);
      // attachmentUrls = [data.path];
      attachmentUrls = [`/mock-path/${selectedFile.name}`];
    }

    const newMsgObj = {
      id: `msg-temp-${Date.now()}`,
      threadId: activeThreadId,
      senderId: "me",
      text: newMessage,
      createdAt: new Date().toISOString(),
      isMine: true,
      attachment_urls: attachmentUrls
    };

    // Optimistic UI update
    setMessages(prev => [...prev, newMsgObj]);
    setNewMessage("");
    setSelectedFile(null);

    // Simulate database insert
    try {
      await supabase.from("messages").insert({
        sender_id: "00000000-0000-0000-0000-000000000000", // Would be actual UUID
        receiver_id: "11111111-1111-1111-1111-111111111111", // Would be actual UUID
        message_text: newMessage,
        attachment_urls: attachmentUrls
      });
    } catch (err) {
      console.warn("Real DB insert skipped because of mock environment.");
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const currentThreadMessages = messages.filter(m => m.threadId === activeThreadId);

  return (
    <div className={styles.layout}>
      
      {/* LEFT SIDEBAR: Contact Threads */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <h2>Messages</h2>
        </div>
        <div className={styles.threadList}>
          {MOCK_THREADS.map(thread => (
            <div 
              key={thread.id} 
              className={`${styles.threadItem} ${activeThreadId === thread.id ? styles.activeThread : ""}`}
              onClick={() => setActiveThreadId(thread.id)}
            >
              <div className={styles.avatarBox}>
                {thread.avatar}
                {thread.unreadCount > 0 && <span className={styles.unreadBadge}>{thread.unreadCount}</span>}
              </div>
              <div className={styles.threadInfo}>
                <div className={styles.threadHeader}>
                  <h3>{thread.contactName}</h3>
                  <span className={styles.threadTime}>
                    {new Date(thread.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className={styles.threadPreview}>{thread.lastMessage}</p>
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* MAIN STREAM: Chat History */}
      <main className={styles.mainStream}>
        {activeThread ? (
          <>
            <div className={styles.chatHeader}>
              <div className={styles.avatarBoxSmall}>{activeThread.avatar}</div>
              <h2>{activeThread.contactName}</h2>
            </div>
            
            <div className={styles.chatHistory}>
              {currentThreadMessages.map((msg, idx) => (
                <div key={msg.id || idx} className={`${styles.messageWrapper} ${msg.isMine ? styles.myMessageWrapper : styles.theirMessageWrapper}`}>
                  <div className={`${styles.messageBubble} ${msg.isMine ? styles.myBubble : styles.theirBubble}`}>
                    <p>{msg.text}</p>
                    {msg.attachment_urls && msg.attachment_urls.length > 0 && (
                      <div className={styles.attachmentArea}>
                        <Paperclip size={14} /> Attachment Included
                      </div>
                    )}
                    <span className={styles.msgTime}>
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      {msg.isMine && <CheckCircle2 size={12} style={{ marginLeft: "4px" }} />}
                    </span>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <div className={styles.chatInputArea}>
              {selectedFile && (
                <div className={styles.filePreview}>
                  <Paperclip size={14} /> {selectedFile.name}
                  <button type="button" onClick={() => setSelectedFile(null)}>Remove</button>
                </div>
              )}
              <form onSubmit={handleSend} className={styles.inputForm}>
                <label className={styles.attachBtn}>
                  <Paperclip size={20} />
                  <input type="file" onChange={handleFileSelect} hidden />
                </label>
                <input 
                  type="text" 
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  className={styles.textInput}
                />
                <button type="submit" className={styles.sendBtn} disabled={!newMessage.trim() && !selectedFile}>
                  <Send size={18} />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className={styles.noThreadSelected}>
            <p>Select a thread to start messaging.</p>
          </div>
        )}
      </main>

    </div>
  );
}
