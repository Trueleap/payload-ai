import type { LanguageModel } from 'ai';
export interface GenerateObjectOptions {
    [key: string]: any;
    extractAttachments?: boolean;
    maxTokens?: number;
    providerOptions?: Record<string, any>;
    schema?: Record<string, any>;
    system?: string;
    temperature?: number;
}
export declare const generateObject: (text: string, options: GenerateObjectOptions | undefined, model: LanguageModel) => Response;
