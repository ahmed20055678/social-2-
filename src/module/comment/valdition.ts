
import { z } from "zod";

export const createCommentSchema = {
    body: z.object({
        content: z.string()
            .trim()
            .min(1)
            .max(1000),

        postId: z.string()
            .regex(/^[0-9a-fA-F]{24}$/, "Invalid Post ID")
    })
};

export const updateCommentSchema = {
    body: z.object({
        content: z.string()
            .trim()
            .min(1)
            .max(1000)
    }),

    params: z.object({
        commentId: z.string()
            .regex(/^[0-9a-fA-F]{24}$/)
    })
};

export const getCommentSchema = {
    params: z.object({
        commentId: z.string()
            .regex(/^[0-9a-fA-F]{24}$/)
    })
};

export const getPostCommentsSchema = {
    params: z.object({
        postId: z.string()
            .regex(/^[0-9a-fA-F]{24}$/)
    })
};

export const deleteCommentSchema = {
    params: z.object({
        commentId: z.string()
            .regex(/^[0-9a-fA-F]{24}$/)
    })
};
