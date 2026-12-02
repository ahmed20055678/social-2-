
import mongoose, { Schema, Types, model } from "mongoose";

export interface IComment {
    content: string;
    createdBy: Types.ObjectId;
    postId: Types.ObjectId;
}

const commentSchema = new Schema<IComment>(
    {
        content: {
            type: String,
            required: true,
            trim: true,
            minlength: 1,
            maxlength: 1000
        },

        createdBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        postId: {
            type: Schema.Types.ObjectId,
            ref: "Post",
            required: true
        }
    },
    {
        timestamps: true
    }
);

export const CommentModel = model<IComment>(
    "Comment",
    commentSchema
);
