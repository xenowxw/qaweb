import mongoose from 'mongoose';

const bfasConfigSchema = new mongoose.Schema({
  password: {
    type: String,
    required: true,
    default: '1259'
  }
}, {
  // Only one document in this collection
  collection: 'bfasconfig'
});

// Ensure only one document exists
bfasConfigSchema.statics.getConfig = async function() {
  let config = await this.findOne();
  if (!config) {
    config = await this.create({ password: '1259' });
    console.log('✅ BFAS config created with default password: 1259');
  }
  return config;
};

export default mongoose.model('BFASConfig', bfasConfigSchema);

