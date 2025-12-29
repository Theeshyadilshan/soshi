import { AzureChatOpenAI } from "@langchain/openai";

let llmInstance: AzureChatOpenAI | null = null;

export function getLLM(): AzureChatOpenAI {
  if (!llmInstance) {
    llmInstance = new AzureChatOpenAI({
      azureOpenAIApiKey: process.env.AZURE_OPENAI_API_KEY,
      azureOpenAIApiInstanceName: "kelsen-openai-test4",
      azureOpenAIApiDeploymentName: "gpt-4o",
      azureOpenAIApiVersion: "2024-08-01-preview",
      temperature: 0.7,
      maxTokens: 4096,
      timeout: undefined,
    });
  }

  return llmInstance;
}
