import { MediaConnection } from "peerjs";
import { create } from "zustand";
interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  image: string | null;
}

interface CallStore {
  user: User | undefined;
  callType: { user: User | null; type: "audio" | "video" | null };
  setCall: (user: User | null, type: "audio" | "video" | null) => void;
  incomingCall: MediaConnection | null; // True if there is an incoming call
  isIncomingVideoCall: boolean; // True if there is an incoming video call
  isCallAnswered: boolean; // True if the call has been answered
  isCallActive: boolean; // True if a call is currently ongoing
  isCallEnded: boolean; // True if the call has ended
  isMuted: boolean; // True if the microphone is muted
  isVideoEnabled: boolean; // True if video is enabled during the call
  gettingCall: boolean; // True while the app is in the process of receiving a call signal
  gettingVideoCall: boolean; // True while receiving a video call signal
  callDuration: number; // Stores the duration of the ongoing call in seconds
  iAmCalling: boolean;
  setIsIncomingCall: (value: MediaConnection | null) => void;
  setIsIncomingVideoCall: (value: boolean) => void;
  setIsAnswered: (value: boolean) => void;
  setIAmCalling: (value: boolean) => void;
  setUser: (value: User | undefined) => void;
  addStream: (stream: MediaStream) => void;
  allStreams: MediaStream[];
  stopAllStreams: () => void;
}

export const useCallStore = create<CallStore>((set) => ({
  user: undefined,
  callType: { user: null, type: null },
  allStreams: [],
  incomingCall: null,
  isIncomingVideoCall: false,
  isCallAnswered: false,
  isCallActive: false,
  isCallEnded: false,
  isMuted: false,
  isVideoEnabled: true,
  gettingCall: false,
  gettingVideoCall: false,
  iAmCalling: false,
  callDuration: 0,
  setIsIncomingCall: (value) => set({ incomingCall: value }),
  setIsIncomingVideoCall: (value) => set({ isIncomingVideoCall: value }),
  setIsAnswered: (value) => set({ isCallAnswered: value }),
  setIAmCalling: (value) => set({ iAmCalling: value }),
  setUser: (value) => {
    set({ user: value });
  },
  setCall: (user, type) => set({ callType: { user, type } }),
  addStream: (stream) => {
    set((state) => {
      return { allStreams: [...state.allStreams, stream] };
    });
  },
  stopAllStreams: () => {
    set((state) => {
      state.allStreams.forEach((stream) => {
        const tracks = stream.getTracks();
        tracks.forEach((track) => {
          track.stop();
        });
      });
      return { allStreams: [] };
    });
  },
}));
