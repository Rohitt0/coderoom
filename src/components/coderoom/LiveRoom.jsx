import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { requestRoomToken } from "@/lib/roomAuth";
import { authServer } from '@/lib/githubAuth';
import {
  LiveblocksProvider,
  RoomProvider,
  ClientSideSuspense,
} from "@liveblocks/react/suspense";
import { LiveList } from "@liveblocks/client";

const SERVER_URL = authServer;

function ConnectionScreen({ error, onRetry }) {
  return <div className="room-connection-screen"><div>
    <span className="tiny-label">CODEROOM</span>
    <h1>{error ? "We couldn’t connect to your room." : "Connecting to CodeRoom…"}</h1>
    <p role={error ? "alert" : "status"}>{error || "Opening your shared workspace."}</p>
    {error && import.meta.env.DEV && <p className="room-connection-detail">Authentication endpoint: <code>{SERVER_URL.replace(/\/$/, "")}/api/liveblocks-auth</code><br />Check that the server is running and allows this site’s origin.</p>}
    <div className="room-actions">{error && <button className="workspace-button" onClick={onRetry}>Try again</button>}<Link className="workspace-button" to="/">Back to home</Link></div>
  </div></div>;
}

function RoomReady({ onReady, children }) {
  useEffect(() => { onReady(); }, [onReady]);
  return children;
}

function ConnectionAttempt({ roomId, children, onRetry }) {
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  useEffect(() => {
    if (ready) return;
    const timer = setTimeout(() => setError("The connection did not finish. Check your network and try again."), 75000);
    return () => clearTimeout(timer);
  }, [ready]);
  const authenticate = useCallback(async (room) => {
    try {
      return await requestRoomToken(`${SERVER_URL.replace(/\/$/, "")}/api/liveblocks-auth`, room);
    } catch (failure) {
      const reason = failure instanceof Error ? failure.message : "Unable to connect to the room service.";
      setError(reason);
      return { error: /** @type {"forbidden"} */ ("forbidden"), reason };
    }
  }, []);
  if (error) return <ConnectionScreen error={error} onRetry={onRetry} />;
  return (
    <LiveblocksProvider
      authEndpoint={authenticate}
    >
      <RoomProvider
        id={roomId}
        initialStorage={{
          files: new LiveList([
            {
              id: "file-1",
              name: "main.js",
            },
          ]),
        }}
      >
        <ClientSideSuspense
          fallback={<ConnectionScreen error="" onRetry={onRetry} />}
        >
          <RoomReady onReady={onReady}>{children}</RoomReady>
        </ClientSideSuspense>
      </RoomProvider>
    </LiveblocksProvider>
  );
}

export default function LiveRoom({ roomId, children }) {
  const [attempt, setAttempt] = useState(0);
  return <ConnectionAttempt key={`${roomId}:${attempt}`} roomId={roomId} onRetry={() => setAttempt(value => value + 1)}>{children}</ConnectionAttempt>;
}
