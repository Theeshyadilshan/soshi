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
  isIncomingCall: boolean; // True if there is an incoming call
  isIncomingVideoCall: boolean; // True if there is an incoming video call
  isCallAnswered: boolean; // True if the call has been answered
  isCallActive: boolean; // True if a call is currently ongoing
  isCallEnded: boolean; // True if the call has ended
  isMuted: boolean; // True if the microphone is muted
  isVideoEnabled: boolean; // True if video is enabled during the call
  gettingCall: boolean; // True while the app is in the process of receiving a call signal
  gettingVideoCall: boolean; // True while receiving a video call signal
  callDuration: number; // Stores the duration of the ongoing call in seconds
  setIsIncomingCall: (value: boolean) => void;
  setIsIncomingVideoCall: (value: boolean) => void;
  setUser: (value: User | undefined) => void;
}

export const useCallStore = create<CallStore>((set) => ({
  user: undefined,
  isIncomingCall: false,
  isIncomingVideoCall: false,
  isCallAnswered: false,
  isCallActive: false,
  isCallEnded: false,
  isMuted: false,
  isVideoEnabled: true,
  gettingCall: false,
  gettingVideoCall: false,
  callDuration: 0,
  setIsIncomingCall: (value) => set({ isIncomingCall: value }),
  setIsIncomingVideoCall: (value) => set({ isIncomingVideoCall: value }),
  setUser: (value) => {
    set({ user: value });
  },
}));
