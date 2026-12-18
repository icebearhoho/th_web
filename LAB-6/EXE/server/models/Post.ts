import mongoose, { type InferSchemaType, type Model } from 'mongoose';

export const postMongooseSchema = new mongoose.Schema(
  {
    authorUid: { type: String, required: true, trim: true, index: true },
    author: { type: String, required: true, trim: true, default: 'Community_Investigator' },
    authorRole: {
      type: String,
      enum: ['Player', 'Moderator', 'Analyst', 'Community'],
      default: 'Community',
    },
    verified: { type: Boolean, default: false },
    matchTag: { type: String, required: true, trim: true, default: 'PGC-R14' },
    mediaUrl: { type: String, required: true, trim: true },
    caption: { type: String, required: true, trim: true, maxlength: 2000 },
    likes: { type: Number, default: 0, min: 0 },
    verifications: { type: Number, default: 0, min: 0 },
    shares: { type: Number, default: 0, min: 0 },
  },
  {
    timestamps: true,
  },
);

// Compound and descending indexes for optimized feed .sort({ createdAt: -1 }) queries.
postMongooseSchema.index({ createdAt: -1 });
postMongooseSchema.index({ authorUid: 1, createdAt: -1 });

export type PostDocument = InferSchemaType<typeof postMongooseSchema>;

export const Post: Model<PostDocument> =
  (mongoose.models.Post as Model<PostDocument> | undefined) ??
  mongoose.model<PostDocument>('Post', postMongooseSchema);
