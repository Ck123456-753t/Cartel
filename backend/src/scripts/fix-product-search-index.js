import mongoose from 'mongoose';
import { config } from '../config.js';
import { Product } from '../models.js';

const desiredName = 'product_search_text';
const desiredKeys = { name: 'text', description: 'text', sku: 'text' };
const desiredWeights = Object.fromEntries(Object.keys(desiredKeys).sort().map(field => [field, 1]));
const sameWeights = weights => JSON.stringify(weights && Object.fromEntries(Object.entries(weights).sort(([left], [right]) => left.localeCompare(right)))) === JSON.stringify(desiredWeights);

try {
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 5000 });

  const existing = await Product.listIndexes();
  const existingTextIndexes = existing.filter(index =>
    Object.values(index.key || {}).includes('text') || index.key?._fts === 'text'
  );
  const alreadyCorrect = existingTextIndexes.length === 1
    && existingTextIndexes[0].name === desiredName
    && sameWeights(existingTextIndexes[0].weights);

  if (alreadyCorrect) {
    console.info('Product search text index is already correct; no changes made.');
  } else {
    const knownLegacyNames = new Set(['name_text', desiredName]);
    const unexpected = existingTextIndexes.filter(index => !knownLegacyNames.has(index.name));
    if (unexpected.length) {
      throw new Error(`Refusing to replace unrecognized product text index(es): ${unexpected.map(index => index.name).join(', ')}`);
    }

    for (const index of existingTextIndexes) {
      console.info(`Dropping outdated product text index: ${index.name}`);
      await Product.collection.dropIndex(index.name);
    }

    await Product.collection.createIndex(desiredKeys, { name: desiredName });
    const updated = await Product.listIndexes();
    const created = updated.find(index => index.name === desiredName);
    if (!created || !sameWeights(created.weights)) {
      throw new Error('Created product search text index did not match the expected fields');
    }
    console.info('Product search text index now covers name, description, and SKU.');
  }
} catch (error) {
  console.error('Unable to repair product search index:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect().catch(() => {});
}