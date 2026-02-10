/**
 * CF Workers-compatible replacement for Handlebars + handlebars-async-helpers.
 * Uses Mustache for template rendering (no eval/new Function).
 * Provides a compatible API surface (compile, SafeString, registerHelper).
 */ import Mustache from 'mustache';
// Store registered helpers
const _helpers = {};
// SafeString wrapper — marks a string as "safe" (no escaping)
class SafeString {
    string;
    constructor(str){
        this.string = str;
    }
    toString() {
        return this.string;
    }
}
/**
 * Async-aware compile that handles helpers like {{toHTML fieldName}}.
 * Handlebars helpers use {{helperName arg}} syntax, which Mustache doesn't support.
 * We pre-process helper calls before passing to Mustache.
 */ function compile(template, _options) {
    return async function(context) {
        let processed = template;
        // Pre-process helper calls: {{helperName arg}} → resolve helper, inject result
        for (const [name, fn] of Object.entries(_helpers)){
            const helperRegex = new RegExp(`\\{\\{\\s*${name}\\s+(\\w+)\\s*\\}\\}`, 'g');
            const matches = [
                ...processed.matchAll(helperRegex)
            ];
            for (const match of matches){
                const argName = match[1];
                const argValue = context && typeof context === 'object' ? context[argName] : undefined;
                // Resolve the value (might be a SafeString proxy promise)
                const resolvedValue = await Promise.resolve(argValue);
                const raw = resolvedValue instanceof SafeString ? resolvedValue.toString() : resolvedValue && typeof resolvedValue === 'object' && resolvedValue.string !== undefined ? resolvedValue.string : typeof resolvedValue === 'string' ? resolvedValue : '';
                try {
                    const helperResult = await fn.call(context, raw, {
                        ids: [
                            argName
                        ]
                    });
                    const resultStr = helperResult instanceof SafeString ? helperResult.toString() : helperResult && typeof helperResult === 'object' && helperResult.string !== undefined ? helperResult.string : String(helperResult ?? '');
                    processed = processed.replace(match[0], resultStr);
                } catch (_e) {
                    processed = processed.replace(match[0], raw);
                }
            }
        }
        // Resolve all context values that might be Promises or SafeStrings
        const resolvedContext = {};
        if (context && typeof context === 'object') {
            const keys = [];
            try {
                for (const key of Reflect.ownKeys(context)){
                    if (typeof key === 'string') keys.push(key);
                }
            } catch (_e) {
            // Not a proxy or ownKeys not supported
            }
            const uniqueKeys = [
                ...new Set(keys)
            ];
            for (const key of uniqueKeys){
                try {
                    let val = context[key];
                    val = await Promise.resolve(val);
                    if (val instanceof SafeString) {
                        resolvedContext[key] = val.toString();
                    } else if (val && typeof val === 'object' && val.string !== undefined) {
                        resolvedContext[key] = val.string;
                    } else {
                        resolvedContext[key] = val;
                    }
                } catch (_e) {
                    resolvedContext[key] = '';
                }
            }
        }
        // Use Mustache to render remaining {{variable}} replacements
        return Mustache.render(processed, resolvedContext);
    };
}
export const asyncHandlebars = {
    compile,
    SafeString,
    registerHelper (name, fn) {
        _helpers[name] = fn;
    }
};

//# sourceMappingURL=asyncHandlebars.js.map