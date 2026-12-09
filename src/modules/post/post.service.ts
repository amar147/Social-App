import { IFile } from "../../common/types";
import { HUser } from "../../DB/model";
import { CreatePostDTO } from "./dto";

export class PostService {
    constructor() {}

    //create post   
    async create(
        user: HUser,
        { postPrivacy,tags ,content, allowShare}:CreatePostDTO,
        files:IFile[] = [] ): Promise<any> {



    }






}
export const postService = new PostService();