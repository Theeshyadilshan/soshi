"use client";
import Image from "next/image";
import React, { useState } from "react";
import SignUpImg from "@/public/assets/signup.png";
import Logo from "@/public/assets/logo.png";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import PrimaryButton from "@/components/PrimaryButton";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatedError } from "@/components/AnimatedError";
import { SignUpFormData, signUpSchema } from "@/schema/signUpSchema";
import { signUpUser } from "@/actions/user";
import { toast } from "@/hooks/use-toast";

export default function Page() {
  const [isLoading, setIsLoading] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
  });

  const onSubmit = async (data: SignUpFormData) => {
    setIsLoading(true);
    const response = await signUpUser(data);
    setIsLoading(false);

    if (response.success) {
      toast({
        description: "User created successfully!",
      });
      reset()
    } else {
      toast({
        description: response.error,
      });
    }
  };

  return (
    <div>
      <div className="flex min-h-screen max-md:bg-primary-blue">
        <div
          style={{ flex: 1 }}
          className="bg-primary-blue flex flex-col items-center justify-center text-white max-md:hidden"
        >
          <h2 className="font-bold text-[40px] mb-10">Welcome</h2>
          <Image src={SignUpImg} alt="signin" width={378} height={351} />
          <h4 className="text-sm mt-3">Have an account ?</h4>
          <Link href="/signin" className="font-semibold underline mt-1">
            SIGN IN
          </Link>
        </div>
        <div
          style={{ flex: 1 }}
          className="flex flex-col items-center justify-center my-5"
        >
          <div className="flex flex-col bg-white items-center justify-center border  border-black max-md:w-[320px] md:w-[350px] lg:w-[427px] px-5 lg:px-10 py-5 shadow-[#C8C0C0_10px_10px_0px_0px]">
            <Image
              src={Logo}
              alt="logo"
              width={142}
              height={34}
              className="mb-4"
            />
            <h2 className="text-[32px] font-semibold leading-none">SIGN UP</h2>
            <h4>Sign up to create new account!</h4>
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="flex flex-col gap-3 mt-4 w-full"
            >
              <div>
                <Input placeholder="Name" {...register("name")} />
                <AnimatedError isVisible={!!errors.name}>
                  {errors.name?.message}
                </AnimatedError>
              </div>
              <div>
                <Input placeholder="User Name" {...register("username")} />
                <AnimatedError isVisible={!!errors.username}>
                  {errors.username?.message}
                </AnimatedError>
              </div>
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
              <div>
                <Input
                  placeholder="Confirm Password"
                  type="password"
                  {...register("confirmPassword")}
                />
                <AnimatedError isVisible={!!errors.confirmPassword}>
                  {errors.confirmPassword?.message}
                </AnimatedError>
              </div>
              <PrimaryButton className="w-[184px] mt-7 mx-auto" type="submit" disabled={isLoading}>
                SIGN UP
              </PrimaryButton>
            </form>
          </div>
          <div className="text-center text-white mt-2 md:hidden">
            <h4 className="text-sm mt-3">Have an account ?</h4>
            <Link href="/signin" className="font-semibold underline mt-1">
              SIGN IN
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
