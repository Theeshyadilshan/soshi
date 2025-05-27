'use client'
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { generatePrivateAndPublicKeys } from "@/lib/e2e";

const schema = z.object({
  seedPhrase: z
    .string()
    .length(12, "Seed phrase must be exactly 12 characters long"),
});

type FormData = z.infer<typeof schema>;

export default function EncriptCodePage() {
  const [output, setOutput] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      seedPhrase: "",
    },
  });

  const onSubmit = async (data: FormData) => {
    const { privateKey, publicKey } = await generatePrivateAndPublicKeys(
      data.seedPhrase
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-6">
          Encrypt Chat Messages
        </h1>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label
              htmlFor="seedPhrase"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Seed Phrase (12 characters)
            </label>
            <input
              id="seedPhrase"
              type="text"
              {...register("seedPhrase")}
              placeholder="Enter 12-character seed"
              maxLength={12}
              className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200 ${
                errors.seedPhrase ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.seedPhrase && (
              <p className="mt-1 text-sm text-red-600">
                {errors.seedPhrase.message}
              </p>
            )}
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition duration-200"
          >
            Encrypt & Decrypt
          </button>
        </form>
        {output && (
          <div className="mt-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-2">
              Results
            </h2>
            <pre className="bg-gray-100 p-4 rounded-lg text-sm text-gray-700 overflow-auto max-h-96">
              {output}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
