
import { Router } from "express";

import commentController from "./comment.controller";
import { authentication } from "../../common/authentication/auth";
import { Validation } from "../../common/middelware/validation";

import {
    createCommentSchema,
    updateCommentSchema,
    getCommentSchema,
    getPostCommentsSchema,
    deleteCommentSchema
} from "./valdition";

const commentRouter = Router();

// Create Comment
commentRouter.post(
    "/create",
    authentication,
    Validation(createCommentSchema),
    commentController.createComment
);

// Get All Comments Of Post
commentRouter.get(
    "/post/:postId",
    authentication,
    Validation(getPostCommentsSchema),
    commentController.getPostComments
);

// Get Single Comment
commentRouter.get(
    "/:commentId",
    authentication,
    Validation(getCommentSchema),
    commentController.getSingleComment
);

// Update Comment
commentRouter.patch(
    "/:commentId",
    authentication,
    Validation(updateCommentSchema),
    commentController.updateComment
);

// Delete Comment
commentRouter.delete(
    "/:commentId",
    authentication,
    Validation(deleteCommentSchema),
    commentController.deleteComment
);

export default commentRouter;
