import React from "react";
import {
  LiveblocksProvider,
  RoomProvider,
  ClientSideSuspense,
} from "@liveblocks/react/suspense";
import { LiveList } from "@liveblocks/client";

const SERVER_URL =
  import.meta.env.VITE_SERVER_URL || "http://localhost:5000";

export default function LiveRoom({ roomId, children }) {
  return (
    <LiveblocksProvider
      authEndpoint={`${SERVER_URL}/api/liveblocks-auth`}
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
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-[#0a0a0a] text-gray-500 font-mono text-sm">
              Connecting to CodeRoom...
            </div>
          }
        >
          {children}
        </ClientSideSuspense>
      </RoomProvider>
    </LiveblocksProvider>
  );
}