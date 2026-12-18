"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postService = exports.PostService = void 0;
const user_repository_1 = require("./../../common/repository/user.repository");
const cloud_service_1 = require("./../../common/services/cloud.service");
const repository_1 = require("../../common/repository");
const enum_1 = require("../../common/enum");
const exceptions_1 = require("../../common/exceptions");
const utils_1 = require("../../common/utils");
const MAX_ATTACHMENTS = 10;
class PostService {
    userRepository;
    cloudService;
    postRepository;
    friendRequestRepository;
    constructor() {
        this.userRepository = new user_repository_1.UserRepository();
        this.postRepository = new repository_1.PostReposetory();
        this.friendRequestRepository = new repository_1.FriendRequestRepository();
        this.cloudService = cloud_service_1.cloudService;
    }
    async createPost(user, { postPrivacy, mentions, content, allowShare }, files = []) {
        const folderId = (0, utils_1.createRandomSexNums)();
        let attachments = [];
        let finalMentions = mentions;
        if (mentions?.length) {
            finalMentions = [...new Set(mentions.map(String))];
            const found = await this.userRepository.find({
                filter: { _id: { $in: finalMentions } },
            });
            if (found.length !== finalMentions.length) {
                throw new exceptions_1.NotFoundException("Mentions Not Found");
            }
        }
        if (files.length) {
            await (0, utils_1.validateArrayBuffers)({ files, validation: utils_1.fileValidation.image });
            attachments = await this.cloudService.uploadAssets({
                files,
                path: `Post/${folderId}`,
            });
        }
        const post = await this.postRepository.createOne({
            data: {
                folderId,
                content,
                createdBy: user._id,
                mentions: finalMentions,
                postPrivacy,
                allowShare,
                attachments,
            },
        });
        return { post };
    }
    async updatePost(user, postId, { content, mentions, allowShare, postPrivacy, removeAttachments = [], }, files = []) {
        const post = await this.postRepository.findOne({
            filter: {
                _id: postId,
                createdBy: user._id,
                deletedAt: { $exists: false },
            },
        });
        if (!post)
            throw new exceptions_1.NotFoundException("Post Not Found");
        const keptAttachments = (post.attachments ?? []).filter((url) => !removeAttachments.includes(url));
        if (keptAttachments.length + files.length > MAX_ATTACHMENTS) {
            throw new exceptions_1.BadRequestException(`Post can have maximum ${MAX_ATTACHMENTS} attachments (currently ${keptAttachments.length}, adding ${files.length})`);
        }
        const finalContent = content ?? post.content;
        if (!finalContent?.length && !keptAttachments.length && !files.length) {
            throw new exceptions_1.BadRequestException("Content Is Required");
        }
        let finalMentions = mentions;
        if (mentions?.length) {
            finalMentions = [...new Set(mentions.map(String))];
            const found = await this.userRepository.find({
                filter: { _id: { $in: finalMentions } },
            });
            if (found.length !== finalMentions.length) {
                throw new exceptions_1.NotFoundException("Mentions Not Found");
            }
        }
        let attachments = keptAttachments;
        if (files.length) {
            await (0, utils_1.validateArrayBuffers)({ files, validation: utils_1.fileValidation.image });
            const uploaded = await this.cloudService.uploadAssets({
                files,
                path: `Post/${post.folderId}`,
            });
            attachments = [...keptAttachments, ...uploaded];
        }
        const updateData = { attachments };
        if (content !== undefined)
            updateData.content = content;
        if (finalMentions !== undefined)
            updateData.mentions = finalMentions;
        if (allowShare !== undefined)
            updateData.allowShare = allowShare;
        if (postPrivacy !== undefined)
            updateData.postPrivacy = postPrivacy;
        await this.postRepository.updateOne({ _id: post._id }, { $set: updateData });
        const updated = await this.postRepository.findOne({ _id: post._id });
        return { post: updated };
    }
    async listPosts(user, { page, limit, postPrivacy }) {
        const friendIds = await this.getFriendIds(user._id);
        const filter = {
            deletedAt: { $exists: false },
            $or: [
                { createdBy: user._id },
                { postPrivacy: enum_1.PostPrivacyEnum.PUBLIC },
                {
                    postPrivacy: enum_1.PostPrivacyEnum.FRIENDS,
                    createdBy: { $in: friendIds },
                },
            ],
        };
        if (postPrivacy !== undefined) {
            filter.postPrivacy = postPrivacy;
        }
        const posts = await this.postRepository.find({
            filter,
            options: {
                sort: { createdAt: -1 },
                skip: (page - 1) * limit,
                limit,
            },
        });
        return { page, limit, count: posts.length, posts };
    }
    async getFriendIds(userId) {
        const friendships = await this.friendRequestRepository.find({
            filter: {
                status: "accepted",
                $or: [{ sender: userId }, { receiver: userId }],
            },
        });
        return friendships.map((f) => String(f.sender) === String(userId) ? f.receiver : f.sender);
    }
}
exports.PostService = PostService;
exports.postService = new PostService();
