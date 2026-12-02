import { AllowEnum, AvailabilityEnum } from "../../common/enums/post.enume";
import { IGoogleUser, IUser } from "../../DB/model/user.model";
import authRes, { CommentRepository } from "./comment.res";
import {CompareHash, Hash} from "../../common/hash/hash";
import { AppError } from "../../common/utills/globalError";
import {randomUUID} from "crypto";
import jwt from "jsonwebtoken";
import { ACCESS_TOKEN_SECRET, REFRESH_TOKEN_SECRET } from "../../config/config";
import redis from "../../DB/redis.connection";
import { generateOtp, sendEmail } from "../../common/sendEmail/sendEmail";
import eventEmaitter from "../../common/sendEmail/event";
import { providerEnum, RoleEnum } from "../../common/enums/enums";
import { Types } from "mongoose";
import { S3Service } from "../../DB/s3.service";
import RedisService from "../../DB/redis.connection"
import notificationService from "../../DB/notification.service";
import PostModel from "../../DB/model/post.model";
class CommentService {

    // 1. Create Comment
    createComment = async ({
        content,
        postId,
        userId
    }: {
        content: string;
        postId: string;
        userId: Types.ObjectId;
    }) => {

        const post = await authRes.findById( {id:postId});

        if (!post) {
            throw new AppError("Post not found", 404);
        }

        const comment = await authRes.create({
            content,
            postId: post._id,
            createdBy: userId
        });

        return comment;
    };


    // 2. Get Post Comments
    getPostComments = async ({
        postId
    }: {
        postId: string;
    }) => {

        const post = await authRes.findById({id: postId});

        if (!post) {
            throw new AppError("Post not found", 404);
        }

        return await authRes.find({
            filter: { postId }
        });
    };


    // 3. Get Single Comment
    getSingleComment = async ({
        commentId
    }: {
        commentId: string;
    }) => {

        const comment = await authRes.findOne({
            filter: { _id: commentId }
        });

        if (!comment) {
            throw new AppError("Comment not found", 404);
        }

        return comment;
    };


    // 4. Update Comment
    updateComment = async ({
        commentId,
        userId,
        content
    }: {
        commentId: string;
        userId: Types.ObjectId;
        content: string;
    }) => {

        const comment = await authRes.findOneAndUpdate(
            {
                filter: {
                    _id: commentId,
                    createdBy: userId
                },
                update: {
                    $set: { content }
                }
            }
        );

        if (!comment) {
            throw new AppError(
                "Comment not found or you are not the owner",
                403
            );
        }

        return comment;
    };


    // 5. Delete Comment
    deleteComment = async ({
        commentId,
        userId
    }: {
        commentId: string;
        userId: Types.ObjectId;
    }) => {

        const comment = await authRes.findOne({
            filter: { _id: commentId }
        });

        if (!comment) {
            throw new AppError("Comment not found", 404);
        }

        // Check comment owner OR post owner
        const post = await authRes.findById(comment.postId);

        if (!post) {
            throw new AppError("Post not found", 404);
        }

        const isCommentOwner =
            comment.createdBy.toString() === userId.toString();

        const isPostOwner =
            post.createdBy.toString() === userId.toString();

        if (!isCommentOwner && !isPostOwner) {
            throw new AppError(
                "You are not allowed to delete this comment",
                403
            );
        }

        await authRes.deleteOne({
            filter: { _id: commentId }
        });

        return {
            message: "Comment deleted successfully"
        };
    };
}

export default new CommentService();

