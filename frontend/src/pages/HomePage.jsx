import React from 'react';
import { AlertTriangle } from 'lucide-react';
import EmailCard from '../components/EmailCard';
import OtpSpotlight from '../components/OtpSpotlight';
import InboxList from '../components/InboxList';
import MessageViewer from '../components/MessageViewer';

export default function HomePage({ inbox, notify }) {
  const {
    session,
    messages,
    selectedMessage,
    setSelectedMessageId,
    isGenerating,
    isRefreshing,
    isConnected,
    error,
    generateNewEmail,
    refreshInbox,
    deleteMessage,
    deleteAllMessages,
  } = inbox;

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-2xl border border-amber-300 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 px-4 py-3 flex items-center gap-2.5 text-sm text-amber-800 dark:text-amber-300">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <EmailCard
        session={session}
        isGenerating={isGenerating}
        isConnected={isConnected}
        onGenerateNew={generateNewEmail}
        onCopySuccess={(msg, type = 'success') => notify(msg, type)}
      />

      <OtpSpotlight
        messages={messages}
        onCopySuccess={(msg, type = 'success') => notify(msg, type)}
        onSelectMessage={(id) => setSelectedMessageId(id)}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className={`lg:col-span-5 ${selectedMessage ? 'hidden lg:block' : 'block'}`}>
          <InboxList
            messages={messages}
            selectedMessageId={selectedMessage?._id || null}
            isRefreshing={isRefreshing}
            onSelectMessage={(id) => setSelectedMessageId(id)}
            onRefresh={() => refreshInbox(true)}
            onDeleteMessage={deleteMessage}
            onDeleteAll={deleteAllMessages}
          />
        </div>

        <div className={`lg:col-span-7 ${selectedMessage ? 'block' : 'hidden lg:block'}`}>
          <MessageViewer
            message={selectedMessage}
            onClose={() => setSelectedMessageId(null)}
            onDelete={deleteMessage}
            onCopySuccess={(msg, type = 'success') => notify(msg, type)}
          />
        </div>
      </div>
    </div>
  );
}
