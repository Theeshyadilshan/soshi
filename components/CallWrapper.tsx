'use client'
import Call from "./Call";
import { useCallStore } from "@/store/useCallStore";

export default function CallWrapper() {
  const { incomingCall, callType } = useCallStore();
  return <>{(incomingCall || callType.user) && <Call />}</>
}
