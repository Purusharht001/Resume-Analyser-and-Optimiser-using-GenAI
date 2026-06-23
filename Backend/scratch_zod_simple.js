const { z } = require('zod/v3');
const { zodToJsonSchema } = require('zod-to-json-schema');

const schema = z.object({
  title: z.string()
});

console.log("JSON schema:\n", JSON.stringify(zodToJsonSchema(schema), null, 2));
