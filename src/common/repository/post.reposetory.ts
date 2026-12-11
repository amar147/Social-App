import { PostModel } from "../../DB/model";
import { IPost } from "../interface";
import { DatabaseRepository } from "./base.repository"

export class PostReposetory extends DatabaseRepository<IPost>{
    constructor(){
        super(PostModel)
    }

}