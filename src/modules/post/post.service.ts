import { IFile } from "../../common/types";
import { HUser } from "../../DB/model";
import { UserRepository } from './../../common/repository/user.repository';
import { cloudService, CloudService } from './../../common/services/cloud.service';
import {  PostReposetory } from "../../common/repository";
import { CreatePostDto } from "./dto";
import { NotFoundException } from "../../common/exceptions";
import { createRandomSexNums, fileValidation, validateArrayBuffers } from "../../common/utils";

export class PostService {
    private readonly userRepository:UserRepository
    private readonly cloudService:CloudService
    private readonly postRepository:PostReposetory
    // private readonly friendRequestRepository:FriendRequestRepository
    constructor() {
        this.userRepository= new UserRepository()
        // this.friendRequestRepository= new FriendRequestRepository()
        this.postRepository= new PostReposetory()
        this.cloudService= cloudService
    }

    //create post   
    async createPost(
        user: HUser,
        { 
        postPrivacy,
        mentions ,
        content,
        allowShare}:CreatePostDto['body'],
            
        files:IFile[] = [] ): Promise<any> {
            const folderId= createRandomSexNums()
            let attachments : string[]= []

            if(mentions?.length && (await this.userRepository.find({filter:{_id:{$in :mentions}}})).length !=mentions.length  ){
                throw new NotFoundException('Mentions Not Found')

            }



            if (files?.length) {
            await validateArrayBuffers({ files, validation: fileValidation.image });
            attachments = await this.cloudService.uploadAssets({ files, path: `Post/${folderId}` });
            }



            const post = await this.postRepository.createOne({
                data:{
                    folderId,
                    content,
                    createdBy:user._id,
                    mentions,
                    postPrivacy,
                    allowShare,
                    attachments

                }
            })

            return {post} 

    }






}
export const postService = new PostService();