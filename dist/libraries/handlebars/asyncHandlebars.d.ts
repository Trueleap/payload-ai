declare class SafeString {
    string: string;
    constructor(str: string);
    toString(): string;
}
/**
 * Async-aware compile that handles helpers like {{toHTML fieldName}}.
 * Handlebars helpers use {{helperName arg}} syntax, which Mustache doesn't support.
 * We pre-process helper calls before passing to Mustache.
 */
declare function compile(template: string, _options?: any): (context: any) => Promise<string>;
export declare const asyncHandlebars: {
    compile: typeof compile;
    SafeString: typeof SafeString;
    registerHelper(name: string, fn: Function): void;
};
export {};
