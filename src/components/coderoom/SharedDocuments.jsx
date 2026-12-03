import { createContext, useContext, useEffect, useState } from 'react';
import { useRoom } from '@liveblocks/react/suspense';
import { LiveblocksYjsProvider } from '@liveblocks/yjs';
import * as Y from 'yjs';

const Context = createContext(null);
export function SharedDocuments({ children }) {
  const room = useRoom();
  const [shared, setShared] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const doc = new Y.Doc();
    const provider = new LiveblocksYjsProvider(room, doc);
    const timer = setTimeout(() => setFailed(true), 60000);
    const ready = () => { if (!provider.synced) return; clearTimeout(timer); setFailed(false); setShared({ doc, provider }); };
    if (provider.synced) ready();
    else provider.on('synced', ready);
    return () => { clearTimeout(timer); provider.off('synced', ready); provider.destroy(); doc.destroy(); };
  }, [room]);
  if (!shared) return <div className="room-connection-screen" role="status">{failed ? <div><p>Room files could not synchronize. Your saved files have not been changed.</p><button onClick={() => window.location.reload()}>Retry connection</button></div> : 'Synchronizing room files…'}</div>;
  return <Context.Provider value={shared}>{children}</Context.Provider>;
}
export const useSharedDocuments = () => useContext(Context);
