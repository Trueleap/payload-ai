/**
 * CF Workers-compatible replacement for AJV schema validator.
 * Uses @cfworker/json-schema which interprets schemas without eval/new Function.
 */ import { Validator } from '@cfworker/json-schema';
export const editorSchemaValidator = (schema)=>{
    const modifiedSchema = JSON.parse(JSON.stringify(schema), function(key, value) {
        if (key === 'required' && Array.isArray(value)) {
            // Safely access properties from parent
            const parent = this;
            const parentProperties = parent.properties;
            if (parentProperties) {
                const requiredFields = [
                    'type'
                ] // type is always required
                ;
                // Check if this node has children property
                if ('children' in parentProperties) {
                    requiredFields.push('children');
                }
                // Check if this node has text property
                if ('text' in parentProperties) {
                    requiredFields.push('text');
                }
                const filteredRequired = value.filter((field)=>requiredFields.includes(field));
                return filteredRequired.length ? filteredRequired : undefined;
            }
        }
        return value;
    });
    const validator = new Validator(modifiedSchema, '7');
    // Return a function compatible with AJV's compiled validate(data) => boolean
    return (data)=>{
        const result = validator.validate(data);
        return result.valid;
    };
};

//# sourceMappingURL=editorSchemaValidator.js.map