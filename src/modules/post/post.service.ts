    import { Types } from "mongoose";
    import { IFile } from "../../common/types";
    import { HUser } from "../../DB/model";
    import { UserRepository } from "./../../common/repository/user.repository";
    import {
    cloudService,
    CloudService,
    } from "./../../common/services/cloud.service";
    import {
    PostReposetory,
    FriendRequestRepository,
    } from "../../common/repository";
    import { PostPrivacyEnum } from "../../common/enum";
    import {
    BadRequestException,
    NotFoundException,
    } from "../../common/exceptions";
    import {
    createRandomSexNums,
    fileValidation,
    validateArrayBuffers,
    } from "../../common/utils";
    import { CreatePostDto, ListPostsDto, UpdatePostDto } from "./dto";

    const MAX_ATTACHMENTS = 10;

    export class PostService {
    private readonly userRepository: UserRepository;
    private readonly cloudService: CloudService;
    private readonly postRepository: PostReposetory;
    private readonly friendRequestRepository: FriendRequestRepository;

    constructor() {
        this.userRepository = new UserRepository();
        this.postRepository = new PostReposetory();
        this.friendRequestRepository = new FriendRequestRepository();
        this.cloudService = cloudService;
    }

    // create post
    async createPost(
        user: HUser,
        { postPrivacy, mentions, content, allowShare }: CreatePostDto["body"],
        files: IFile[] = [],
    ): Promise<any> {
        const folderId = createRandomSexNums();
        let attachments: string[] = [];

        let finalMentions = mentions;
        if (mentions?.length) {
        finalMentions = [...new Set(mentions.map(String))] as any;
        const found = await this.userRepository.find({
            filter: { _id: { $in: finalMentions } },
        });
        if (found.length !== finalMentions!.length) {
            throw new NotFoundException("Mentions Not Found");
        }
        }

        if (files.length) {
        await validateArrayBuffers({ files, validation: fileValidation.image });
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

    // update post
    async updatePost(
        user: HUser,
        postId: string,
        {
        content,
        mentions,
        allowShare,
        postPrivacy,
        removeAttachments = [],
        }: UpdatePostDto["body"],
        files: IFile[] = [],
    ): Promise<any> {
        const post = await this.postRepository.findOne({
        filter: {
            _id: postId,
            createdBy: user._id,
            deletedAt: { $exists: false },
        },
        });
        if (!post) throw new NotFoundException("Post Not Found");

        const keptAttachments = (post.attachments ?? []).filter(
        (url) => !removeAttachments.includes(url),
        );
        if (keptAttachments.length + files.length > MAX_ATTACHMENTS) {
        throw new BadRequestException(
            `Post can have maximum ${MAX_ATTACHMENTS} attachments (currently ${keptAttachments.length}, adding ${files.length})`,
        );
        }

        const finalContent = content ?? post.content;
        if (!finalContent?.length && !keptAttachments.length && !files.length) {
        throw new BadRequestException("Content Is Required");
        }

        let finalMentions = mentions;
        if (mentions?.length) {
        finalMentions = [...new Set(mentions.map(String))] as any;
        const found = await this.userRepository.find({
            filter: { _id: { $in: finalMentions } },
        });
        if (found.length !== finalMentions!.length) {
            throw new NotFoundException("Mentions Not Found");
        }
        }

        let attachments = keptAttachments;
        if (files.length) {
        await validateArrayBuffers({ files, validation: fileValidation.image });
        const uploaded = await this.cloudService.uploadAssets({
            files,
            path: `Post/${post.folderId}`,
        });
        attachments = [...keptAttachments, ...uploaded];
        }

    const updateData: Record<string, any> = { attachments };
    if (content !== undefined) updateData.content = content;
    if (finalMentions !== undefined) updateData.mentions = finalMentions;
    if (allowShare !== undefined) updateData.allowShare = allowShare;
    if (postPrivacy !== undefined) updateData.postPrivacy = postPrivacy;

    await this.postRepository.updateOne(
    { _id: post._id },
    { $set: updateData }
    );

    const updated = await this.postRepository.findOne({ _id: post._id });
    return { post: updated };

    }

    async listPosts(
        user: HUser,
        { page, limit, postPrivacy }: ListPostsDto["query"],
    ): Promise<any> {
        const friendIds = await this.getFriendIds(user._id);

        const filter: any = {
        deletedAt: { $exists: false },
        $or: [
            { createdBy: user._id },
            { postPrivacy: PostPrivacyEnum.PUBLIC },
            {
            postPrivacy: PostPrivacyEnum.FRIENDS,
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

    private async getFriendIds(
        userId: Types.ObjectId,
    ): Promise<Types.ObjectId[]> {
        const friendships = await this.friendRequestRepository.find({
        filter: {
            status: "accepted",
            $or: [{ sender: userId }, { receiver: userId }],
        },
        });
        return friendships.map((f: any) =>
        String(f.sender) === String(userId) ? f.receiver : f.sender,
        );
    }
    }

    export const postService = new PostService();
