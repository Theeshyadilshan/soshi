"use client";
import React from "react";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { useAuthDialogStore } from "@/store/useAuthDialogStore";
import { Button } from "./ui/button";

export default function AuthDialog() {
  const { isOpen, setOpen } = useAuthDialogStore();

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogContent className="max-w-md p-6 bg-white rounded-2xl shadow-xl text-center space-y-6 transition-all duration-300 ease-in-out transform">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-gray-800">
            Welcome to the Soshi
          </DialogTitle>
          <DialogDescription className="text-gray-600 text-sm mt-2">
            Sign in or create a new account to continue.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <Link href="/signin" onClick={() => setOpen(false)}>
            <Button className="w-full bg-primary-blue hover:bg-primary-hover-blue text-white font-semibold py-3 rounded-lg transition-colors duration-200 ease-in-out transform">
              Sign In
            </Button>
          </Link>
          <Link href="/signup" onClick={() => setOpen(false)}>
            <Button
              variant="outline"
              className="w-full border-pribg-primary-blue text-pribg-primary-blue font-semibold py-3 rounded-lg hover:bg-indigo-50 transition-colors duration-200 ease-in-out transform"
            >
              Sign Up
            </Button>
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  );
}
