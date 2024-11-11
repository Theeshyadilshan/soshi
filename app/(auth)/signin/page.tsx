"use client";
import Image from "next/image";
import React from "react";
import SignInImg from "@/public/assets/signin.png";
import Logo from "@/public/assets/logo.png";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import PrimaryButton from "@/components/PrimaryButton";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatedError } from "@/components/AnimatedError";
import { LoginFormData, loginSchema } from "@/schema/signInSchema";

export default function Page() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginFormData) => {
    console.log("Form data:", data);
  };

  return (
    <div>
      <div className="flex min-h-screen max-md:bg-primary">
        <div
          style={{ flex: 1 }}
          className="bg-primary flex flex-col items-center justify-center text-white max-md:hidden"
        >
          <h2 className="font-bold text-[40px] mb-10">Welcome</h2>
          <Image src={SignInImg} alt="signin" width={393} height={292} />
          <h4 className="text-sm mt-3">Don’t have an account ? </h4>
          <Link href="/signup" className="font-semibold underline mt-1">
            SIGN UP
          </Link>
        </div>
        <div
          style={{ flex: 1 }}
          className="flex flex-col items-center justify-center my-5"
        >
          <div className="flex flex-col bg-white items-center justify-center border border-black max-md:w-[320px] md:w-[350px] lg:w-[427px] px-5 lg:px-10 py-20 shadow-[#C8C0C0_10px_10px_0px_0px]">
            <Image
              src={Logo}
              alt="logo"
              width={142}
              height={34}
              className="mb-7"
            />
            <h2 className="text-[32px] font-semibold leading-none">LOGIN</h2>
            <h4>Sign into your account!</h4>
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="flex flex-col gap-3 mt-4 w-full"
            >
              <div>
                <Input placeholder="Email" {...register("email")} />
                <AnimatedError isVisible={!!errors.email}>
                  {errors.email?.message}
                </AnimatedError>
              </div>
              <div>
                <Input
                  placeholder="Password"
                  type="password"
                  {...register("password")}
                />
                <AnimatedError isVisible={!!errors.password}>
                  {errors.password?.message}
                </AnimatedError>
              </div>
              <PrimaryButton className="w-fit mt-7 mx-auto">
                LOGIN
              </PrimaryButton>
            </form>
          </div>
          <div className="text-center text-white mt-2 md:hidden">
            <h4 className="text-sm mt-3">Don’t have an account ? </h4>
            <Link href="/signup" className="font-semibold underline mt-1">
              SIGN UP
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
